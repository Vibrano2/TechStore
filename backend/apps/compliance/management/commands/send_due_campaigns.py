"""Cron entry point ($0, no Celery): send scheduled campaigns that are due.
Run from cPanel cron every few minutes."""
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.compliance.models import EmailCampaign
from apps.compliance.newsletter import send_campaign


class Command(BaseCommand):
    help = 'Send due scheduled newsletter campaigns.'

    def handle(self, *args, **options):
        due = EmailCampaign.objects.filter(
            status='scheduled', scheduled_at__lte=timezone.now())
        for campaign in due:
            result = send_campaign(campaign)
            self.stdout.write(f'campaign {campaign.id}: {result}')
