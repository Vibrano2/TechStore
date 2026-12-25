"""Send one test email through the configured cPanel SMTP backend.

Usage: manage.py send_test_email --to you@example.de
Fails honestly when SMTP is unconfigured (no provider fallback).
"""
from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = 'Dispatches a test email via the configured SMTP backend.'

    def add_arguments(self, parser):
        parser.add_argument('--to', required=True,
                            help='Recipient email address.')
        parser.add_argument('--from-email', default='',
                            help='Sender (default: DEFAULT_FROM_EMAIL).')

    def handle(self, *args, **options):
        from_email = options['from_email'] or getattr(
            settings, 'DEFAULT_FROM_EMAIL', '')
        if not getattr(settings, 'EMAIL_HOST', ''):
            raise CommandError(
                'EMAIL_HOST is not configured; set the cPanel SMTP '
                'settings in backend/.env first.')
        if not from_email:
            raise CommandError(
                'No sender: set DEFAULT_FROM_EMAIL or pass --from-email.')
        msg = EmailMultiAlternatives(
            subject='TechnikWelt SMTP-Test',
            body='SMTP-Testnachricht von TechnikWelt.',
            from_email=from_email,
            to=[options['to']],
        )
        msg.encoding = 'utf-8'
        sent = msg.send(fail_silently=False)
        self.stdout.write(self.style.SUCCESS(
            f'[OK] Test email sent to {options["to"]} (sent: {sent})'))
