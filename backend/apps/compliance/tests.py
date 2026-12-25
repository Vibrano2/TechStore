from django.test import TestCase
from rest_framework.test import APIClient
from apps.compliance.models import LegalNotice


class ComplianceAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        LegalNotice.objects.create(
            notice_type='impressum',
            title='Impressum (§ 5 DDG)',
            content='Anbieterangaben folgen vor Verkaufsstart.'
        )

    def test_retrieve_legal_notice(self):
        res = self.client.get('/api/v1/legal/impressum/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['notice_type'], 'impressum')
        self.assertIn('Verkaufsstart', res.data['content'])

    def test_api_root_health(self):
        res = self.client.get('/')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data['market'], 'Germany (DE)')
        self.assertEqual(data['currency'], 'EUR')

    def test_warranty_claim_lifecycle(self):
        from decimal import Decimal
        from apps.catalogue.models import Category, Product
        from apps.orders.models import Order, OrderItem
        from apps.orders.guest_access import make_guest_token
        cat = Category.objects.create(name='Smartphones', slug='smartphones')
        prod = Product.objects.create(
            id='prod-phone-1',
            slug='pixel-phone',
            name='Google Pixel 8 Pro',
            category=cat,
            price='899.00',
            stock=5,
            status='active'
        )
        order = Order.objects.create(
            id='TS-20261225-ABCDEF123456',
            email='garantie.kunde@technikwelt.de',
            first_name='Hans', last_name='Schmidt',
            street='Hauptstraße 1', postal_code='10115', city='Berlin',
            payment_method='bank_transfer', payment_status='paid', status='confirmed',
            subtotal=Decimal('899.00'), grand_total=Decimal('899.00'),
        )
        OrderItem.objects.create(
            order=order, product=prod, product_name=prod.name,
            quantity=1, unit_price=Decimal('899.00'),
        )
        guest_token = make_guest_token(order)

        claim_payload = {
            'customer_email': 'garantie.kunde@technikwelt.de',
            'customer_name': 'Hans Schmidt',
            'order_id': order.id,
            'product': prod.id,
            'serial_number': 'SN-PIX-99881122',
            'defect_category': 'battery_power',
            'remedy_preference': 'repair',
            'description': 'Gerät schaltet sich bei 30% Akkustand plötzlich ab.',
            'guest_token': guest_token,
        }
        # Without ownership proof the claim is rejected (H4)
        no_proof = dict(claim_payload)
        no_proof.pop('guest_token')
        rejected = self.client.post('/api/v1/warranty-claims/', no_proof, format='json')
        self.assertEqual(rejected.status_code, 403)

        res = self.client.post('/api/v1/warranty-claims/', claim_payload, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertTrue(res.data['claim_number'].startswith('WAR-DE-'))
        self.assertEqual(res.data['status'], 'submitted')
        claim_number = res.data['claim_number']

        track_res = self.client.get(
            f'/api/v1/warranty-claims/track/?claim_number={claim_number}',
            HTTP_X_GUEST_ACCESS_TOKEN=guest_token,
        )
        self.assertEqual(track_res.status_code, 200)
        self.assertEqual(track_res.data['claim_number'], claim_number)

        # Email alone cannot list claims (H2); unauthenticated delete
        # must not exist (C5)
        list_res = self.client.get('/api/v1/warranty-claims/?email=garantie.kunde@technikwelt.de')
        self.assertEqual(list_res.status_code, 401)
        delete_res = self.client.delete(f"/api/v1/warranty-claims/{res.data['id']}/")
        self.assertIn(delete_res.status_code, (401, 403, 404, 405))
