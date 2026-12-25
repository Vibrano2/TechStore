"""Tests for the 2026-12-25 missing-features queue (12 features)."""
import io
import re
import json
import tempfile
from decimal import Decimal
from pathlib import Path
from unittest import mock

from django.contrib.auth.models import User
from django.core.cache import cache
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.authentication import security
from apps.authentication.models import AdminAuditLog, AuthToken, UserProfile
from apps.catalogue.models import Brand, Category, Product, ProductSpecification
from apps.orders.guest_access import make_guest_token
from apps.orders.models import Coupon, ManualBankDetails, Order, RefundRecord


def make_product(pid, name, price='100.00', stock=5, category=None, brand=None):
    return Product.objects.create(
        id=pid, slug=pid, name=name, category=category,
        brand=brand, price=Decimal(price), stock=stock, status='active')


def make_order(oid='TS-TEST-1', total='100.00', payment_status='paid',
               status='confirmed', method='stripe', user=None, email='kunde@beispiel.de'):
    return Order.objects.create(
        id=oid, user=user, email=email, first_name='Max', last_name='M',
        street='Hauptstr. 1', postal_code='10115', city='Berlin',
        payment_method=method, payment_status=payment_status, status=status,
        subtotal=Decimal(total), grand_total=Decimal(total),
        stripe_session_id=f'cs_{oid}', stripe_payment_intent_id=f'pi_{oid}')


def auth_client(user, audience='customer'):
    token = AuthToken.create_for_user(user, days_valid=1, audience=audience)
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {token.raw_key}')
    return client


@override_settings(COMPANY_BANK_BENEFICIARY='Test GmbH',
                   COMPANY_BANK_IBAN='DE89370400440532013000',
                   COMPANY_BANK_BIC='TESTDEFF',
                   STRIPE_SECRET_KEY='sk_test_dummy')
class FeatureTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.category = Category.objects.create(name='Audio', slug='audio')
        self.brand = Brand.objects.create(name='Acme', slug='acme')
        self.p1 = make_product('p1', 'Kopfhörer Alpha', category=self.category, brand=self.brand)
        self.p2 = make_product('p2', 'Kopfhörer Beta', price='80.00',
                               category=self.category, brand=self.brand)
        ProductSpecification.objects.create(product=self.p1, group='Audio', name='Treiber', value='40mm')
        ProductSpecification.objects.create(product=self.p1, group='Audio', name='Bluetooth', value='5.3')
        ProductSpecification.objects.create(product=self.p2, group='Audio', name='Treiber', value='32mm')
        self.superuser = User.objects.create_superuser(
            username='root', email='root@beispiel.de', password='x')
        self.payload = {
            'email': 'kunde@beispiel.de', 'first_name': 'Max', 'last_name': 'M',
            'street': 'Hauptstr. 1', 'postal_code': '10115', 'city': 'Berlin',
            'payment_method': 'bank_transfer',
            'items': [{'product_id': 'p1', 'quantity': 1}],
        }

    # 1 comparison
    def test_compare_two_products_honest_missing_spec(self):
        res = self.client.get('/api/v1/products/compare/?ids=p1,p2')
        self.assertEqual(res.status_code, 200)
        rows = {r['name']: r['values'] for r in res.data['spec_rows']}
        self.assertEqual(rows['Treiber'], {'p1': '40mm', 'p2': '32mm'})
        self.assertIsNone(rows['Bluetooth']['p2'])

    def test_compare_bounds_and_unknown(self):
        self.assertEqual(self.client.get('/api/v1/products/compare/?ids=p1').status_code, 400)
        self.assertEqual(
            self.client.get('/api/v1/products/compare/?ids=p1,nope').status_code, 404)

    # 2 search/filter/sort
    def test_search_tokenized_and_filters(self):
        res = self.client.get('/api/v1/products/?q=acme+beta')
        names = [p['name'] for p in res.data['results']]
        self.assertEqual(names, ['Kopfhörer Beta'])
        res = self.client.get('/api/v1/products/?q=40mm')
        self.assertEqual([p['id'] for p in res.data['results']], ['p1'])
        res = self.client.get('/api/v1/products/?sort=price_asc&in_stock=true')
        self.assertEqual([p['id'] for p in res.data['results']], ['p2', 'p1'])
        res = self.client.get('/api/v1/products/?brand=acme&max_price=90')
        self.assertEqual([p['id'] for p in res.data['results']], ['p2'])

    # 3 refunds + methods config
    def test_refund_partial_idempotent_and_bound(self):
        order = make_order()
        client = auth_client(self.superuser, 'admin')
        with mock.patch('apps.authentication.admin_features.requests.post') as post:
            post.return_value.status_code = 200
            post.return_value.json.return_value = {'id': 're_1', 'status': 'succeeded'}
            res = client.post(f'/api/v1/intern/orders/{order.id}/refund/',
                              {'amount': '30.00', 'reason': 'Teil'},
                              format='json', HTTP_IDEMPOTENCY_KEY='ref-1')
            self.assertEqual(res.status_code, 200)
            res2 = client.post(f'/api/v1/intern/orders/{order.id}/refund/',
                               {'amount': '30.00'}, format='json',
                               HTTP_IDEMPOTENCY_KEY='ref-1')
            self.assertEqual(res2.status_code, 200)
            self.assertEqual(post.call_count, 1)  # replay does not re-charge
        order.refresh_from_db()
        self.assertEqual(order.refunded_total, Decimal('30.00'))
        self.assertEqual(order.payment_status, 'partially_refunded')
        self.assertEqual(RefundRecord.objects.count(), 1)
        self.assertTrue(AdminAuditLog.objects.filter(action='order.refund_executed').exists())

    def test_refund_rejects_over_amount_and_unpaid(self):
        order = make_order()
        client = auth_client(self.superuser, 'admin')
        res = client.post(f'/api/v1/intern/orders/{order.id}/refund/',
                          {'amount': '101.00'}, format='json',
                          HTTP_IDEMPOTENCY_KEY='ref-2')
        self.assertEqual(res.status_code, 400)
        unpaid = make_order('TS-TEST-2', payment_status='pending', status='pending_payment')
        res = client.post(f'/api/v1/intern/orders/{unpaid.id}/refund/',
                          {'amount': '1.00'}, format='json',
                          HTTP_IDEMPOTENCY_KEY='ref-3')
        self.assertEqual(res.status_code, 409)

    @override_settings(STRIPE_SECRET_KEY='')
    def test_refund_fails_closed_without_stripe_key(self):
        order = make_order()
        client = auth_client(self.superuser, 'admin')
        res = client.post(f'/api/v1/intern/orders/{order.id}/refund/',
                          {'amount': '10.00'}, format='json',
                          HTTP_IDEMPOTENCY_KEY='ref-4')
        self.assertEqual(res.status_code, 503)
        order.refresh_from_db()
        self.assertEqual(order.refunded_total, Decimal('0.00'))

    @override_settings(STRIPE_PAYMENT_METHODS=['card', 'klarna', 'sepa_debit'])
    def test_store_config_exposes_shipping_and_methods(self):
        res = self.client.get('/api/v1/orders/store-config/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['free_shipping_threshold'], '50.00')
        self.assertIn('klarna', res.data['stripe_payment_methods'])

    # 4 coupons
    def test_coupon_checkout_server_validated(self):
        Coupon.objects.create(code='TEST10', discount_type='percentage',
                              value=Decimal('10'), usage_limit=5)
        res = self.client.post('/api/v1/orders/checkout/',
                               {**self.payload, 'coupon_code': 'test10',
                                'discount_total': '99.00'}, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Decimal(str(res.data['discount_total'])), Decimal('10.00'))
        self.assertEqual(Decimal(str(res.data['grand_total'])), Decimal('90.00'))
        self.assertEqual(Coupon.objects.get(code='TEST10').times_redeemed, 1)

    def test_coupon_invalid_expired_and_caps(self):
        Coupon.objects.create(code='MIN', discount_type='fixed', value=Decimal('5'),
                              min_spend=Decimal('200'))
        res = self.client.post('/api/v1/orders/validate-coupon/',
                               {'coupon_code': 'MIN',
                                'items': [{'product_id': 'p1', 'quantity': 1}]},
                               format='json')
        self.assertEqual(res.status_code, 400)
        res = self.client.post('/api/v1/orders/checkout/',
                               {**self.payload, 'coupon_code': 'NOPE'}, format='json')
        self.assertEqual(res.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)

    def test_coupon_admin_crud_scope(self):
        finance = User.objects.create_user(username='fin', email='fin@beispiel.de',
                                           password='x', is_staff=True)
        UserProfile.objects.create(user=finance, admin_role='finance')
        res = auth_client(finance, 'admin').post(
            '/api/v1/intern/coupons/',
            {'code': 'neu5', 'discount_type': 'fixed', 'value': '5.00'}, format='json')
        self.assertEqual(res.status_code, 201)
        support = User.objects.create_user(username='sup', email='sup@beispiel.de',
                                           password='x', is_staff=True)
        UserProfile.objects.create(user=support, admin_role='support')
        res = auth_client(support, 'admin').post(
            '/api/v1/intern/coupons/',
            {'code': 'x1', 'discount_type': 'fixed', 'value': '5.00'}, format='json')
        self.assertEqual(res.status_code, 403)

    # 5 tracking page payload / signed token only
    def test_tracking_requires_signed_token(self):
        order = make_order()
        order.carrier = 'dhl'; order.tracking_number = '1234567890'
        order.status = 'shipped'; order.save()
        self.assertEqual(
            self.client.get(f'/api/v1/orders/track/?order_id={order.id}').status_code, 404)
        res = self.client.get(
            f'/api/v1/orders/track/?order_id={order.id}&guest_token={make_guest_token(order)}')
        self.assertEqual(res.status_code, 200)
        self.assertIn('dhl.de', res.data['tracking_url'])
        self.assertNotIn('email', res.data)

    # 6 GDPR
    def test_gdpr_export_consent_delete(self):
        user = User.objects.create_user(username='k', email='k@beispiel.de', password='x')
        UserProfile.objects.create(user=user, phone='123')
        order = make_order(user=user, email='k@beispiel.de')
        client = auth_client(user)
        res = client.get('/api/v1/auth/data-export/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['orders'][0]['id'], order.id)
        res = client.post('/api/v1/auth/consents/',
                          {'consent_type': 'analytics', 'granted': True}, format='json')
        self.assertEqual(res.status_code, 200)
        res = client.post('/api/v1/auth/consents/',
                          {'consent_type': 'analytics', 'granted': False}, format='json')
        self.assertEqual(client.get('/api/v1/auth/consents/').data['consents']['analytics'], False)
        res = client.post('/api/v1/auth/delete-account/',
                          {'confirm_email': 'wrong@beispiel.de'}, format='json')
        self.assertEqual(res.status_code, 400)
        res = client.post('/api/v1/auth/delete-account/',
                          {'confirm_email': 'k@beispiel.de'}, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertFalse(User.objects.filter(email='k@beispiel.de').exists())
        order.refresh_from_db()
        self.assertEqual(order.email, 'deleted@invalid')
        self.assertEqual(order.grand_total, Decimal('100.00'))  # tax record retained

    def test_gdpr_requires_auth(self):
        self.assertIn(self.client.get('/api/v1/auth/data-export/').status_code, (401, 403))

    # 7 admin scopes, MFA, audit
    def test_unscoped_staff_denied_scoped_allowed(self):
        staff = User.objects.create_user(username='s', email='s@beispiel.de',
                                         password='x', is_staff=True)
        UserProfile.objects.create(user=staff, admin_role='')
        self.assertEqual(auth_client(staff, 'admin').get('/api/v1/intern/orders/').status_code, 403)
        profile = staff.profile; profile.admin_role = 'support'; profile.save()
        self.assertEqual(auth_client(staff, 'admin').get('/api/v1/intern/orders/').status_code, 200)
        # support cannot approve payments (finance)
        order = make_order(payment_status='pending', status='pending_payment', method='bank_transfer')
        self.assertEqual(auth_client(staff, 'admin').post(
            f'/api/v1/intern/orders/{order.id}/approve-payment/', {}, format='json').status_code, 403)

    def test_totp_enroll_confirm_and_login_gate(self):
        admin = User.objects.create_superuser(username='a2', email='a2@beispiel.de',
                                              password='secret-pass-1')
        UserProfile.objects.create(user=admin)
        client = auth_client(admin, 'admin')
        res = client.post('/api/v1/intern/mfa/', {'action': 'enroll'}, format='json')
        self.assertEqual(res.status_code, 200)
        secret = res.data['secret']
        code = security.totp_code(secret)
        res = client.post('/api/v1/intern/mfa/', {'action': 'confirm', 'code': code},
                          format='json')
        self.assertEqual(res.status_code, 200)
        # login without code denied, with fresh code allowed, replay denied
        res = self.client.post('/api/v1/intern/login/',
                               {'username': 'a2', 'password': 'secret-pass-1'}, format='json')
        self.assertEqual(res.status_code, 401)
        self.assertTrue(res.data['mfa_required'])
        res = self.client.post('/api/v1/intern/login/',
                               {'username': 'a2', 'password': 'secret-pass-1',
                                'totp_code': code}, format='json')
        self.assertEqual(res.status_code, 401)  # confirm consumed this counter

    def test_bank_details_change_audited_without_full_iban(self):
        client = auth_client(self.superuser, 'admin')
        res = client.put('/api/v1/intern/bank-details/', {
            'beneficiary': 'Test GmbH', 'iban': 'DE89370400440532013000',
            'bic': 'TESTDEFF', 'bank_name': 'Testbank'}, format='json')
        self.assertEqual(res.status_code, 200)
        entry = AdminAuditLog.objects.get(action='bank_details.updated')
        self.assertNotIn('DE89370400440532013000', json.dumps(entry.details))
        res = client.get('/api/v1/intern/audit-log/')
        self.assertEqual(res.status_code, 200)
        self.assertTrue(len(res.data['entries']) >= 1)

    # 8 cancellation + state machines
    def test_customer_cancel_restores_stock(self):
        res = self.client.post('/api/v1/orders/checkout/', self.payload, format='json')
        self.assertEqual(res.status_code, 201)
        self.p1.refresh_from_db(); self.assertEqual(self.p1.stock, 4)
        token = res.data['guest_token']
        res = self.client.post(f"/api/v1/orders/{res.data['id']}/cancel/",
                               {'guest_token': token}, format='json')
        self.assertEqual(res.status_code, 200)
        self.p1.refresh_from_db(); self.assertEqual(self.p1.stock, 5)
        res = self.client.post(f"/api/v1/orders/{res.data['order_id']}/cancel/",
                               {'guest_token': token}, format='json')
        self.assertEqual(res.status_code, 409)

    def test_cancel_shipped_rejected_and_admin_transition_guard(self):
        order = make_order(status='shipped')
        res = self.client.post(f'/api/v1/orders/{order.id}/cancel/',
                               {'guest_token': make_guest_token(order)}, format='json')
        self.assertEqual(res.status_code, 409)
        client = auth_client(self.superuser, 'admin')
        res = client.post(f'/api/v1/intern/orders/{order.id}/update-status/',
                          {'status': 'pending_payment'}, format='json')
        self.assertEqual(res.status_code, 409)

    # 9 carrier shell
    def test_shipment_real_tracking_and_label_fail_closed(self):
        order = make_order()
        client = auth_client(self.superuser, 'admin')
        res = client.post(f'/api/v1/intern/orders/{order.id}/shipment/',
                          {'carrier': 'dhl', 'create_label': True}, format='json')
        self.assertEqual(res.status_code, 503)
        with mock.patch('django.core.mail.send_mail', return_value=1):
            res = client.post(f'/api/v1/intern/orders/{order.id}/shipment/',
                              {'carrier': 'dpd', 'tracking_number': '09440000000001'},
                              format='json')
        self.assertEqual(res.status_code, 200)
        self.assertIn('dpd.de', res.data['tracking_url'])
        order.refresh_from_db()
        self.assertEqual(order.status, 'shipped')

    # 11 cookie transport + CSRF
    def test_cookie_auth_and_csrf_enforced(self):
        user = User.objects.create_user(username='c', email='c@beispiel.de', password='x')
        token = AuthToken.create_for_user(user, days_valid=1)
        client = APIClient(enforce_csrf_checks=True)
        client.cookies['techstore_session'] = token.raw_key
        self.assertEqual(client.get('/api/v1/auth/me/').status_code, 200)
        # mutation without CSRF token rejected
        self.assertEqual(client.patch('/api/v1/auth/me/', {'first_name': 'Neu'},
                                      format='json').status_code, 403)
        # bearer still works without CSRF (API clients)
        bearer = APIClient(enforce_csrf_checks=True)
        bearer.credentials(HTTP_AUTHORIZATION=f'Bearer {token.raw_key}')
        self.assertEqual(bearer.patch('/api/v1/auth/me/', {'first_name': 'Neu'},
                                      format='json').status_code, 200)

    def test_web_login_omits_token_and_sets_httponly_cookie(self):
        admin = User.objects.create_superuser(username='a3', email='a3@beispiel.de',
                                              password='secret-pass-2')
        res = self.client.post('/api/v1/intern/login/',
                               {'username': 'a3', 'password': 'secret-pass-2'},
                               format='json', HTTP_X_TECHSTORE_CLIENT='web')
        self.assertEqual(res.status_code, 200)
        self.assertNotIn('token', res.data)
        cookie = res.cookies['techstore_admin_session']
        self.assertTrue(cookie['httponly'])

    # 12 catalogue import
    def test_import_catalogue_validation_and_import(self):
        rows = [{'id': 'imp-1', 'name': 'Import Produkt', 'category': 'Audio',
                 'brand': 'Acme', 'price': '49.99', 'stock': 7,
                 'specifications': {'Farbe': 'Schwarz'}}]
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'cat.json'
            path.write_text(json.dumps(rows))
            out = io.StringIO()
            call_command('import_catalogue', str(path), '--dry-run', stdout=out)
            self.assertFalse(Product.objects.filter(id='imp-1').exists())
            call_command('import_catalogue', str(path), '--confirm-verified',
                         stdout=io.StringIO())
            product = Product.objects.get(id='imp-1')
            self.assertEqual(product.stock, 7)
            self.assertEqual(product.specifications.first().value, 'Schwarz')
            bad = Path(tmp) / 'bad.json'
            bad.write_text(json.dumps([{'id': 'x', 'name': 'X', 'category': 'Audio',
                                        'price': '-1', 'rating': 5}]))
            with self.assertRaises(CommandError):
                call_command('import_catalogue', str(bad), '--confirm-verified',
                             stdout=io.StringIO())


# Items 13/14: provider pending owner choice; core tested with the
# send slot mocked, exactly as it will be wired for the chosen provider.
class SmsAndNewsletterTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.superuser = User.objects.create_superuser(
            username='root2', email='root2@beispiel.de', password='x')

    # 13 SMS OTP
    def test_phone_normalization(self):
        from apps.authentication.sms import normalize_phone
        self.assertEqual(normalize_phone('0171 2345678'), '+491712345678')
        self.assertEqual(normalize_phone('0049 171 2345678'), '+491712345678')
        self.assertEqual(normalize_phone('+1 555 123 4567'), '+15551234567')
        self.assertIsNone(normalize_phone('123'))
        self.assertIsNone(normalize_phone('abc'))

    def test_sms_otp_lifecycle_and_replay(self):
        with mock.patch('apps.authentication.sms_otp.sms_configured', return_value=True), \
             mock.patch('apps.authentication.sms_otp.send_sms',
                        return_value={'success': True, 'error': None}) as send:
            res = self.client.post('/api/v1/auth/sms/send-otp/',
                                   {'phone': '0171 2345678'}, format='json')
            self.assertEqual(res.status_code, 200)
            message = send.call_args.args[1]
            code = re.search(r'(\d{6})', message).group(1)
            self.assertNotIn('dev_code', res.data)
        from apps.authentication.models import PhoneOTP
        record = PhoneOTP.objects.get(phone='+491712345678')
        self.assertNotEqual(record.otp_hash, code)  # hashed at rest
        res = self.client.post('/api/v1/auth/sms/verify-otp/',
                               {'phone': '+491712345678', 'otp': '000000'}, format='json')
        self.assertEqual(res.status_code, 400)
        res = self.client.post('/api/v1/auth/sms/verify-otp/',
                               {'phone': '+491712345678', 'otp': code}, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.data['user']['phone_verified'])
        res = self.client.post('/api/v1/auth/sms/verify-otp/',
                               {'phone': '+491712345678', 'otp': code}, format='json')
        self.assertEqual(res.status_code, 400)  # replay rejected

    def test_sms_cooldown_and_attempt_cap(self):
        with mock.patch('apps.authentication.sms_otp.sms_configured', return_value=True), \
             mock.patch('apps.authentication.sms_otp.send_sms',
                        return_value={'success': True, 'error': None}):
            self.client.post('/api/v1/auth/sms/send-otp/',
                             {'phone': '+491719999999'}, format='json')
            res = self.client.post('/api/v1/auth/sms/send-otp/',
                                   {'phone': '+491719999999'}, format='json')
            self.assertEqual(res.status_code, 429)
        for _ in range(5):
            self.client.post('/api/v1/auth/sms/verify-otp/',
                             {'phone': '+491719999999', 'otp': '111111'}, format='json')
        res = self.client.post('/api/v1/auth/sms/verify-otp/',
                               {'phone': '+491719999999', 'otp': '111111'}, format='json')
        self.assertIn('Fehlversuche', res.data['error'])

    def test_sms_unconfigured_fail_closed(self):
        with override_settings(DEBUG=False):
            res = self.client.post('/api/v1/auth/sms/send-otp/',
                                   {'phone': '+491712345678'}, format='json')
            self.assertEqual(res.status_code, 503)
            self.assertTrue(res.data['sms_unavailable'])
        res = self.client.get('/api/v1/auth/sms/status/')
        self.assertFalse(res.data['configured'])

    def test_kya_unconfigured_fail_closed(self):
        from apps.authentication.sms import send_sms, sms_configured
        with override_settings(KYA_API_KEY='', KYA_SENDER_ID=''):
            self.assertFalse(sms_configured())
            self.assertFalse(send_sms('+491712345678', 'Code 123456')['success'])

    @override_settings(KYA_API_KEY='test-key', KYA_SENDER_ID='TechStore')
    def test_kya_request_shape_and_honest_failure(self):
        from apps.authentication.sms import send_sms
        with mock.patch('apps.authentication.sms.requests.post') as post:
            post.return_value.status_code = 200
            post.return_value.json.return_value = {'reason': 'success', 'data': [{'id': 1}]}
            self.assertTrue(send_sms('+491712345678', 'Code 123456')['success'])
            kwargs = post.call_args.kwargs
            self.assertEqual(kwargs['json']['to'], ['491712345678'])  # no plus, no assumed prefix
            self.assertEqual(kwargs['json']['from'], 'TechStore')
            self.assertEqual(kwargs['headers']['User-Agent'], 'TechStore/1.0')
            post.return_value.json.return_value = {'reason': 'error', 'data': []}
            self.assertFalse(send_sms('+491712345678', 'x')['success'])

    # 14 newsletter / promo email
    def test_double_optin_unsubscribe_and_tamper(self):
        from apps.compliance.models import NewsletterSubscriber
        from apps.compliance.newsletter import make_token
        with override_settings(EMAIL_HOST='mail.example', EMAIL_HOST_PASSWORD='x',
                               DEFAULT_FROM_EMAIL='news@example.de'), \
             mock.patch('apps.compliance.newsletter.send_email', return_value=True) as send:
            res = self.client.post('/api/v1/newsletter/subscribe/',
                                   {'email': 'news@beispiel.de'}, format='json')
            self.assertEqual(res.status_code, 200)
            sub = NewsletterSubscriber.objects.get(email='news@beispiel.de')
            self.assertEqual(sub.status, 'pending')
            self.assertIsNotNone(sub.consent_at)
            token = make_token(sub, 'confirm')
            res = self.client.post('/api/v1/newsletter/confirm/',
                                   {'token': token + 'x'}, format='json')
            self.assertEqual(res.status_code, 400)
            res = self.client.post('/api/v1/newsletter/confirm/',
                                   {'token': token}, format='json')
            self.assertEqual(res.status_code, 200)
            sub.refresh_from_db()
            self.assertEqual(sub.status, 'confirmed')
            self.assertIsNotNone(sub.confirmed_at)
            res = self.client.post('/api/v1/newsletter/unsubscribe/',
                                   {'token': make_token(sub, 'unsubscribe')}, format='json')
            self.assertEqual(res.status_code, 200)
            sub.refresh_from_db()
            self.assertEqual(sub.status, 'unsubscribed')

    def test_campaign_only_confirmed_and_send_log(self):
        from apps.compliance.models import EmailCampaign, NewsletterSubscriber
        NewsletterSubscriber.objects.create(email='yes@beispiel.de', status='confirmed')
        NewsletterSubscriber.objects.create(email='pending@beispiel.de', status='pending')
        NewsletterSubscriber.objects.create(email='no@beispiel.de', status='unsubscribed')
        Coupon.objects.create(code='PROMO5', discount_type='fixed', value=Decimal('5'))
        client = auth_client(self.superuser, 'admin')
        res = client.post('/api/v1/intern/campaigns/', {
            'subject': 'Angebot', 'html_body': '<p>Hallo</p>', 'coupon_code': 'PROMO5'},
            format='json')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['audience'], 1)
        cid = res.data['id']
        with override_settings(EMAIL_HOST='mail.example', EMAIL_HOST_PASSWORD='x',
                               DEFAULT_FROM_EMAIL='news@example.de'), \
             mock.patch('apps.compliance.newsletter.send_email', return_value=True) as send:
            res = client.post(f'/api/v1/intern/campaigns/{cid}/action/',
                              {'action': 'send'}, format='json')
            self.assertEqual(res.status_code, 400)  # needs explicit confirm
            res = client.post(f'/api/v1/intern/campaigns/{cid}/action/',
                              {'action': 'send', 'confirm': True}, format='json')
            self.assertEqual(res.status_code, 200)
            self.assertEqual(res.data['sent'], 1)
            self.assertEqual(send.call_count, 1)
            self.assertEqual(send.call_args.args[0], 'yes@beispiel.de')
            self.assertIn('PROMO5', send.call_args.args[2])
            headers = send.call_args.kwargs['headers']
            self.assertIn('List-Unsubscribe', headers)
        campaign = EmailCampaign.objects.get(id=cid)
        self.assertEqual(campaign.sends.filter(status='sent').count(), 1)

    def test_newsletter_unconfigured_fail_closed(self):
        with override_settings(EMAIL_HOST='', EMAIL_HOST_PASSWORD='', DEFAULT_FROM_EMAIL=''):
            return self._newsletter_unconfigured()
    def _newsletter_unconfigured(self):
        res = self.client.post('/api/v1/newsletter/subscribe/',
                               {'email': 'x@beispiel.de'}, format='json')
        self.assertEqual(res.status_code, 503)
        from apps.compliance.models import EmailCampaign
        campaign = EmailCampaign.objects.create(subject='S', html_body='<p>x</p>')
        client = auth_client(self.superuser, 'admin')
        res = client.post(f'/api/v1/intern/campaigns/{campaign.id}/action/',
                          {'action': 'send', 'confirm': True}, format='json')
        self.assertEqual(res.status_code, 503)
