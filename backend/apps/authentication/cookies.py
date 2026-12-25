"""httpOnly cookie session transport (feature 11 / H7).

The raw token lives only in an httpOnly cookie for browser clients;
JS never sees or stores it. API clients may still use Bearer tokens.
Cookie-authenticated mutations require the CSRF token (double-submit
via Django's csrftoken cookie + X-CSRFToken header).
"""
from django.conf import settings
from django.middleware.csrf import get_token


def _cookie_name(audience):
    if audience in ('admin', 'admin_mfa_enroll'):
        return getattr(settings, 'ADMIN_COOKIE_NAME', 'techstore_admin_session')
    return getattr(settings, 'SESSION_COOKIE_NAME', 'techstore_session')


def set_session_cookie(response, request, raw_token, audience, days_valid):
    response.set_cookie(
        _cookie_name(audience), raw_token,
        max_age=days_valid * 24 * 3600, path='/',
        httponly=True, samesite='Lax',
        secure=getattr(settings, 'COOKIE_SECURE', not settings.DEBUG),
    )
    get_token(request)  # ensures csrftoken cookie is set on response
    return response


def clear_session_cookies(response):
    for audience in ('customer', 'admin'):
        response.delete_cookie(_cookie_name(audience), path='/', samesite='Lax')
    return response


def is_web_client(request):
    return request.headers.get('X-TechStore-Client', '').lower() == 'web'
