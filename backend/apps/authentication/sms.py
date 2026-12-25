"""SMS OTP via KYA SMS only (item 13, owner choice 2026-12-25).

Single provider, no adapter layer. Env-only config:
  KYA_API_KEY, KYA_SENDER_ID (approved sender for this store)
Fail-closed honest unavailable when unset.
"""
import logging
import re

import requests
from django.conf import settings

logger = logging.getLogger('techstore.sms')
from .i18n_messages import msg
_E164 = re.compile(r'^\+[1-9]\d{7,14}$')


def normalize_phone(raw, default_country='DE'):
    """Normalise to E.164. Germany-first: 0171… -> +49171…; 00… -> +…"""
    if not raw:
        return None
    value = re.sub(r'[\s\-/()]', '', str(raw).strip())
    if value.startswith('00'):
        value = '+' + value[2:]
    elif value.startswith('0') and default_country == 'DE':
        value = '+49' + value[1:]
    elif not value.startswith('+') and value.isdigit() and len(value) >= 10:
        value = '+' + value
    return value if _E164.match(value) else None


def sms_configured():
    return bool(getattr(settings, 'KYA_API_KEY', '')
                and getattr(settings, 'KYA_SENDER_ID', ''))


def sms_provider():
    return 'kya' if sms_configured() else None


def send_sms(to_e164, message, language='de'):
    """KYA send. Success = 2xx + reason=success + non-empty data."""
    if not sms_configured():
        return {'success': False, 'provider': None,
                'error': msg('otp_sms_unavailable', language)}
    try:
        res = requests.post(
            'https://route.kyasms.com/api/v3/sms/send',
            headers={'APIKEY': settings.KYA_API_KEY,
                     'Content-Type': 'application/json',
                     'User-Agent': 'TechStore/1.0'},
            json={'from': settings.KYA_SENDER_ID,
                  'to': [to_e164.lstrip('+')],
                  'type': 'text', 'message': message},
            timeout=15)
        body = {}
        try:
            body = res.json() or {}
        except ValueError:
            pass
        ok = 200 <= res.status_code < 300 and body.get('reason') == 'success' \
            and bool(body.get('data'))
    except Exception as exc:
        logger.warning('KYA SMS send failed: %s', type(exc).__name__)
        return {'success': False, 'provider': 'kya',
                'error': msg('sms_send_failed', language)}
    if not ok:
        logger.warning('KYA rejected SMS send (HTTP %s)', res.status_code)
        return {'success': False, 'provider': 'kya',
                'error': msg('sms_send_failed', language)}
    return {'success': True, 'provider': 'kya', 'error': None}
