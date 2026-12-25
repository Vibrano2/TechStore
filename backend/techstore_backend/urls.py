"""
URL configuration for TechStore Germany Backend.
All API endpoints are mounted under /api/v1/ as per ARCHITECTURE.md.

Dual mount (L6): cPanel Passenger mounts this app at /api, so Django
sees paths starting v1/...; local dev/direct access sees api/v1/...
Both prefixes therefore route to the same views. This doubles the
exposed URL surface but not the permission surface (identical views,
auth and throttles). Do NOT remove the v1/ mount while Passenger
app_uri=api (preview techstore.gadwaytech.com depends on it).
Set DJANGO_DUAL_URL_MOUNT=False only for a deployment that is
reached exclusively with the full /api/v1/ prefix.
"""

import os

from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse


def api_root_view(request):
    return JsonResponse({
        "status": "online",
        "market": "Germany (DE)",
        "currency": "EUR",
        "version": "v1",
        "endpoints": {
            "products": "/api/v1/products/",
            "categories": "/api/v1/categories/",
            "brands": "/api/v1/brands/",
            "cart": "/api/v1/cart/",
            "orders": "/api/v1/orders/",
            "returns": "/api/v1/returns/",
            "auth": {
                "send_otp": "/api/v1/auth/send-otp/",
                "verify_otp": "/api/v1/auth/verify-otp/",
                "me": "/api/v1/auth/me/",
                "logout": "/api/v1/auth/logout/",
            },
            "legal": "/api/v1/legal/",
            "warranty_claims": "/api/v1/warranty-claims/",
            "admin": "/admin/",
        }
    })


def _api_includes():
    return [
        include('apps.catalogue.urls'),
        include('apps.orders.urls'),
        include('apps.compliance.urls'),
        include('apps.authentication.urls'),
    ]

urlpatterns = [
    path('', api_root_view, name='root-health'),
    path('admin/', admin.site.urls),
    # Full /api/v1/ prefix (local dev, direct proxy).
    *[path('api/v1/', inc) for inc in _api_includes()],
]

if os.environ.get('DJANGO_DUAL_URL_MOUNT', 'True').lower() in ('true', '1', 'yes'):
    # cPanel Passenger mount at /api: Django sees v1/... (see above).
    urlpatterns += [path('v1/', inc) for inc in _api_includes()]
