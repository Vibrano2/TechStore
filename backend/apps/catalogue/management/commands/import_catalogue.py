"""Owner-verified catalogue import (feature 12 / closes C6).

Usage:
  manage.py import_catalogue catalogue.csv --dry-run
  manage.py import_catalogue catalogue.json --confirm-verified

CSV columns / JSON keys per product:
  id, slug, name, brand, category, price, original_price, stock,
  short_description, description, warranty, delivery, featured,
  is_new, images (';'-separated URLs; when omitted, the wired 4x
  product-image set attaches automatically for matched products),
  specifications
  ('Group:Name=Value;...' in CSV, dict or list in JSON),
  variants (JSON list of {id,name,sku,price,stock}; CSV unsupported),
  emobility (JSON dict; CSV: road_legal, abe_available, abe_number,
  evidence_source, insurance_required, registration_required,
  intended_use, max_speed_kmh columns)

E-mobility (M7): road_legal=true requires abe_available plus an
abe_number or evidence_source. Road-legal claim phrases in
name/description/specifications without that evidence are refused;
absent compliance data imports as honest 'unknown', never legal.

Refuses: missing id/slug/name/category/price, negative price/stock,
original_price <= price, duplicate ids/slugs, ratings/review counts
(those only ever come from real reviews), unknown fields.
Without --confirm-verified it only validates (dry-run report).
"""
import csv
import json
from decimal import Decimal, InvalidOperation
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils.text import slugify

from apps.catalogue.models import (
    Brand, Category, EMobilityCompliance, Product, ProductImage,
    ProductSpecification, ProductVariant,
)
from apps.catalogue.product_images import images_for

ALLOWED = {
    'id', 'slug', 'name', 'brand', 'category', 'price', 'original_price',
    'stock', 'short_description', 'description', 'warranty', 'delivery',
    'featured', 'is_new', 'images', 'specifications', 'variants',
    'emobility', 'road_legal', 'abe_available', 'abe_number',
    'evidence_source', 'insurance_required',
    'registration_required', 'intended_use', 'max_speed_kmh', 'status',
    'currency', 'badges',
}
FORBIDDEN = {'rating', 'review_count', 'reviews', 'discount_percentage'}


def _bool(value):
    return value is True or str(value).strip().lower() in ('true', '1', 'yes', 'ja')


ROAD_LEGAL_CLAIM_PHRASES = (
    'stvzo zugelassen', 'straßenzugelassen', 'strassenzugelassen',
    'für den straßenverkehr zugelassen', 'road legal', 'road-legal',
    'mit k-nummer', 'abe vorhanden',
)


def _emobility(row):
    emob = row.get('emobility') if isinstance(row.get('emobility'), dict) else None
    if emob is None and any(k in row for k in ('road_legal', 'abe_available')):
        emob = {k: row.get(k) for k in (
            'road_legal', 'abe_available', 'abe_number', 'evidence_source',
            'insurance_required', 'registration_required', 'intended_use',
            'max_speed_kmh')}
    return emob or {}


def _road_legal_evidenced(emob):
    return bool(_bool(emob.get('road_legal'))
                and _bool(emob.get('abe_available'))
                and (str(emob.get('abe_number') or '').strip()
                     or str(emob.get('evidence_source') or '').strip()))


def validate_rows(rows):
    errors, seen_ids, seen_slugs = [], set(), set()
    for idx, row in enumerate(rows, start=1):
        label = row.get('id') or f'row {idx}'
        unknown = set(row) - ALLOWED
        if unknown & FORBIDDEN:
            errors.append(f'{label}: ratings/reviews cannot be imported '
                          f'({sorted(unknown & FORBIDDEN)}); they come from real reviews only')
        elif unknown:
            errors.append(f'{label}: unknown fields {sorted(unknown)}')
        for field in ('id', 'name', 'category', 'price'):
            if row.get(field) in (None, ''):
                errors.append(f'{label}: missing required field {field}')
        slug = row.get('slug') or slugify(str(row.get('name') or ''))
        if row.get('id') in seen_ids:
            errors.append(f'{label}: duplicate id')
        if slug in seen_slugs:
            errors.append(f'{label}: duplicate slug {slug}')
        seen_ids.add(row.get('id')); seen_slugs.add(slug)
        try:
            price = Decimal(str(row.get('price')))
            if price < 0:
                errors.append(f'{label}: negative price')
            if row.get('original_price') not in (None, ''):
                if Decimal(str(row['original_price'])) <= price:
                    errors.append(f'{label}: original_price must exceed price')
        except (InvalidOperation, TypeError, ValueError):
            errors.append(f'{label}: invalid price')
        try:
            if int(row.get('stock') or 0) < 0:
                errors.append(f'{label}: negative stock')
        except (TypeError, ValueError):
            errors.append(f'{label}: invalid stock')
        if row.get('status') and row['status'] not in ('active', 'draft', 'archived'):
            errors.append(f'{label}: invalid status')
        emob = _emobility(row)
        if _bool(emob.get('road_legal')) and not _road_legal_evidenced(emob):
            errors.append(
                f'{label}: road_legal requires abe_available plus '
                f'abe_number or evidence_source (M7)')
        if not _road_legal_evidenced(emob):
            claim_text = ' '.join(str(row.get(k) or '') for k in (
                'name', 'short_description', 'description')).lower()
            specs = row.get('specifications')
            claim_text += ' ' + str(specs or '').lower()
            for phrase in ROAD_LEGAL_CLAIM_PHRASES:
                if phrase in claim_text:
                    errors.append(
                        f'{label}: unverified road-legal claim '
                        f'"{phrase}" without ABE evidence (M7)')
                    break
    return errors


