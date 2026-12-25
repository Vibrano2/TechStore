"""Medium/Low audit fixes (2026-12-25): M2 OTP budgets, M3 bank
controls + snapshot, M4 transport, M7 e-mobility evidence, M12 cart
ownership, L1 reviews, L3 admin validation/purge, L6 dual mount.
M1/L2 were already fixed in the Critical/High + features stack.
"""
import json
from datetime import timedelta
from decimal import Decimal
from unittest import mock

from django.conf import settings
from django.contrib.auth.models import User
from django.core import mail
from django.core.cache import cache
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from apps.authentication.models import AdminAuditLog, AuthToken, EmailOTP
from apps.authentication.services import (
    _hash_otp, send_otp_email, verify_otp_and_login)
from apps.catalogue.management.commands.import_catalogue import validate_rows
from apps.catalogue.models import (
    Category, EMobilityCompliance, Product, ProductReview)
from apps.orders.iban import iban_error
from apps.orders.models import Cart, ManualBankDetails, Order

VALID_IBAN = 'DE89370400440532013000'
OTHER_IBAN = 'DE44500105175407324931'
LOCMEM = 'django.core.mail.backends.locmem.EmailBackend'


def auth_client(user, audience='admin'):
    token = AuthToken.create_for_user(user, audience=audience)
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {token.raw_key}')
    return client


def make_product(pid='p1', price='100.00', stock=5, category=None):
    return Product.objects.create(
        id=pid, slug=pid, name=f'Produkt {pid}', category=category,
        price=Decimal(price), stock=stock, status='active')


@override_settings(EMAIL_BACKEND=LOCMEM,
                   DEFAULT_FROM_EMAIL='TechnikWelt <info@beispiel.de>',
                   DEBUG=False)
class OtpHardeningTests(TestCase):
    def setUp(self):
        cache.clear()
        mail.outbox = []

    def _backdate(self, qs, minutes=2):
        qs.update(created_at=timezone.now() - timedelta(minutes=minutes))

    def test_subject_never_contains_code(self):
        res = send_otp_email('kunde@beispiel.de', ip_address='203.0.113.7')
        self.assertTrue(res['success'], res)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].subject,
                         'Ihr TechnikWelt Bestätigungscode')
        code = EmailOTP.objects.get(email='kunde@beispiel.de')
        self.assertEqual(code.ip_address, '203.0.113.7')

    def test_hourly_cap_per_email(self):
        for _ in range(5):
            EmailOTP.objects.create(
                email='cap@beispiel.de', otp_hash='x' * 64,
                expires_at=timezone.now() + timedelta(minutes=10))
        self._backdate(EmailOTP.objects.filter(email='cap@beispiel.de'))
        res = send_otp_email('cap@beispiel.de', ip_address='203.0.113.8')
        self.assertFalse(res['success'])
        self.assertEqual(res.get('cooldown_seconds'), 3600)

    def test_hourly_cap_per_ip_across_emails(self):
        for i in range(10):
            EmailOTP.objects.create(
                email=f'user{i}@beispiel.de', otp_hash='x' * 64,
                ip_address='203.0.113.9',
                expires_at=timezone.now() + timedelta(minutes=10))
        self._backdate(EmailOTP.objects.filter(ip_address='203.0.113.9'))
        res = send_otp_email('fresh@beispiel.de', ip_address='203.0.113.9')
        self.assertFalse(res['success'])
        # A different IP is unaffected.
        res = send_otp_email('fresh@beispiel.de', ip_address='203.0.113.10')
        self.assertTrue(res['success'], res)

    def test_attempt_budget_not_reset_by_fresh_code(self):
        email = 'budget@beispiel.de'
        for _ in range(2):
            EmailOTP.objects.create(
                email=email, otp_hash='x' * 64, attempts=5,
                expires_at=timezone.now() + timedelta(minutes=10))
        EmailOTP.objects.create(
            email=email, otp_hash='x' * 64, attempts=5,
            expires_at=timezone.now() + timedelta(minutes=10))
        EmailOTP.objects.create(
            email=email, otp_hash=_hash_otp(email, '123456'), attempts=0,
            expires_at=timezone.now() + timedelta(minutes=10))
        # Even the correct code is refused once the hourly budget is spent.
        res = verify_otp_and_login(email, '123456')
        self.assertFalse(res['success'])
        self.assertIn('Stunde', res['error'])

    def test_wrong_code_increments_attempts(self):
        email = 'atomic@beispiel.de'
        record = EmailOTP.objects.create(
            email=email, otp_hash=_hash_otp(email, '123456'),
            expires_at=timezone.now() + timedelta(minutes=10))
        res = verify_otp_and_login(email, '000000')
        self.assertFalse(res['success'])
        record.refresh_from_db()
        self.assertEqual(record.attempts, 1)

    def test_db_error_fails_closed_without_migrate(self):
        with mock.patch.object(EmailOTP.objects, 'filter',
                               side_effect=Exception('db down')), \
                mock.patch('django.core.management.call_command') as migrate:
            res = send_otp_email('down@beispiel.de')
        self.assertFalse(res['success'])
        migrate.assert_not_called()


