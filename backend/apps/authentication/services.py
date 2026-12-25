import hashlib
import hmac
import logging
import secrets
from datetime import timedelta
from django.conf import settings
from django.db.models import F, Sum
from django.utils import timezone
from .models import EmailOTP, UserProfile, AuthToken, User

from email import charset as email_charset
from django.core.mail import EmailMultiAlternatives, message as django_mail_message

# Enforce Quoted-Printable transfer encoding for UTF-8 to prevent 'ascii' codec errors
django_mail_message.utf8_charset.body_encoding = email_charset.QP

logger = logging.getLogger('techstore.auth')

OTP_EXPIRY_MINUTES = 10
MAX_ATTEMPTS = 5
RATE_LIMIT_SECONDS = 60
# DB-backed hourly budgets (M2). A fresh code does not reset the
# attempt budget: attempts are summed across every code issued to the
# email in the last hour. Send caps apply per email and per IP on top
# of the DRF per-IP cache throttle (per-process on cPanel).
MAX_CODES_PER_HOUR_EMAIL = 5
MAX_CODES_PER_HOUR_IP = 10
MAX_ATTEMPTS_PER_HOUR_EMAIL = 15
MAX_CODES_PER_HOUR_GLOBAL = 1000


def _hash_otp(email: str, otp: str) -> str:
    secret = getattr(settings, 'SECRET_KEY', 'default-otp-salt')
    data = f"{email.lower().strip()}:{otp}:{secret}"
    return hashlib.sha256(data.encode('utf-8')).hexdigest()


def generate_secure_otp() -> str:
    return f"{secrets.randbelow(900000) + 100000}"


def send_otp_email(email: str, ip_address: str = None) -> dict:
    email_clean = email.lower().strip()
    if ip_address:
        import ipaddress
        try:
            ip_address = str(ipaddress.ip_address(ip_address.strip()))
        except ValueError:
            ip_address = None
    now = timezone.now()
    hour_ago = now - timedelta(hours=1)

    # Fail closed on DB error. Never run migrations from a public
    # request path (M2); schema changes are a deploy step.
    try:
        recent = EmailOTP.objects.filter(
            email=email_clean,
            created_at__gte=now - timedelta(seconds=RATE_LIMIT_SECONDS)
        ).first()
        codes_last_hour_email = EmailOTP.objects.filter(
            email=email_clean, created_at__gte=hour_ago).count()
        codes_last_hour_ip = (
            EmailOTP.objects.filter(
                ip_address=ip_address, created_at__gte=hour_ago).count()
            if ip_address else 0
        )
        codes_last_hour_global = EmailOTP.objects.filter(
            created_at__gte=hour_ago).count()
    except Exception as db_err:
        logger.error(f"Database error on EmailOTP query: {db_err}")
        return {
            "success": False,
            "error": "Der Bestätigungscode konnte derzeit nicht erstellt werden. Bitte versuchen Sie es in Kürze erneut.",
        }

    if recent:
        seconds_left = int(RATE_LIMIT_SECONDS - (now - recent.created_at).total_seconds())
        if seconds_left > 0:
            return {
                "success": False,
                "error": f"Bitte warten Sie noch {seconds_left} Sekunden, bevor Sie einen neuen Code anfordern.",
                "cooldown_seconds": seconds_left
            }

    if (codes_last_hour_email >= MAX_CODES_PER_HOUR_EMAIL
            or codes_last_hour_ip >= MAX_CODES_PER_HOUR_IP
            or codes_last_hour_global >= MAX_CODES_PER_HOUR_GLOBAL):
        return {
            "success": False,
            "error": "Zu viele Code-Anforderungen. Bitte versuchen Sie es in einer Stunde erneut.",
            "cooldown_seconds": 3600,
        }

    otp = generate_secure_otp()
    otp_hash = _hash_otp(email_clean, otp)
    expires_at = now + timedelta(minutes=OTP_EXPIRY_MINUTES)

    try:
        EmailOTP.objects.create(
            email=email_clean,
            otp_hash=otp_hash,
            ip_address=ip_address or None,
            expires_at=expires_at
        )
    except Exception as create_err:
        logger.error(f"Failed to create EmailOTP record: {create_err}")
        return {
            "success": False,
            "error": "Der Bestätigungscode konnte derzeit nicht erstellt werden. Bitte versuchen Sie es in Kürze erneut.",
        }

    from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', '')
    # Never put the code in the subject (M2): subjects leak into
    # lock-screen previews, mail logs and forwarding rules.
    subject = "Ihr TechnikWelt Bestätigungscode"

    html_content = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #E3E8EF; border-radius: 12px; overflow: hidden;">
        <div style="background-color: #0B1F33; padding: 24px 32px; text-align: left;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">
                TechnikWelt<span style="color: #0F5BD8;">.</span>
            </h1>
            <p style="color: #94A3B8; margin: 4px 0 0 0; font-size: 13px;">Sicherer Einmal-Login & Registrierung</p>
        </div>
        <div style="padding: 32px; color: #111827;">
            <h2 style="font-size: 20px; font-weight: 700; margin-top: 0; margin-bottom: 12px; color: #0B1F33;">
                Ihr Bestätigungscode (OTP)
            </h2>
            <p style="font-size: 15px; line-height: 1.5; color: #4B5563; margin-bottom: 24px;">
                Verwenden Sie den folgenden 6-stelligen Code, um sich sicher bei TechnikWelt anzumelden oder Ihr Konto zu erstellen:
            </p>
            <div style="background-color: #F6F8FB; border: 2px dashed #0F5BD8; border-radius: 10px; padding: 18px 24px; text-align: center; margin-bottom: 24px;">
                <span style="font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #0B1F33; font-family: monospace;">{otp}</span>
            </div>
            <p style="font-size: 13px; color: #6B7280; line-height: 1.5;">
                Dieser Code ist <strong>10 Minuten</strong> gültig. Falls Sie diesen Code nicht angefordert haben, können Sie diese Nachricht ignorieren.
            </p>
        </div>
        <div style="background-color: #F6F8FB; border-top: 1px solid #E3E8EF; padding: 16px 32px; text-align: center; font-size: 12px; color: #64748B;">
            TechnikWelt
        </div>
    </div>
    """

    text_content = f"""TechnikWelt - Ihr Bestätigungscode (OTP)

