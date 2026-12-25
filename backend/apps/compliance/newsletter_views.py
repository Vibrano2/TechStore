"""Newsletter public + admin endpoints (item 14)."""
import hmac

from django.conf import settings
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.authentication.security import admin_scope, audit_admin
from apps.orders.models import Coupon
from .models import EmailCampaign, NewsletterSubscriber
from .newsletter import (
    campaign_audience, email_configured, read_token, render_campaign,
    send_campaign, send_confirmation_email, send_email, send_welcome_email,
    wrap_template,
)


def _err(msg, code=status.HTTP_400_BAD_REQUEST):
    return Response({'error': msg}, status=code)


class NewsletterSubscribeView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'otp_send'

    def post(self, request):
        email = str(request.data.get('email') or '').strip().lower()
        if not email or '@' not in email or len(email) > 254:
            return _err('Bitte eine gültige E-Mail-Adresse angeben.')
        if not email_configured():
            return _err('Newsletter-Anmeldung ist derzeit nicht verfügbar.',
                        status.HTTP_503_SERVICE_UNAVAILABLE)
        language = str(request.data.get('language') or 'de')[:5]
        ip = (request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip()
              or request.META.get('REMOTE_ADDR'))
        subscriber, _ = NewsletterSubscriber.objects.get_or_create(
            email=email, defaults={'language': language, 'source': 'website',
                                   'consent_ip': ip or None})
        # Generic response: never reveal whether an address is subscribed.
        if subscriber.status != 'confirmed':
            subscriber.status = 'pending'
            subscriber.language = language
            subscriber.consent_ip = ip or None
            subscriber.save(update_fields=['status', 'language', 'consent_ip'])
            send_confirmation_email(subscriber)
        return Response({'success': True,
                         'message': 'Bitte prüfen Sie Ihr Postfach und bestätigen Sie die Anmeldung.'})


class NewsletterConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        subscriber = read_token(request.data.get('token') or '', 'confirm')
        if not subscriber:
            return _err('Bestätigungslink ungültig oder abgelaufen.')
        if subscriber.status != 'confirmed':
            subscriber.status = 'confirmed'
            subscriber.confirmed_at = timezone.now()
            subscriber.unsubscribed_at = None
            subscriber.save(update_fields=['status', 'confirmed_at', 'unsubscribed_at'])
            send_welcome_email(subscriber)
        return Response({'success': True, 'message': 'Anmeldung bestätigt.'})


class NewsletterUnsubscribeView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        subscriber = read_token(request.data.get('token') or '', 'unsubscribe')
        if not subscriber:
            return _err('Abmeldelink ungültig oder abgelaufen.')
        subscriber.status = 'unsubscribed'
        subscriber.unsubscribed_at = timezone.now()
        subscriber.save(update_fields=['status', 'unsubscribed_at'])
        return Response({'success': True, 'message': 'Sie wurden abgemeldet.'})


class NewsletterWebhookView(APIView):
    """Bounce/complaint hooks, env-gated by shared secret header."""
    permission_classes = [AllowAny]

    def post(self, request):
        secret = getattr(settings, 'NEWSLETTER_WEBHOOK_SECRET', '') or ''
        provided = request.headers.get('X-Webhook-Secret', '')
        if not secret or not hmac.compare_digest(secret, provided):
            return _err('Nicht autorisiert.', status.HTTP_401_UNAUTHORIZED)
        email = str(request.data.get('email') or '').strip().lower()
        event = str(request.data.get('type') or '').lower()
        subscriber = NewsletterSubscriber.objects.filter(email=email).first()
        if subscriber and event in ('bounce', 'bounced', 'complaint', 'complained', 'spam'):
            subscriber.status = 'bounced' if 'bounce' in event else 'complained'
            subscriber.save(update_fields=['status'])
        return Response({'received': True})