class IbanTests(TestCase):
    def test_mod97_and_country_length(self):
        self.assertIsNone(iban_error(VALID_IBAN))
        self.assertIsNone(iban_error('DE89 3704 0044 0532 0130 00'))
        self.assertIsNone(iban_error('GB29NWBK60161331926819'))
        self.assertIsNotNone(iban_error('DE89370400440532013001'))  # checksum
        self.assertIsNotNone(iban_error('DE00123456780000000000'))  # checksum
        self.assertIsNotNone(iban_error('DE8937040044053201300'))   # length
        self.assertIsNotNone(iban_error('XX89370400440532013000'))  # country
        self.assertIsNotNone(iban_error(''))


@override_settings(COMPANY_BANK_BENEFICIARY='', COMPANY_BANK_IBAN='',
                   COMPANY_BANK_BIC='', EMAIL_BACKEND=LOCMEM,
                   DEFAULT_FROM_EMAIL='TechnikWelt <info@beispiel.de>')
class BankDetailsTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.admin = User.objects.create_superuser(
            username='bankroot', email='bankroot@beispiel.de',
            password='test-only-pass-123')

    def setUp(self):
        cache.clear()
        mail.outbox = []
        self.client = APIClient()
        self.category = Category.objects.create(name='Audio', slug='audio')
        self.product = make_product(category=self.category)

    def test_public_get_creates_no_row_and_hides_inactive(self):
        res = self.client.get('/api/v1/bank-details/')
        self.assertEqual(res.status_code, 503)
        self.assertEqual(ManualBankDetails.objects.count(), 0)
        ManualBankDetails.objects.create(
            beneficiary='Test GmbH', iban=VALID_IBAN, bic='TESTDEFF',
            is_active=False)
        res = self.client.get('/api/v1/bank-details/')
        self.assertEqual(res.status_code, 503)
        self.assertEqual(ManualBankDetails.objects.count(), 1)

    @override_settings(COMPANY_BANK_BENEFICIARY='Test GmbH',
                       COMPANY_BANK_IBAN='DE00123456780000000000',
                       COMPANY_BANK_BIC='TESTDEFF')
    def test_invalid_env_iban_reads_unconfigured(self):
        self.assertIsNone(ManualBankDetails.get_details())

    def test_admin_rejects_checksum_invalid_and_unconfirmed_change(self):
        client = auth_client(self.admin)
        res = client.put('/api/v1/intern/bank-details/', {
            'beneficiary': 'Test GmbH', 'iban': 'DE00123456780000000000',
            'bic': 'TESTDEFF'}, format='json')
        self.assertEqual(res.status_code, 400)
        res = client.put('/api/v1/intern/bank-details/', {
            'beneficiary': 'Test GmbH', 'iban': VALID_IBAN,
            'bic': 'TESTDEFF'}, format='json')
        self.assertEqual(res.status_code, 200, res.data)
        # Changing the payout IBAN requires confirm_iban (M3).
        res = client.put('/api/v1/intern/bank-details/', {
            'beneficiary': 'Test GmbH', 'iban': OTHER_IBAN,
            'bic': 'TESTDEFF'}, format='json')
        self.assertEqual(res.status_code, 400)
        res = client.put('/api/v1/intern/bank-details/', {
            'beneficiary': 'Test GmbH', 'iban': OTHER_IBAN,
            'confirm_iban': OTHER_IBAN, 'bic': 'TESTDEFF'}, format='json')
        self.assertEqual(res.status_code, 200, res.data)
        entry = AdminAuditLog.objects.filter(
            action='bank_details.updated').latest('id')
        self.assertEqual(entry.details['old_iban_last4'], VALID_IBAN[-4:])
        self.assertNotIn(OTHER_IBAN, json.dumps(entry.details))

    def test_order_bank_snapshot_survives_account_change(self):
        ManualBankDetails.objects.create(
            beneficiary='Test GmbH', iban=VALID_IBAN, bic='TESTDEFF',
            bank_name='Testbank', is_active=True)
        res = self.client.post('/api/v1/orders/checkout/', {
            'email': 'kunde@beispiel.de', 'first_name': 'Max',
            'last_name': 'M', 'street': 'Hauptstr. 1',
            'postal_code': '10115', 'city': 'Berlin',
            'payment_method': 'bank_transfer',
            'items': [{'product_id': 'p1', 'quantity': 1}],
        }, format='json')
        self.assertEqual(res.status_code, 201, res.data)
        order = Order.objects.get(id=res.data['id'])
        self.assertEqual(order.bank_iban, VALID_IBAN)
        # Payout account changes afterwards...
        ManualBankDetails.objects.update(iban=OTHER_IBAN)
        order.refresh_from_db()
        bank = order.bank_details_for_document()
        self.assertEqual(bank['iban'], VALID_IBAN)
        # ...and the confirmation email still shows the snapshot.
        from apps.orders.email import send_order_confirmation_email
        result = send_order_confirmation_email(order)
        self.assertTrue(result['success'], result)
        body = mail.outbox[-1].alternatives[0][0]
        self.assertIn('DE89 3704 0044 0532 0130 00', body)
        self.assertNotIn('DE44 5001 0517 5407 3249 31', body)


