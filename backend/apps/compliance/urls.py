from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import LegalNoticeViewSet, WarrantyClaimViewSet, WiderrufView, ContactView
from .newsletter_views import (NewsletterSubscribeView, NewsletterConfirmView,
                               NewsletterUnsubscribeView, NewsletterWebhookView,
                               AdminSubscribersView, AdminCampaignView,
                               AdminCampaignActionView)

router = DefaultRouter()
router.register(r'legal', LegalNoticeViewSet, basename='legal-notice')
router.register(r'warranty-claims', WarrantyClaimViewSet, basename='warranty-claim')

urlpatterns = [
    path('widerruf/', WiderrufView.as_view(), name='widerruf'),
    path('contact/', ContactView.as_view(), name='contact'),
    path('newsletter/subscribe/', NewsletterSubscribeView.as_view(), name='newsletter-subscribe'),
    path('newsletter/confirm/', NewsletterConfirmView.as_view(), name='newsletter-confirm'),
    path('newsletter/unsubscribe/', NewsletterUnsubscribeView.as_view(), name='newsletter-unsubscribe'),
    path('newsletter/webhook/', NewsletterWebhookView.as_view(), name='newsletter-webhook'),
    path('intern/subscribers/', AdminSubscribersView.as_view(), name='admin-subscribers'),
    path('intern/campaigns/', AdminCampaignView.as_view(), name='admin-campaigns'),
    path('intern/campaigns/<int:campaign_id>/action/', AdminCampaignActionView.as_view(), name='admin-campaign-action'),
] + router.urls
