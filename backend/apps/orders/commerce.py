"""Coupons, shipping config, carrier links and state machines.

Single source of truth for shipping prices (feature 4): backend config
via settings env, exposed to the storefront through /store-config/ so
UI claims can never drift from what checkout charges.
"""
from decimal import Decimal, ROUND_HALF_UP

from django.conf import settings
from django.db import transaction
from django.utils import timezone


def _money(value):
    return Decimal(str(value)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


def shipping_config():
    return {
        'free_shipping_threshold': _money(getattr(settings, 'FREE_SHIPPING_THRESHOLD', '50.00')),
        'standard_shipping': _money(getattr(settings, 'STANDARD_SHIPPING_PRICE', '4.90')),
        'express_shipping': _money(getattr(settings, 'EXPRESS_SHIPPING_PRICE', '9.99')),
        'currency': 'EUR',
    }


def shipping_total(subtotal_after_discount, shipping_method):
    cfg = shipping_config()
    if shipping_method == 'express':
        return cfg['express_shipping']
    if subtotal_after_discount >= cfg['free_shipping_threshold']:
        return Decimal('0.00')
    return cfg['standard_shipping']


class CouponError(Exception):
    pass


def validate_coupon(code, subtotal, email='', user=None, lock=False):
    """Server-side coupon validation. Returns (coupon, discount)."""
    from .models import Coupon, CouponRedemption
    code = (code or '').strip().upper()
    if not code:
        return None, Decimal('0.00')
    qs = Coupon.objects.filter(code__iexact=code)
    if lock:
        qs = qs.select_for_update()
    coupon = qs.first()
    if not coupon or not coupon.is_active:
        raise CouponError('Dieser Gutscheincode ist nicht gültig.')
    now = timezone.now()
    if coupon.starts_at and now < coupon.starts_at:
        raise CouponError('Dieser Gutscheincode ist noch nicht aktiv.')
    if coupon.expires_at and now > coupon.expires_at:
        raise CouponError('Dieser Gutscheincode ist abgelaufen.')
    if subtotal < coupon.min_spend:
        raise CouponError(
            f'Der Mindestbestellwert für diesen Code beträgt {coupon.min_spend} EUR.')
    if coupon.usage_limit is not None and coupon.times_redeemed >= coupon.usage_limit:
        raise CouponError('Dieser Gutscheincode wurde bereits vollständig eingelöst.')
    if coupon.per_customer_limit is not None:
        identity = (email or '').strip().lower()
        used = CouponRedemption.objects.filter(coupon=coupon)
        if user is not None and getattr(user, 'is_authenticated', False):
            used = used.filter(models_q_user_or_email(user, identity))
        else:
            used = used.filter(customer_email__iexact=identity)
        if identity and used.count() >= coupon.per_customer_limit:
            raise CouponError('Dieser Gutscheincode wurde von Ihnen bereits eingelöst.')
    if coupon.discount_type == 'percentage':
        discount = _money(subtotal * coupon.value / Decimal('100'))
        if coupon.max_discount is not None:
            discount = min(discount, coupon.max_discount)
    else:
        discount = _money(coupon.value)
    discount = max(Decimal('0.00'), min(discount, subtotal))
    return coupon, discount


def models_q_user_or_email(user, email):
    from django.db.models import Q
    q = Q(user=user)
    if email:
        q |= Q(customer_email__iexact=email)
    return q


def redeem_coupon(coupon, order, discount):
    """Record redemption + bump counter atomically (inside order txn)."""
    from .models import Coupon, CouponRedemption
    locked = Coupon.objects.select_for_update().get(pk=coupon.pk)
    if locked.usage_limit is not None and locked.times_redeemed >= locked.usage_limit:
        raise CouponError('Dieser Gutscheincode wurde bereits vollständig eingelöst.')
    CouponRedemption.objects.create(
        coupon=locked, order=order, user=order.user,
        customer_email=order.email.strip().lower(), discount_amount=discount)
    locked.times_redeemed += 1
    locked.save(update_fields=['times_redeemed'])


# --- Carrier tracking links (feature 9): real numbers only ---
CARRIERS = {
    'dhl': ('DHL', 'https://www.dhl.de/de/privatkunden/pakete-empfangen/verfolgen.html?piececode={code}'),
    'dpd': ('DPD', 'https://tracking.dpd.de/status/de_DE/parcel/{code}'),
    'hermes': ('Hermes', 'https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation/#{code}'),
    'ups': ('UPS', 'https://www.ups.com/track?tracknum={code}'),
    'gls': ('GLS', 'https://gls-group.eu/DE/de/paketverfolgung?match={code}'),
}


def carrier_tracking_url(carrier, tracking_number):
    if not carrier or not tracking_number:
        return None
    entry = CARRIERS.get(str(carrier).strip().lower())
    if not entry:
        return None
    from urllib.parse import quote
    return entry[1].format(code=quote(str(tracking_number).strip()))


def carrier_label_configured(carrier):
    """DHL/DPD label APIs are env-gated and fail closed (no creds)."""
    carrier = str(carrier or '').strip().lower()
    if carrier == 'dhl':
        return bool(getattr(settings, 'DHL_API_KEY', '') and getattr(settings, 'DHL_ACCOUNT_NUMBER', ''))
    if carrier == 'dpd':
        return bool(getattr(settings, 'DPD_API_KEY', '') and getattr(settings, 'DPD_ACCOUNT_NUMBER', ''))
    return False


# --- State machines (feature 8) ---
ORDER_TRANSITIONS = {
    'pending': {'pending_payment', 'confirmed', 'cancelled'},
    'pending_payment': {'confirmed', 'cancelled'},
    'confirmed': {'processing', 'shipped', 'cancelled'},
    'processing': {'shipped', 'cancelled'},
    'shipped': {'delivered'},
    'delivered': set(),
    'cancelled': set(),
}
RETURN_TRANSITIONS = {
    'requested': {'label_created', 'in_transit', 'received', 'rejected'},
    'label_created': {'in_transit', 'received', 'rejected'},
    'in_transit': {'received', 'rejected'},
    'received': {'inspected', 'rejected'},
    'inspected': {'refunded', 'rejected'},
    'refunded': set(),
    'rejected': set(),
}
WARRANTY_TRANSITIONS = {
    'submitted': {'under_review', 'rejected'},
    'under_review': {'approved', 'rejected'},
    'approved': {'repairing', 'replaced', 'completed'},
    'repairing': {'replaced', 'completed'},
    'replaced': {'completed'},
    'rejected': set(),
    'completed': set(),
}


def transition_allowed(table, current, new):
    if current == new:
        return True
    return new in table.get(current, set())
