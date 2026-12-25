"""Signed guest-access tokens for orders (H2).

Email address or order ID alone never grants access to order PII. At
checkout the guest receives a signed token (also embedded in the
confirmation email flow by the frontend storing it); presenting it
proves possession of the checkout response/link, not just knowledge
of an email address.
"""
from django.core import signing

_SALT = 'techstore.guest-order-access'
_MAX_AGE = 90 * 24 * 3600  # 90 days


def make_guest_token(order) -> str:
    return signing.dumps(
        {'order_id': order.id, 'email': order.email.strip().lower()},
        salt=_SALT,
    )


def guest_token_valid(token, order) -> bool:
    if not token:
        return False
    try:
        data = signing.loads(token, salt=_SALT, max_age=_MAX_AGE)
    except signing.BadSignature:
        return False
    return (
        str(data.get('order_id', '')).lower() == order.id.lower()
        and str(data.get('email', '')).lower() == order.email.strip().lower()
    )


def request_can_access_order(request, order) -> bool:
    """Authenticated owner, staff, or holder of the signed guest token."""
    user = getattr(request, 'user', None)
    if user and user.is_authenticated:
        if user.is_staff or user.is_superuser:
            return True
        if order.user_id and order.user_id == user.id:
            return True
        if user.email and order.email.strip().lower() == user.email.strip().lower():
            return True
    token = (
        request.headers.get('X-Guest-Access-Token')
        or request.query_params.get('guest_token')
        or (request.data.get('guest_token') if hasattr(request, 'data') and isinstance(request.data, dict) else None)
    )
    return guest_token_valid(token, order)
