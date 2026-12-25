"""Regression tests for the 2026-12-25 audit Critical/High fixes."""
import hashlib
import hmac
import json
import time
from decimal import Decimal
from unittest import mock

from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.catalogue.models import Category, Product
from apps.orders.models import ManualBankDetails, Order


@override_settings(
    COMPANY_BANK_BENEFICIARY='Test GmbH',
    COMPANY_BANK_IBAN='DE00123456780000000000',
    COMPANY_BANK_BIC='TESTDEFF',
    STRIPE_SECRET_KEY='sk_test_dummy',
    STRIPE_WEBHOOK_SECRET='whsec_test_dummy',
)
class CheckoutSecurityTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.category = Category.objects.create(name='Audio', slug='audio')
        self.product = Product.objects.create(
            id='prod-1', slug='kopfhoerer', name='Kopfhörer',
            category=self.category, price=Decimal('100.00'),
            stock=3, status='active',
        )
        self.payload = {
            'email': 'kunde@beispiel.de',
            'first_name': 'Max', 'last_name': 'Mustermann',
            'street': 'Hauptstraße 1', 'postal_code': '10115', 'city': 'Berlin',
            'payment_method': 'bank_transfer',
            'items': [{'product_id': 'prod-1', 'quantity': 1}],
        }

    def checkout(self, **overrides):
        payload = {**self.payload, **overrides}
        return self.client.post('/api/v1/orders/checkout/', payload, format='json')

    def test_client_price_and_name_ignored(self):
        res = self.checkout(items=[{
            'product_id': 'prod-1', 'quantity': 1,
            'price': '0.01', 'name': 'Gratis',
        }])
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Decimal(str(res.data['subtotal'])), Decimal('100.00'))
        self.assertEqual(res.data['items'][0]['product_name'], 'Kopfhörer')
        self.assertEqual(res.data['payment_status'], 'pending')
        self.assertEqual(res.data['tracking_number'], '')

    def test_negative_quantity_and_unknown_product_rejected(self):
        self.assertEqual(
            self.checkout(items=[{'product_id': 'prod-1', 'quantity': -5}]).status_code, 400)
        self.assertEqual(
            self.checkout(items=[{'product_id': 'prod-1', 'quantity': 0}]).status_code, 400)
        self.assertEqual(
            self.checkout(items=[{'product_id': 'nope', 'quantity': 1}]).status_code, 400)
        self.assertEqual(Order.objects.count(), 0)

    def test_card_method_cannot_mark_paid_via_checkout(self):
        res = self.checkout(payment_method='stripe')
        self.assertEqual(res.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)

    def test_stock_reserved_and_oversell_rejected(self):
        res = self.checkout(items=[{'product_id': 'prod-1', 'quantity': 3}])
        self.assertEqual(res.status_code, 201)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 0)
        res2 = self.checkout(items=[{'product_id': 'prod-1', 'quantity': 1}])
        self.assertEqual(res2.status_code, 409)

    def test_idempotency_key_replays_same_order(self):
        headers = {'HTTP_IDEMPOTENCY_KEY': 'test-key-123'}
        first = self.client.post('/api/v1/orders/checkout/', self.payload,
                                 format='json', **headers)
        second = self.client.post('/api/v1/orders/checkout/', self.payload,
                                  format='json', **headers)
        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(first.data['id'], second.data['id'])
        self.assertEqual(Order.objects.count(), 1)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 2)

    def test_guest_pii_not_listable_by_email(self):
        self.checkout()
        res = self.client.get('/api/v1/orders/?email=kunde@beispiel.de')
        self.assertEqual(res.status_code, 401)

    def _paid_order_via_stripe_session(self, amount_cents, order_id=None, session_id='cs_test_1'):
        order = Order.objects.create(
            id=order_id or 'TS-20261225-ABCDEF123456',
            email='kunde@beispiel.de', first_name='Max', last_name='Mustermann',
            street='Hauptstraße 1', postal_code='10115', city='Berlin',
            payment_method='stripe', payment_status='pending',
            status='pending_payment',
            subtotal=Decimal('100.00'), shipping_total=Decimal('0.00'),
            grand_total=Decimal('100.00'),
        )
        session = {
            'id': session_id, 'payment_status': 'paid', 'currency': 'eur',
            'amount_total': amount_cents,
            'client_reference_id': order.id,
            'metadata': {'order_id': order.id},
        }
        return order, session

    def test_stripe_verify_rejects_wrong_amount(self):
        order, session = self._paid_order_via_stripe_session(amount_cents=100)
        with mock.patch('apps.orders.views.requests.get') as mock_get:
            mock_get.return_value.status_code = 200
            mock_get.return_value.json.return_value = session
            res = self.client.post('/api/v1/orders/verify-stripe-session/', {
                'session_id': 'cs_test_1', 'order_id': order.id,
            }, format='json')
        self.assertEqual(res.status_code, 400)
        order.refresh_from_db()
        self.assertEqual(order.payment_status, 'pending')

    def test_stripe_verify_bound_and_idempotent(self):
        order, session = self._paid_order_via_stripe_session(amount_cents=10000)
        with mock.patch('apps.orders.views.requests.get') as mock_get, \
                mock.patch('apps.orders.views.send_order_confirmation_email') as mock_mail:
            mock_get.return_value.status_code = 200
            mock_get.return_value.json.return_value = session
            for _ in range(2):
                res = self.client.post('/api/v1/orders/verify-stripe-session/', {
                    'session_id': 'cs_test_1', 'order_id': order.id,
                }, format='json')
                self.assertEqual(res.status_code, 200)
            # Confirmation sent once, not per replay (H1)
            self.assertEqual(mock_mail.call_count, 1)
        order.refresh_from_db()
        self.assertEqual(order.payment_status, 'paid')
        self.assertEqual(order.stripe_session_id, 'cs_test_1')

    def test_stripe_webhook_signature_and_binding(self):
        order, session = self._paid_order_via_stripe_session(amount_cents=10000)
        event = {'type': 'checkout.session.completed', 'data': {'object': session}}
        payload = json.dumps(event).encode()
        ts = str(int(time.time()))
        signature = hmac.new(
            b'whsec_test_dummy', f'{ts}.'.encode() + payload, hashlib.sha256
        ).hexdigest()
        bad = self.client.post(
            '/api/v1/orders/stripe-webhook/', data=payload,
            content_type='application/json',
            HTTP_STRIPE_SIGNATURE=f't={ts},v1=deadbeef',
        )
        self.assertEqual(bad.status_code, 400)
        good = self.client.post(
            '/api/v1/orders/stripe-webhook/', data=payload,
            content_type='application/json',
            HTTP_STRIPE_SIGNATURE=f't={ts},v1={signature}',
        )
        self.assertEqual(good.status_code, 200)
        order.refresh_from_db()
        self.assertEqual(order.payment_status, 'paid')

    def test_widerruf_creates_real_record(self):
        res = self.checkout()
        order_id = res.data['id']
        wid = self.client.post('/api/v1/widerruf/', {
            'order_id': order_id, 'email': 'kunde@beispiel.de',
            'name': 'Max Mustermann', 'items': 'Kopfhörer',
        }, format='json')
        self.assertEqual(wid.status_code, 201)
        order = Order.objects.get(id=order_id)
        self.assertEqual(order.returns.count(), 1)
        wrong = self.client.post('/api/v1/widerruf/', {
            'order_id': order_id, 'email': 'fremd@beispiel.de',
            'name': 'Fremd', 'items': '',
        }, format='json')
        self.assertEqual(wrong.status_code, 404)

    def test_contact_honest_when_unconfigured(self):
        with override_settings(COMPANY_SUPPORT_EMAIL=''):
            res = self.client.post('/api/v1/contact/', {
                'name': 'Max', 'email': 'max@beispiel.de',
                'subject': 'Frage', 'message': 'Hallo',
            }, format='json')
        self.assertEqual(res.status_code, 503)

    def test_catalogue_rating_null_without_reviews(self):
        res = self.client.get('/api/v1/products/')
        self.assertEqual(res.status_code, 200)
        self.assertIsNone(res.data['results'][0]['rating'])
        self.assertEqual(res.data['results'][0]['review_count'], 0)

    def test_review_pending_and_not_verified_by_email_claim(self):
        res = self.client.post('/api/v1/products/kopfhoerer/reviews/', {
            'author_name': 'Max', 'author_email': 'kunde@beispiel.de',
            'rating': 5, 'title': 'Gut', 'comment': 'Sehr gutes Produkt, klare Empfehlung.',
        }, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertFalse(res.data['isVerifiedBuyer'])
        listing = self.client.get('/api/v1/products/kopfhoerer/reviews/')
        self.assertEqual(listing.data['totalReviews'], 0)  # pending moderation