@override_settings(COMPANY_BANK_BENEFICIARY='Test GmbH',
                   COMPANY_BANK_IBAN=VALID_IBAN, COMPANY_BANK_BIC='TESTDEFF')
class CartOwnershipTests(TestCase):
    def setUp(self):
        cache.clear()
        self.category = Category.objects.create(name='Audio', slug='audio')
        self.product = make_product(category=self.category)

    def test_cart_bound_to_guest_session(self):
        owner, stranger = APIClient(), APIClient()
        res = owner.post('/api/v1/cart/add_item/',
                         {'product_id': 'p1', 'quantity': 1}, format='json')
        self.assertEqual(res.status_code, 200, res.data)
        cart_id = res.data['id']
        self.assertNotIn('session_key', res.data)
        # Owner keeps access; a stranger holding only the UUID does not.
        owner_res = owner.get(f'/api/v1/cart/current/?cart_id={cart_id}')
        self.assertEqual(owner_res.status_code, 200, owner_res.content)
        self.assertEqual(
            stranger.get(f'/api/v1/cart/current/?cart_id={cart_id}').status_code, 404)
        item_id = res.data['items'][0]['id']
        self.assertEqual(stranger.post('/api/v1/cart/update_item/', {
            'cart_id': cart_id, 'item_id': item_id, 'quantity': 9},
            format='json').status_code, 404)
        self.assertEqual(stranger.post('/api/v1/cart/add_item/', {
            'cart_id': cart_id, 'product_id': 'p1'}, format='json').status_code, 404)
        # Checkout with someone else's cart is refused too.
        res = stranger.post('/api/v1/orders/checkout/', {
            'email': 'x@beispiel.de', 'first_name': 'X', 'last_name': 'Y',
            'street': 'Hauptstr. 1', 'postal_code': '10115', 'city': 'Berlin',
            'payment_method': 'bank_transfer', 'cart_id': cart_id,
        }, format='json')
        self.assertEqual(res.status_code, 400)
        cart = Cart.objects.get(id=cart_id)
        self.assertTrue(cart.session_key)
        self.assertEqual(cart.items.get().quantity, 1)


class ReviewAndEmobilityTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.admin = User.objects.create_superuser(
            username='catroot', email='catroot@beispiel.de',
            password='test-only-pass-123')

    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.category = Category.objects.create(
            name='E-Mobilität', slug='e-mobilitaet')
        self.product = make_product(category=self.category)

    def test_review_pending_by_default_and_email_claim_not_verified(self):
        res = self.client.post(f'/api/v1/products/{self.product.slug}/reviews/', {
            'author_name': 'Erika', 'author_email': 'erika@beispiel.de',
            'rating': 5, 'title': 'Gut', 'comment': 'Alles gut.',
        }, format='json')
        self.assertEqual(res.status_code, 201, res.data)
        review = ProductReview.objects.get()
        self.assertEqual(review.status, 'pending')
        self.assertFalse(review.is_verified_buyer)
        self.product.refresh_from_db()
        self.assertEqual(self.product.review_count, 0)
        self.assertEqual(self.product.rating, Decimal('0.0'))
        # Pending reviews cannot collect helpful votes.
        res = self.client.post(f'/api/v1/reviews/{review.id}/helpful/')
        self.assertEqual(res.status_code, 404)

    def test_helpful_vote_deduped_per_voter(self):
        review = ProductReview.objects.create(
            id='REV-1', product=self.product, author_name='Erika',
            author_email='erika@beispiel.de', rating=5, title='Gut',
            comment='Alles gut.', status='approved')
        for _ in range(3):
            res = self.client.post(f'/api/v1/reviews/{review.id}/helpful/')
        self.assertEqual(res.data['helpfulCount'], 1)
        res = self.client.post(f'/api/v1/reviews/{review.id}/helpful/',
                               HTTP_X_FORWARDED_FOR='198.51.100.23')
        self.assertEqual(res.data['helpfulCount'], 2)

    def test_unevidenced_road_legal_never_claimed(self):
        EMobilityCompliance.objects.create(
            product=self.product, road_legal=True, abe_available=False)
        res = self.client.get(f'/api/v1/products/{self.product.slug}/')
        self.assertEqual(res.status_code, 200)
        self.assertFalse(res.data['emobility_compliance']['road_legal'])
        self.assertEqual(res.data['emobility_status'], 'unknown')
        res = self.client.get('/api/v1/products/?road_legal=true')
        self.assertEqual(len(res.data['results']), 0)

    def test_evidenced_road_legal_claimed_and_unknown_without_row(self):
        res = self.client.get(f'/api/v1/products/{self.product.slug}/')
        self.assertIsNone(res.data['emobility_compliance'])
        self.assertEqual(res.data['emobility_status'], 'unknown')
        EMobilityCompliance.objects.create(
            product=self.product, road_legal=True, abe_available=True,
            abe_number='KBA-TEST-001')
        res = self.client.get(f'/api/v1/products/{self.product.slug}/')
        self.assertTrue(res.data['emobility_compliance']['road_legal'])
        self.assertEqual(res.data['emobility_status'], 'road_legal_verified')

    def test_import_refuses_unevidenced_claims(self):
        base = {'id': 's1', 'name': 'Scooter', 'category': 'E-Mobilität',
                'price': '499.00'}
        errors = validate_rows([dict(base, emobility={
            'road_legal': True, 'abe_available': True})])
        self.assertTrue(any('road_legal requires' in e for e in errors), errors)
        errors = validate_rows([dict(
            base, description='StVZO zugelassen mit K-Nummer')])
        self.assertTrue(any('unverified road-legal claim' in e for e in errors),
                        errors)
        errors = validate_rows([dict(base, emobility={
            'road_legal': True, 'abe_available': True,
            'abe_number': 'KBA-TEST-001'})])
        self.assertEqual(errors, [])

    def test_admin_patch_price_and_road_legal_validation(self):
        client = auth_client(self.admin)
        res = client.patch(f'/api/v1/intern/products/{self.product.id}/',
                           {'original_price': '-5.00'}, format='json')
        self.assertEqual(res.status_code, 400)
        res = client.patch(f'/api/v1/intern/products/{self.product.id}/',
                           {'original_price': '50.00'}, format='json')
        self.assertEqual(res.status_code, 400)  # not above price
        res = client.patch(f'/api/v1/intern/products/{self.product.id}/',
                           {'price': '-1.00'}, format='json')
        self.assertEqual(res.status_code, 400)
        res = client.patch(f'/api/v1/intern/products/{self.product.id}/',
                           {'road_legal': True}, format='json')
        self.assertEqual(res.status_code, 400)
        res = client.patch(f'/api/v1/intern/products/{self.product.id}/', {
            'road_legal': True, 'abe_available': True,
            'abe_number': 'KBA-TEST-001'}, format='json')
        self.assertEqual(res.status_code, 200, res.data)
        self.assertTrue(res.data['product']['road_legal'])


class PurgeAndTransportTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.admin = User.objects.create_superuser(
            username='purgroot', email='purgroot@beispiel.de',
            password='test-only-pass-123')

    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def test_purge_requires_confirm_and_audits(self):
        client = auth_client(self.admin)
        res = client.post('/api/v1/intern/purge-test-data/', {}, format='json')
        self.assertEqual(res.status_code, 400)
        res = client.post('/api/v1/intern/purge-test-data/',
                          {'confirm': 'PURGE_TEST_DATA'}, format='json')
        self.assertEqual(res.status_code, 200, res.data)
        self.assertTrue(AdminAuditLog.objects.filter(
            action='admin.purge_test_data').exists())

    def test_transport_headers_and_dual_mount(self):
        self.assertTrue(settings.SECURE_CONTENT_TYPE_NOSNIFF)
        self.assertEqual(settings.X_FRAME_OPTIONS, 'DENY')
        self.assertIn('techstore', settings.LOGGING['loggers'])
        for origin in settings.CORS_ALLOWED_ORIGINS:
            if origin.startswith('http://'):
                self.assertTrue(
                    'localhost' in origin or '127.0.0.1' in origin, origin)
        res = self.client.get('/api/v1/products/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.headers.get('X-Content-Type-Options'), 'nosniff')
        self.assertEqual(res.headers.get('X-Frame-Options'), 'DENY')
        self.assertEqual(res.headers.get('Referrer-Policy'), 'same-origin')
        # cPanel Passenger mount (v1/) still routes (L6).
        self.assertEqual(self.client.get('/v1/products/').status_code, 200)

    @override_settings(SECURE_HSTS_SECONDS=31536000)
    def test_hsts_on_https(self):
        res = self.client.get('/api/v1/products/', secure=True)
        self.assertIn('max-age=31536000',
                      res.headers.get('Strict-Transport-Security', ''))