# --- Admin ---
class AdminSubscribersView(APIView):
    permission_classes = [admin_scope('support', 'operations', 'finance')]

    def get(self, request):
        counts = {s: NewsletterSubscriber.objects.filter(status=s).count()
                  for s, _ in NewsletterSubscriber.STATUS}
        recent = NewsletterSubscriber.objects.all()[:100]
        return Response({'counts': counts, 'subscribers': [{
            'id': s.id, 'email': s.email, 'status': s.status,
            'language': s.language, 'source': s.source,
            'consent_at': s.consent_at.isoformat(),
            'confirmed_at': s.confirmed_at.isoformat() if s.confirmed_at else None,
        } for s in recent]})


class AdminCampaignView(APIView):
    permission_classes = [admin_scope('operations', 'finance')]

    def get(self, request):
        return Response({'email_configured': email_configured(), 'campaigns': [{
            'id': c.id, 'subject': c.subject, 'status': c.status,
            'language': c.language, 'coupon_code': c.coupon_code,
            'scheduled_at': c.scheduled_at.isoformat() if c.scheduled_at else None,
            'sent_at': c.sent_at.isoformat() if c.sent_at else None,
            'audience': campaign_audience(c).count(),
            'sent': c.sends.filter(status='sent').count(),
            'failed': c.sends.filter(status='failed').count(),
            'created_at': c.created_at.isoformat(),
        } for c in EmailCampaign.objects.all()[:50]]})

    def post(self, request):
        subject = str(request.data.get('subject') or '').strip()
        html_body = str(request.data.get('html_body') or '').strip()
        if not subject or not html_body:
            return _err('Betreff und Inhalt sind erforderlich.')
        coupon_code = str(request.data.get('coupon_code') or '').strip().upper()
        if coupon_code and not Coupon.objects.filter(
                code__iexact=coupon_code, is_active=True).exists():
            return _err('Dieser Gutscheincode existiert nicht oder ist inaktiv.')
        scheduled = parse_datetime(request.data['scheduled_at']) \
            if request.data.get('scheduled_at') else None
        campaign = EmailCampaign.objects.create(
            subject=subject, html_body=html_body,
            text_body=str(request.data.get('text_body') or ''),
            language=str(request.data.get('language') or '')[:5],
            coupon_code=coupon_code,
            status='scheduled' if scheduled else 'draft',
            scheduled_at=scheduled, created_by=request.user)
        audit_admin(request, 'campaign.created', 'campaign', campaign.id,
                    {'subject': subject})
        return Response({'success': True, 'id': campaign.id,
                         'audience': campaign_audience(campaign).count()},
                        status=status.HTTP_201_CREATED)


class AdminCampaignActionView(APIView):
    permission_classes = [admin_scope('operations', 'finance')]

    def post(self, request, campaign_id):
        campaign = EmailCampaign.objects.filter(id=campaign_id).first()
        if not campaign:
            return _err('Kampagne nicht gefunden.', status.HTTP_404_NOT_FOUND)
        action = str(request.data.get('action') or '').strip().lower()
        if action == 'preview':
            dummy = NewsletterSubscriber(email='vorschau@beispiel.de')
            return Response({'html': render_campaign(campaign, dummy),
                             'audience': campaign_audience(campaign).count()})
        if action == 'test':
            if not email_configured():
                return _err('E-Mail-Versand ist nicht konfiguriert.',
                            status.HTTP_503_SERVICE_UNAVAILABLE)
            to = request.user.email
            if not to:
                return _err('Für Ihr Admin-Konto ist keine E-Mail hinterlegt.')
            dummy = NewsletterSubscriber(email=to)
            ok = send_email(to, f'[Test] {campaign.subject}',
                            render_campaign(campaign, dummy), campaign.text_body)
            if not ok:
                return _err('Testversand fehlgeschlagen.', status.HTTP_502_BAD_GATEWAY)
            audit_admin(request, 'campaign.test_sent', 'campaign', campaign.id)
            return Response({'success': True, 'sent_to': to})
        if action == 'send':
            if not request.data.get('confirm'):
                return _err('Bitte den Versand ausdrücklich bestätigen.')
            result = send_campaign(campaign)
            if not result['success']:
                return _err(result['error'], status.HTTP_503_SERVICE_UNAVAILABLE)
            audit_admin(request, 'campaign.sent', 'campaign', campaign.id, result)
            return Response(result)
        return _err('Unbekannte Aktion.')
