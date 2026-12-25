from decimal import Decimal
from django.test import TestCase
from rest_framework.test import APIClient
from apps.catalogue.models import Category, Brand, Product, EMobilityCompliance


class CatalogueAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.category = Category.objects.create(name='Smartphones', slug='smartphones')
        self.brand = Brand.objects.create(name='Apple', slug='apple')
        self.product = Product.objects.create(
            id='test-p1',
            slug='apple-iphone-15',
            name='Apple iPhone 15',
            brand=self.brand,
            category=self.category,
            price=Decimal('899.00'),
            currency='EUR',
            stock=15,
            status='active'
        )

    def test_list_products(self):
        response = self.client.get('/api/v1/products/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['name'], 'Apple iPhone 15')

    def test_products_api_no_store_and_page_size(self):
        # Regression 2026-12-25: host cached products API 30 days,
        # browsers kept pre-activation empty catalogue.
        for i in range(30):
            Product.objects.create(
                id=f'bulk-{i}', slug=f'bulk-{i}', name=f'Bulk {i}',
                category=self.category, price=Decimal('10.00'),
                currency='EUR', status='active')
        res = self.client.get('/api/v1/products/?page_size=100')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res['Cache-Control'], 'no-store')
        self.assertEqual(len(res.data['results']), 31)
        self.assertIsNone(res.data['next'])
        capped = self.client.get('/api/v1/products/?page_size=500')
        self.assertLessEqual(len(capped.data['results']), 100)

    def test_retrieve_product_by_slug_and_id(self):
        # By slug
        res1 = self.client.get('/api/v1/products/apple-iphone-15/')
        self.assertEqual(res1.status_code, 200)
        self.assertEqual(res1.data['id'], 'test-p1')

        # By ID
        res2 = self.client.get('/api/v1/products/test-p1/')
        self.assertEqual(res2.status_code, 200)
        self.assertEqual(res2.data['slug'], 'apple-iphone-15')

    def test_filter_products_by_category(self):
        res = self.client.get('/api/v1/products/?category=smartphones')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data['results']), 1)

        res_empty = self.client.get('/api/v1/products/?category=audio')
        self.assertEqual(res_empty.status_code, 200)
        self.assertEqual(len(res_empty.data['results']), 0)

    def test_search_products(self):
        res = self.client.get('/api/v1/products/?q=iPhone')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data['results']), 1)

    def test_emobility_compliance_filtering(self):
        scooter_cat = Category.objects.create(name='E-Mobilität', slug='e-mobilitaet')
        scooter = Product.objects.create(
            id='test-scooter',
            slug='e-scooter-pro',
            name='E-Scooter Pro',
            category=scooter_cat,
            price=Decimal('499.00'),
            currency='EUR',
            status='active'
        )
        EMobilityCompliance.objects.create(
            product=scooter,
            road_legal=True,
            abe_available=True,
            abe_number='KBA-TEST-001',
            insurance_required=True
        )

        res_legal = self.client.get('/api/v1/products/?road_legal=true')
        self.assertEqual(res_legal.status_code, 200)
        self.assertEqual(len(res_legal.data['results']), 1)
        self.assertEqual(res_legal.data['results'][0]['id'], 'test-scooter')


class WiredProductImageTests(TestCase):
    """4x image wiring: 80/80 wired (p6/p61/p67 correct sets added), import attaches."""

    def test_mapping_covers_80_products_with_4_views_each(self):
        from apps.catalogue.product_images import _mapping
        mapping = _mapping()
        self.assertEqual(len(mapping), 80)
        for entry in mapping.values():
            self.assertEqual(len(entry['images']), 4)
            views = [u.rsplit('-', 1)[-1].removesuffix('.webp')
                     for u in entry['images']]
            self.assertEqual(
                views, ['main', 'infographic', 'lifestyle', 'angle'])

    def test_corrected_mismatches_get_correct_images(self):
        from apps.catalogue.product_images import images_for
        for pid, name, slug in [
                ('p6', 'iPhone 15 Pro Max', 'apple-iphone-15-pro-max'),
                ('p61', 'Ninebot KickScooter MAX G2 D',
                 'segway-ninebot-kickscooter-max-g2-d'),
                ('p67', 'BRAVIA XR 65 A95L OLED',
                 'sony-bravia-xr-65-a95l-oled')]:
            imgs = images_for(pid, name)
            self.assertEqual(len(imgs), 4)
            self.assertTrue(all(slug in u for u in imgs))
        # The different image-catalogue products are not wired either.
        self.assertEqual(images_for(None, 'Apple iPhone 17 Pro'), [])
        self.assertEqual(images_for(None, 'Sony BRAVIA 4K TV'), [])
        self.assertEqual(images_for(None, 'Segway Ninebot Electric Scooter'), [])

    def test_lookup_by_id_and_normalised_name(self):
        from apps.catalogue.product_images import images_for
        by_id = images_for('p1', None)
        self.assertEqual(len(by_id), 4)
        self.assertTrue(by_id[0].endswith('-main.webp'))
        self.assertEqual(images_for(None, 'acer aspire 5'), by_id)
        self.assertEqual(images_for('unknown', 'No Such Product'), [])

    def test_import_attaches_wired_images_when_omitted(self):
        from apps.catalogue.management.commands.import_catalogue import import_rows
        import_rows([{
            'id': 'p1', 'name': 'Acer Aspire 5', 'brand': 'Acer',
            'category': 'Computer & Laptops', 'price': '549.00',
            'stock': '3',
        }, {
            'id': 'p6', 'name': 'iPhone 15 Pro Max', 'brand': 'Apple',
            'category': 'Smartphones', 'price': '1199.00', 'stock': '2',
        }])
        p1 = Product.objects.get(id='p1')
        self.assertEqual(p1.images.count(), 4)
        self.assertTrue(p1.images.first().url.endswith('-main.webp'))
        self.assertEqual(Product.objects.get(id='p6').images.count(), 4)

    def test_import_explicit_images_win_over_wired_set(self):
        from apps.catalogue.management.commands.import_catalogue import import_rows
        import_rows([{
            'id': 'p1', 'name': 'Acer Aspire 5', 'category': 'Laptops',
            'price': '549.00', 'images': ['/media/custom.webp'],
        }])
        urls = list(Product.objects.get(id='p1').images
                    .values_list('url', flat=True))
        self.assertEqual(urls, ['/media/custom.webp'])


class CategoryBrandActiveOnlyTests(TestCase):
    def test_archived_products_do_not_inflate_counts(self):
        cat = Category.objects.create(name='Audio', slug='audio')
        brand = Brand.objects.create(name='Sony', slug='sony')
        Product.objects.create(
            id='a1', slug='a1', name='Active', brand=brand, category=cat,
            price=Decimal('10.00'), status='active')
        Product.objects.create(
            id='a2', slug='a2', name='Archived Mock', brand=brand,
            category=cat, price=Decimal('10.00'), status='archived')
        mock_cat = Category.objects.create(name='Elektronik', slug='elektronik')
        mock_brand = Brand.objects.create(name='MockBrand', slug='mockbrand')
        Product.objects.create(
            id='a3', slug='a3', name='Mock Only', brand=mock_brand,
            category=mock_cat, price=Decimal('10.00'), status='archived')
        client = APIClient()
        cats = client.get('/api/v1/categories/').data
        self.assertEqual(cats['count'], 1)
        self.assertEqual(cats['results'][0]['product_count'], 1)
        brands = client.get('/api/v1/brands/').data
        self.assertEqual([b['name'] for b in brands['results']], ['Sony'])
