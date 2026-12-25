"""Promotional email (item 14): double opt-in, campaigns, send log.

Single provider (owner choice 2026-12-25): cPanel SMTP via Django's
SMTP backend, env-configured only. Fail-closed when unconfigured.
Company identity comes only from COMPANY_* env (C8).
"""
import html as html_lib
import logging
import re

from django.conf import settings
from django.core import signing
from django.core.mail import EmailMultiAlternatives
from django.utils import timezone

from .models import CampaignSend, EmailCampaign, NewsletterSubscriber

logger = logging.getLogger('techstore.newsletter')
_SALT = 'techstore.newsletter'
_TOKEN_MAX_AGE = 30 * 24 * 3600


def email_configured():
    return bool(getattr(settings, 'EMAIL_HOST', '')
                and getattr(settings, 'EMAIL_HOST_PASSWORD', '')
                and getattr(settings, 'DEFAULT_FROM_EMAIL', ''))


def make_token(subscriber, purpose):
    return signing.dumps({'id': subscriber.id, 'email': subscriber.email,
                          'purpose': purpose}, salt=_SALT)


def read_token(token, purpose):
    try:
        data = signing.loads(token, salt=_SALT, max_age=_TOKEN_MAX_AGE)
    except signing.BadSignature:
        return None
    if data.get('purpose') != purpose:
        return None
    subscriber = NewsletterSubscriber.objects.filter(id=data.get('id')).first()
    if not subscriber or subscriber.email.lower() != str(data.get('email', '')).lower():
        return None
    return subscriber


def _frontend():
    return (getattr(settings, 'FRONTEND_URL', '') or '').rstrip('/')


def confirm_url(subscriber):
    return f"{_frontend()}/newsletter/confirm?token={make_token(subscriber, 'confirm')}"


def unsubscribe_url(subscriber):
    return f"{_frontend()}/newsletter/unsubscribe?token={make_token(subscriber, 'unsubscribe')}"


def company_footer_html():
    name = getattr(settings, 'COMPANY_NAME', '') or ''
    street = getattr(settings, 'COMPANY_STREET', '') or ''
    city = getattr(settings, 'COMPANY_CITY', '') or ''
    if not name:
        return '<p style="color:#64748B;font-size:12px">Impressum wird vor dem Start ergänzt.</p>'
    return (f'<p style="color:#64748B;font-size:12px">{html_lib.escape(name)}'
            f'{", " + html_lib.escape(street) if street else ""}'
            f'{", " + html_lib.escape(city) if city else ""}</p>')


def wrap_template(body_html, subscriber=None):
    unsub = ''
    if subscriber is not None:
        unsub = (f'<p style="font-size:12px"><a href="{unsubscribe_url(subscriber)}">'
                 f'Newsletter abbestellen</a></p>')
    return (
        '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;'
        'border:1px solid #E3E8EF;border-radius:12px;padding:28px">'
        f'{body_html}<hr style="border:none;border-top:1px solid #E3E8EF;margin:24px 0">'
        f'{company_footer_html()}{unsub}</div>')


def send_email(to, subject, html_body, text_body='', headers=None):
    """cPanel SMTP only. True only when SMTP accepted the message."""
    if not email_configured():
        return False
    try:
        msg = EmailMultiAlternatives(
            subject, text_body or re.sub('<[^>]+>', '', html_body),
            settings.DEFAULT_FROM_EMAIL, [to], headers=headers or {})
        msg.attach_alternative(html_body, 'text/html')
        return bool(msg.send(fail_silently=False))
    except Exception as exc:
        logger.warning('SMTP send failed: %s', type(exc).__name__)
        return False


def send_confirmation_email(subscriber):
    body = (f'<h2>Bitte bestätigen Sie Ihre Anmeldung</h2>'
            f'<p>Klicken Sie auf den Link, um den Newsletter zu aktivieren '
            f'(Double-Opt-In):</p><p><a href="{confirm_url(subscriber)}">'
            f'Anmeldung bestätigen</a></p>'
            f'<p>Wenn Sie sich nicht angemeldet haben, ignorieren Sie diese E-Mail.</p>')
    return send_email(subscriber.email, 'Bitte bestätigen Sie Ihre Newsletter-Anmeldung',
                      wrap_template(body, subscriber))


def send_welcome_email(subscriber):
    body = ('<h2>Willkommen!</h2><p>Ihre Anmeldung ist bestätigt. '
            'Sie erhalten ab jetzt unsere Angebote und Neuigkeiten.</p>')
    return send_email(subscriber.email, 'Willkommen beim Newsletter',
                      wrap_template(body, subscriber),
                      headers=_list_unsubscribe_headers(subscriber))


def _list_unsubscribe_headers(subscriber):
    url = unsubscribe_url(subscriber)
    return {'List-Unsubscribe': f'<{url}>',
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'}


def campaign_audience(campaign):
    qs = NewsletterSubscriber.objects.filter(status='confirmed')
    if campaign.language:
        qs = qs.filter(language=campaign.language)
    return qs


def render_campaign(campaign, subscriber):
    body = campaign.html_body
    if campaign.coupon_code:
        body += (f'<p style="font-size:16px">Ihr Gutscheincode: '
                 f'<strong>{html_lib.escape(campaign.coupon_code)}</strong></p>')
    return wrap_template(body, subscriber)


def send_campaign(campaign):
    """Batched send to confirmed subscribers only, with send log."""
    if not email_configured():
        return {'success': False, 'error': 'E-Mail-Versand ist nicht konfiguriert.'}
    if campaign.status == 'sent':
        return {'success': False, 'error': 'Kampagne wurde bereits gesendet.'}
    campaign.status = 'sending'
    campaign.save(update_fields=['status'])
    sent = failed = 0
    # cPanel shared hosting enforces hourly sending limits: cap each
    # run (cron resumes) instead of blasting the whole list at once.
    max_per_run = int(getattr(settings, 'CAMPAIGN_MAX_PER_RUN', 200) or 200)
    processed = 0
    for subscriber in campaign_audience(campaign).iterator():
        if processed >= max_per_run:
            campaign.status = 'scheduled'
            campaign.scheduled_at = timezone.now() + timezone.timedelta(hours=1)
            campaign.save(update_fields=['status', 'scheduled_at'])
            return {'success': True, 'sent': sent, 'failed': failed,
                    'audience': sent + failed, 'remaining_scheduled': True}
        processed += 1
        if CampaignSend.objects.filter(campaign=campaign, subscriber=subscriber,
                                       status='sent').exists():
            continue
        ok = send_email(subscriber.email, campaign.subject,
                        render_campaign(campaign, subscriber),
                        campaign.text_body,
                        headers=_list_unsubscribe_headers(subscriber))
        CampaignSend.objects.update_or_create(
            campaign=campaign, subscriber=subscriber,
            defaults={'email': subscriber.email,
                      'status': 'sent' if ok else 'failed',
                      'error': '' if ok else 'provider_rejected'})
        sent += int(ok); failed += int(not ok)
    campaign.status = 'sent' if failed == 0 else 'failed'
    campaign.sent_at = timezone.now()
    campaign.save(update_fields=['status', 'sent_at'])
    return {'success': True, 'sent': sent, 'failed': failed,
            'audience': sent + failed}
