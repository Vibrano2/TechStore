"""SMS OTP lifecycle (item 13): same bar as email OTP."""
import hashlib
import hmac
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.models import User
from django.db import transaction
from django.utils import timezone

from .models import AuthToken, PhoneOTP, UserProfile
from .sms import normalize_phone, send_sms, sms_configured, sms_provider
from .i18n_messages import msg, normalize_language

EXPIRY_MINUTES = 10
MAX_ATTEMPTS = 5
COOLDOWN_SECONDS = 60
MAX_PER_HOUR = 5


def _hash(phone, code):
    return hashlib.sha256(f'{phone}:{code}:{settings.SECRET_KEY}'.encode()).hexdigest()


def send_phone_otp(raw_phone, language='de'):
    language = normalize_language(language)
    phone = normalize_phone(raw_phone)
    if not phone:
        return {'success': False, 'error': msg('phone_invalid_intl', language)}
    if not sms_configured() and not settings.DEBUG:
        return {'success': False, 'sms_unavailable': True,
                'error': msg('otp_sms_unavailable', language)}
    now = timezone.now()
    recent = PhoneOTP.objects.filter(phone=phone).order_by('-created_at').first()
    if recent and (now - recent.created_at).total_seconds() < COOLDOWN_SECONDS:
        wait = int(COOLDOWN_SECONDS - (now - recent.created_at).total_seconds())
        return {'success': False, 'cooldown_seconds': wait,
                'error': msg('otp_cooldown', language, seconds=wait)}
    if PhoneOTP.objects.filter(phone=phone, created_at__gte=now - timedelta(hours=1)).count() >= MAX_PER_HOUR:
        return {'success': False, 'error': msg('otp_sms_too_many', language)}
    code = f'{secrets.randbelow(900000) + 100000}'
    record = PhoneOTP.objects.create(
        phone=phone, otp_hash=_hash(phone, code),
        expires_at=now + timedelta(minutes=EXPIRY_MINUTES))
    if sms_configured():
        result = send_sms(phone, msg('sms_text', language, code=code, minutes=EXPIRY_MINUTES), language=language)
        if not result['success']:
            record.delete()  # never leave a live code that was not delivered
            return {'success': False, 'sms_unavailable': True, 'error': result['error']}
    elif settings.DEBUG:
        # Local dev only: code returned like email dev_code, never in prod.
        return {'success': True, 'phone': phone, 'dev_code': code,
                'message': msg('otp_dev_mode', language, code=code)}
    return {'success': True, 'phone': phone,
            'message': msg('otp_sms_sent', language)}


def verify_phone_otp(raw_phone, code, email='', first_name='', last_name='', language='de'):
    language = normalize_language(language)
    phone = normalize_phone(raw_phone)
    if not phone:
        return {'success': False, 'error': msg('phone_invalid', language)}
    now = timezone.now()
    with transaction.atomic():
        record = (PhoneOTP.objects.select_for_update()
                  .filter(phone=phone, is_verified=False, expires_at__gte=now)
                  .order_by('-created_at').first())
        if not record:
            return {'success': False, 'error': msg('otp_invalid_expired', language)}
        if record.attempts >= MAX_ATTEMPTS:
            return {'success': False, 'error': msg('otp_too_many_attempts', language)}
        if not hmac.compare_digest(record.otp_hash, _hash(phone, str(code).strip())):
            record.attempts += 1
            record.save(update_fields=['attempts'])
            return {'success': False,
                    'error': msg('otp_wrong_code', language, remaining=MAX_ATTEMPTS - record.attempts)}
        record.is_verified = True
        record.save(update_fields=['is_verified'])
    # Resolve account: by verified phone, else by supplied email, else new.
    profile = UserProfile.objects.filter(phone=phone).select_related('user').first()
    created = False
    if profile:
        user = profile.user
    else:
        user = User.objects.filter(email__iexact=email).first() if email else None
        if not user:
            user = User.objects.create(
                username=phone, email=(email or '').strip().lower(),
                first_name=first_name.strip(), last_name=last_name.strip())
            created = True
        profile, _ = UserProfile.objects.get_or_create(user=user)
    profile.phone = phone
    profile.language = language
    profile.phone_verified_at = timezone.now()
    profile.save(update_fields=['phone', 'phone_verified_at', 'language'])
    token = AuthToken.create_for_user(user, days_valid=14)
    return {
        'success': True, 'is_new_user': created, 'token': token.raw_key,
        'user': {
            'id': user.id, 'email': user.email, 'first_name': user.first_name,
            'last_name': user.last_name,
            'full_name': f'{user.first_name} {user.last_name}'.strip() or user.email or phone,
            'language': profile.language, 'phone': profile.phone,
            'phone_verified': True,
            'street': profile.street, 'house_number': profile.house_number,
            'postal_code': profile.postal_code, 'city': profile.city,
            'country': profile.country,
            'created_at': user.date_joined.isoformat(),
        },
    }
