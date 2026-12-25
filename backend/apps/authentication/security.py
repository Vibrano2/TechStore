"""Admin scopes, TOTP MFA and audit logging (feature 7).

TOTP is RFC 6238 implemented on the standard library; the shared secret
is stored Fernet-encrypted under a key derived from SECRET_KEY, never
in plaintext. Scoped roles: superusers have every scope; staff need an
explicit role on their profile (fail closed, no all-or-nothing staff).
"""
import base64
import hashlib
import hmac
import secrets
import struct
import time
from urllib.parse import quote

from django.conf import settings
from rest_framework.permissions import BasePermission

ADMIN_ROLES = {
    'support': {'support'},
    'catalogue': {'catalogue'},
    'operations': {'operations', 'support'},
    'finance': {'finance'},
}
ADMIN_ROLE_CHOICES = [
    ('', 'Keine Admin-Rolle'),
    ('support', 'Support'),
    ('catalogue', 'Katalog'),
    ('operations', 'Operations'),
    ('finance', 'Finance'),
]


def user_admin_scopes(user):
    if not user or not user.is_authenticated or not user.is_active:
        return set()
    if user.is_superuser:
        return {'support', 'catalogue', 'operations', 'finance', 'superuser'}
    if not user.is_staff:
        return set()
    profile = getattr(user, 'profile', None)
    role = getattr(profile, 'admin_role', '') if profile else ''
    return set(ADMIN_ROLES.get(role, set()))


def user_admin_role(user):
    if user and user.is_superuser:
        return 'superuser'
    profile = getattr(user, 'profile', None) if user else None
    return getattr(profile, 'admin_role', '') or ''


class HasAdminScope(BasePermission):
    """Permission factory: HasAdminScope('finance') etc.

    Also rejects limited MFA-enrollment tokens (audience check) so a
    password-only login under ADMIN_MFA_REQUIRED cannot act as admin.
    """
    scopes = frozenset()

    def __init__(self, *scopes):
        if scopes:
            self.scopes = frozenset(scopes)

    def has_permission(self, request, view):
        token = getattr(request, 'auth', None)
        if token is not None and getattr(token, 'audience', 'customer') == 'admin_mfa_enroll':
            return False
        user = request.user
        if not (user and user.is_authenticated and user.is_active):
            return False
        if not (user.is_staff or user.is_superuser):
            return False
        if not self.scopes:
            return bool(user_admin_scopes(user)) or user.is_superuser
        return bool(user_admin_scopes(user) & set(self.scopes))


def admin_scope(*scopes):
    cls = type('ScopedAdminPermission', (HasAdminScope,), {'scopes': frozenset(scopes)})
    return cls


class IsAdminOrStaff(HasAdminScope):
    """Any scoped admin (or superuser). Legacy unscoped staff: denied."""
    scopes = frozenset({'support', 'catalogue', 'operations', 'finance', 'superuser'})


def audit_admin(request, action, target_type='', target_id='', details=None):
    from .models import AdminAuditLog
    user = getattr(request, 'user', None)
    actor = user if (user and user.is_authenticated) else None
    ip = ''
    if request is not None:
        ip = (request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip()
              or request.META.get('REMOTE_ADDR', ''))
    return AdminAuditLog.objects.create(
        actor=actor,
        actor_label=(actor.email or actor.username) if actor else 'system',
        action=action,
        target_type=target_type,
        target_id=str(target_id),
        details=details or {},
        ip_address=ip or None,
    )


# --- TOTP (RFC 4226/6238, SHA-1, 30s, 6 digits) ---
def generate_totp_secret():
    return base64.b32encode(secrets.token_bytes(20)).decode().rstrip('=')


def _hotp(secret_b32, counter):
    key = base64.b32decode(secret_b32 + '=' * (-len(secret_b32) % 8))
    digest = hmac.new(key, struct.pack('>Q', counter), hashlib.sha1).digest()
    offset = digest[-1] & 0x0F
    code = (struct.unpack('>I', digest[offset:offset + 4])[0] & 0x7FFFFFFF) % 1_000_000
    return f'{code:06d}'


def totp_code(secret_b32, at_time=None):
    return _hotp(secret_b32, int((at_time or time.time()) // 30))


def verify_totp(secret_b32, code, last_counter=-1, at_time=None):
    """Return the matched counter or None. Rejects replayed counters."""
    if not secret_b32 or not code:
        return None
    code = str(code).strip().replace(' ', '')
    if len(code) != 6 or not code.isdigit():
        return None
    counter = int((at_time or time.time()) // 30)
    for candidate in (counter - 1, counter, counter + 1):
        if candidate <= last_counter:
            continue
        if hmac.compare_digest(_hotp(secret_b32, candidate), code):
            return candidate
    return None


def otpauth_uri(secret_b32, account):
    issuer = quote(getattr(settings, 'COMPANY_NAME', '') or 'TechStore')
    return (f'otpauth://totp/{issuer}:{quote(account)}'
            f'?secret={secret_b32}&issuer={issuer}&digits=6&period=30')


def _fernet():
    from cryptography.fernet import Fernet
    key = base64.urlsafe_b64encode(hashlib.sha256(settings.SECRET_KEY.encode()).digest())
    return Fernet(key)


def encrypt_secret(plaintext):
    return _fernet().encrypt(plaintext.encode()).decode()


def decrypt_secret(ciphertext):
    if not ciphertext:
        return ''
    try:
        return _fernet().decrypt(ciphertext.encode()).decode()
    except Exception:
        return ''