Ihr 6-stelliger Bestätigungscode lautet: {otp}

Dieser Code ist 10 Minuten gültig.

Falls Sie diesen Code nicht angefordert haben, können Sie diese Nachricht ignorieren.

TechnikWelt
"""

    sent_successfully = False
    delivery_note = ""

    # cPanel SMTP only (owner choice); no provider fallback.
    try:
        msg = EmailMultiAlternatives(
            subject=subject,
            body=text_content,
            from_email=from_email,
            to=[email_clean]
        )
        msg.encoding = 'utf-8'
        msg.attach_alternative(html_content, "text/html")
        msg.send(fail_silently=False)
        sent_successfully = True
        delivery_note = "Code wurde erfolgreich an Ihre E-Mail gesendet."
        logger.info(f"OTP successfully delivered via SMTP to {email_clean}")
    except Exception as smtp_err:
        logger.warning(f"SMTP delivery failed for {email_clean}: {smtp_err}")

    if getattr(settings, 'DEBUG', False):
        try:
            logger.info(f"=== [TechnikWelt OTP] E-Mail: {email_clean} | CODE: {otp} | Gueltig bis: {expires_at.strftime('%H:%M:%S')} ===")
            print(f"\n[TechnikWelt OTP] Code fuer {email_clean}: {otp}\n")
        except Exception:
            pass

    has_smtp_password = bool(getattr(settings, 'EMAIL_HOST_PASSWORD', ''))

    if not sent_successfully:
        logger.warning(f"OTP delivery unsuccessful for {email_clean}. SMTP password present: {has_smtp_password}")
        if getattr(settings, 'DEBUG', False):
            return {
                "success": True,
                "message": f"Dev-Modus: Ihr Bestätigungscode lautet: {otp}",
                "dev_code": otp,
                "sent_successfully": False,
                "expires_in_minutes": OTP_EXPIRY_MINUTES
            }
        else:
            return {
                "success": False,
                "error": "Der Bestätigungscode konnte per E-Mail nicht zugestellt werden. Bitte prüfen Sie Ihre E-Mail-Adresse oder versuchen Sie es in Kürze erneut.",
                "sent_successfully": False
            }

    result = {
        "success": True,
        "message": delivery_note or "Bestätigungscode wurde versendet.",
        "sent_successfully": sent_successfully,
        "expires_in_minutes": OTP_EXPIRY_MINUTES
    }

    if getattr(settings, 'DEBUG', False):
        result["dev_code"] = otp

    return result


def verify_otp_and_login(email: str, code: str, first_name: str = '', last_name: str = '', language: str = 'de') -> dict:
    email_clean = email.lower().strip()
    code_clean = code.strip()
    now = timezone.now()

    otp_record = EmailOTP.objects.filter(
        email=email_clean,
        is_verified=False,
        expires_at__gte=now
    ).order_by('-created_at').first()

    if not otp_record:
        return {
            "success": False,
            "error": "Der Bestätigungscode ist ungültig oder abgelaufen. Bitte fordern Sie einen neuen an."
        }

    if otp_record.attempts >= MAX_ATTEMPTS:
        return {
            "success": False,
            "error": "Zu viele Fehlversuche. Bitte fordern Sie einen neuen Code an."
        }

    # Hourly attempt budget across all codes for this email (M2):
    # requesting a fresh code must not reset the guessing budget.
    attempts_last_hour = EmailOTP.objects.filter(
        email=email_clean,
        created_at__gte=now - timedelta(hours=1),
    ).aggregate(total=Sum('attempts'))['total'] or 0
    if attempts_last_hour >= MAX_ATTEMPTS_PER_HOUR_EMAIL:
        return {
            "success": False,
            "error": "Zu viele Fehlversuche. Bitte versuchen Sie es in einer Stunde erneut."
        }

    expected_hash = _hash_otp(email_clean, code_clean)
    if not hmac.compare_digest(otp_record.otp_hash, expected_hash):
        # Atomic increment (M2): parallel guesses cannot race past
        # the cap by reading the same attempts value.
        EmailOTP.objects.filter(pk=otp_record.pk).update(
            attempts=F('attempts') + 1)
        otp_record.refresh_from_db(fields=['attempts'])
        remaining = max(0, MAX_ATTEMPTS - otp_record.attempts)
        return {
            "success": False,
            "error": f"Falscher Code. Noch {remaining} Versuch(e) übrig."
        }

    # Single-use, claimed atomically so a parallel verify of the same
    # code cannot also succeed.
    claimed = EmailOTP.objects.filter(
        pk=otp_record.pk, is_verified=False).update(is_verified=True)
    if not claimed:
        return {
            "success": False,
            "error": "Der Bestätigungscode ist ungültig oder abgelaufen. Bitte fordern Sie einen neuen an."
        }

    user = User.objects.filter(email__iexact=email_clean).first()
    created = False
    if not user:
        username = email_clean
        if User.objects.filter(username=username).exists():
            username = f"{email_clean}_{secrets.token_hex(3)}"
        user = User.objects.create(
            username=username,
            email=email_clean,
            first_name=first_name.strip(),
            last_name=last_name.strip()
        )
        created = True
    else:
        updated_fields = []
        if first_name.strip() and not user.first_name:
            user.first_name = first_name.strip()
            updated_fields.append('first_name')
        if last_name.strip() and not user.last_name:
            user.last_name = last_name.strip()
            updated_fields.append('last_name')
        if updated_fields:
            user.save(update_fields=updated_fields)

    profile, _ = UserProfile.objects.get_or_create(user=user)
    if language in ('de', 'en', 'fr', 'es') and profile.language != language:
        profile.language = language
        profile.save(update_fields=['language'])

    token = AuthToken.create_for_user(user)

    return {
        "success": True,
        "is_new_user": created,
        "token": token.raw_key,
        "user": {
            "id": user.id,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "full_name": f"{user.first_name} {user.last_name}".strip() or user.email,
            "language": profile.language,
            "phone": profile.phone,
            "street": profile.street,
            "house_number": profile.house_number,
            "postal_code": profile.postal_code,
            "city": profile.city,
            "country": profile.country,
            "created_at": user.date_joined.isoformat()
        }
    }