def _specs(row):
    raw = row.get('specifications')
    if not raw:
        return []
    if isinstance(raw, dict):
        return [('Allgemein', k, str(v)) for k, v in raw.items()]
    if isinstance(raw, list):
        return [(s.get('group', 'Allgemein'), s['name'], str(s['value'])) for s in raw]
    out = []
    for part in str(raw).split(';'):
        part = part.strip()
        if not part or '=' not in part:
            continue
        left, value = part.split('=', 1)
        group, _, name = left.partition(':')
        out.append((group.strip() if name else 'Allgemein',
                    (name or group).strip(), value.strip()))
    return out


def import_rows(rows):
    created = updated = 0
    with transaction.atomic():
        for row in rows:
            category, _ = Category.objects.get_or_create(
                slug=slugify(str(row['category'])),
                defaults={'name': str(row['category'])})
            brand = None
            if row.get('brand'):
                brand, _ = Brand.objects.get_or_create(
                    slug=slugify(str(row['brand'])), defaults={'name': str(row['brand'])})
            defaults = {
                'slug': row.get('slug') or slugify(str(row['name'])),
                'name': str(row['name']), 'brand': brand, 'category': category,
                'price': Decimal(str(row['price'])),
                'original_price': (Decimal(str(row['original_price']))
                                   if row.get('original_price') not in (None, '') else None),
                'stock': int(row.get('stock') or 0),
                'short_description': str(row.get('short_description') or ''),
                'description': str(row.get('description') or ''),
                'warranty': str(row.get('warranty') or ''),
                'delivery': str(row.get('delivery') or ''),
                'featured': _bool(row.get('featured')),
                'is_new': _bool(row.get('is_new')),
                'status': row.get('status') or 'active',
                'currency': str(row.get('currency') or 'EUR')[:3],
                'badges': row.get('badges') if isinstance(row.get('badges'), list) else [],
            }
            product, was_created = Product.objects.update_or_create(
                id=str(row['id']), defaults=defaults)
            created += int(was_created); updated += int(not was_created)
            images = row.get('images') or []
            if isinstance(images, str):
                images = [u.strip() for u in images.split(';') if u.strip()]
            if not images:
                # Wired 4x set (main/infographic/lifestyle/angle) for
                # the 77 exactly-matched products; held mismatches
                # (p6/p61/p67) get no image rather than a wrong one.
                images = images_for(row.get('id'), row.get('name'))
            if images:
                product.images.all().delete()
                ProductImage.objects.bulk_create([
                    ProductImage(product=product, url=str(url), order=i)
                    for i, url in enumerate(images)])
            specs = _specs(row)
            if specs:
                product.specifications.all().delete()
                ProductSpecification.objects.bulk_create([
                    ProductSpecification(product=product, group=g, name=n, value=v)
                    for g, n, v in specs])
            for variant in row.get('variants') or []:
                ProductVariant.objects.update_or_create(
                    id=str(variant['id']), defaults={
                        'product': product, 'name': str(variant.get('name') or ''),
                        'sku': str(variant.get('sku') or ''),
                        'price': (Decimal(str(variant['price']))
                                  if variant.get('price') not in (None, '') else None),
                        'stock': int(variant.get('stock') or 0)})
            emob = _emobility(row)
            if emob:
                EMobilityCompliance.objects.update_or_create(
                    product=product, defaults={
                        'road_legal': _bool(emob.get('road_legal')),
                        'abe_available': _bool(emob.get('abe_available')),
                        'abe_number': str(emob.get('abe_number') or ''),
                        'evidence_source': str(emob.get('evidence_source') or ''),
                        'insurance_required': _bool(emob.get('insurance_required')),
                        'registration_required': _bool(emob.get('registration_required')),
                        'intended_use': str(emob.get('intended_use') or ''),
                        'max_speed_kmh': emob.get('max_speed_kmh') or None})
    return created, updated


class Command(BaseCommand):
    help = 'Validate/import the owner-verified catalogue (CSV or JSON).'

    def add_arguments(self, parser):
        parser.add_argument('path')
        parser.add_argument('--dry-run', action='store_true')
        parser.add_argument('--confirm-verified', action='store_true',
                            help='Owner confirms data is verified; required to write.')

    def handle(self, *args, **options):
        path = Path(options['path'])
        if not path.exists():
            raise CommandError(f'File not found: {path}')
        if path.suffix.lower() == '.json':
            data = json.loads(path.read_text(encoding='utf-8'))
            rows = data if isinstance(data, list) else data.get('products', [])
        elif path.suffix.lower() == '.csv':
            with path.open(newline='', encoding='utf-8-sig') as fh:
                rows = list(csv.DictReader(fh))
        else:
            raise CommandError('Only .csv or .json catalogue files are supported.')
        errors = validate_rows(rows)
        self.stdout.write(f'{len(rows)} products, {len(errors)} validation errors')
        for error in errors:
            self.stdout.write(self.style.ERROR(f'  - {error}'))
        if errors:
            raise CommandError('Catalogue validation failed; nothing imported.')
        if options['dry_run'] or not options['confirm_verified']:
            self.stdout.write('Dry run only. Re-run with --confirm-verified to import.')
            return
        created, updated = import_rows(rows)
        self.stdout.write(self.style.SUCCESS(
            f'Imported: {created} created, {updated} updated.'))
