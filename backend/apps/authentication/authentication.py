from django.conf import settings
from django.utils import timezone
from rest_framework.authentication import BaseAuthentication, SessionAuthentication
from rest_framework.exceptions import AuthenticationFailed

from .cookies import _cookie_name
from .models import AuthToken


class TechStoreTokenAuthentication(BaseAuthentication):
    """Bearer token (API clients) or httpOnly cookie (browser, H7).

    Cookie-authenticated unsafe requests must pass CSRF validation;
    bearer requests are exempt (no ambient credential).
    """

    def authenticate(self, request):
        raw_key = None
        via_cookie = False
        auth_header = request.headers.get('Authorization', '')
        parts = auth_header.split()
        if len(parts) == 2 and parts[0].lower() in ('bearer', 'token'):
            raw_key = parts[1]
        else:
            for audience in ('admin', 'customer'):
                raw_key = request.COOKIES.get(_cookie_name(audience))
                if raw_key:
                    via_cookie = True
                    break
        if not raw_key:
            return None
        try:
            token = AuthToken.objects.select_related('user').get(
                key_hash=AuthToken.hash_key(raw_key))
        except AuthToken.DoesNotExist:
            raise AuthenticationFailed('Ungültiger oder abgelaufener Authentifizierungs-Token.')
        if not token.user.is_active:
            raise AuthenticationFailed('Dieses Konto ist deaktiviert.')
        if not token.is_valid():
            token.delete()
            raise AuthenticationFailed('Token ist abgelaufen. Bitte erneut anmelden.')
        if via_cookie and request.method not in ('GET', 'HEAD', 'OPTIONS'):
            SessionAuthentication().enforce_csrf(request)
        request.auth_via_cookie = via_cookie
        return (token.user, token)
