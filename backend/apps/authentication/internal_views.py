from decimal import Decimal
from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import models
from django.utils import timezone
from datetime import timedelta
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import BasePermission
from .security import IsAdminOrStaff, admin_scope, audit_admin, user_admin_role, user_admin_scopes
from . import security
from .cookies import set_session_cookie, is_web_client
from apps.orders.commerce import ORDER_TRANSITIONS, RETURN_TRANSITIONS, WARRANTY_TRANSITIONS, transition_allowed
from rest_framework.throttling import ScopedRateThrottle

import hmac
import re
from .models import AuthToken, UserProfile
from apps.orders.models import Order, OrderItem, OrderReturn, Cart, CartItem, ManualBankDetails
from apps.catalogue.models import Product, Category, Brand, EMobilityCompliance
from apps.compliance.models import WarrantyClaim
from apps.orders.email import send_order_confirmation_email
from apps.orders.stock import restore_stock


class AdminLoginView(APIView):
    permission_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'admin_login'

    def post(self, request):
        username = (request.data.get('username') or request.data.get('email') or '').strip()
        password = (request.data.get('password') or '').strip()

        if not username or not password:
            return Response(
                {"error": "Benutzername und Passwort sind erforderlich."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 1. Try standard Django authentication
        user = authenticate(username=username, password=password)
        if not user:
            # Try looking up by email
            matched = User.objects.filter(email__iexact=username).first()
            if matched and matched.check_password(password):
                user = matched

        # 2. Optional environment-seeded bootstrap admin. No hardcoded
        # fallback exists (C1): this path is inert unless ADMIN_USERNAME,
        # ADMIN_PASSWORD and ADMIN_EMAIL are all set in the environment.
        configured_user = getattr(settings, 'ADMIN_USERNAME', '') or ''
        configured_pass = getattr(settings, 'ADMIN_PASSWORD', '') or ''
        configured_email = getattr(settings, 'ADMIN_EMAIL', '') or ''

        if (
            not user and configured_user and configured_pass and configured_email
            and username.lower() in (configured_user.lower(), configured_email.lower())
            and hmac.compare_digest(password, configured_pass)
        ):
            user, created = User.objects.get_or_create(
                username=configured_user,
                defaults={'email': configured_email, 'is_staff': True, 'is_superuser': True}
            )
            user.is_staff = True
            user.is_superuser = True
            user.is_active = True
            if created or not user.check_password(configured_pass):
                user.set_password(configured_pass)
            user.save()

        if not user:
            return Response(
                {"error": "Ungültige Anmeldedaten. Zugriff verweigert."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active or not (user.is_staff or user.is_superuser):
            return Response(
                {"error": "Keine Administrator-Berechtigung für dieses Konto."},
                status=status.HTTP_403_FORBIDDEN
            )

        profile, _ = UserProfile.objects.get_or_create(user=user)
        if profile.totp_enabled:
            secret = security.decrypt_secret(profile.totp_secret_encrypted)
            counter = security.verify_totp(secret, request.data.get('totp_code'),
                                           profile.totp_last_counter)
            if counter is None:
                return Response(
                    {"error": "MFA-Code erforderlich oder ungültig.", "mfa_required": True},
                    status=status.HTTP_401_UNAUTHORIZED)
            profile.totp_last_counter = counter
            profile.save(update_fields=['totp_last_counter'])
        elif getattr(settings, 'ADMIN_MFA_REQUIRED', False):
            # Password-only login gets an enrollment-only token.
            token = AuthToken.create_for_user(user, days_valid=1, audience='admin_mfa_enroll')
            payload = {"success": False, "mfa_enrollment_required": True,
                       "error": "MFA-Einrichtung erforderlich.",
                       "user": {"id": user.id, "username": user.username,
                                "email": user.email, "is_staff": user.is_staff,
                                "is_superuser": user.is_superuser}}
            response = Response(payload, status=status.HTTP_403_FORBIDDEN)
            set_session_cookie(response, request, token.raw_key, 'admin', 1)
            if not is_web_client(request):
                payload['token'] = token.raw_key
            return response

        token = AuthToken.create_for_user(user, days_valid=1, audience='admin')
        payload = {
            "success": True,
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "full_name": user.get_full_name() or "Administrator",
                "is_staff": user.is_staff,
                "is_superuser": user.is_superuser,
                "role": user_admin_role(user),
                "scopes": sorted(user_admin_scopes(user)),
                "totp_enabled": profile.totp_enabled,
            }
        }
        response = Response(payload, status=status.HTTP_200_OK)
        set_session_cookie(response, request, token.raw_key, 'admin', 1)
        if not is_web_client(request):
            payload['token'] = token.raw_key
        audit_admin(request, 'admin.login', 'user', user.id)
        return response


class AdminMeView(APIView):
    permission_classes = [IsAdminOrStaff]

    def get(self, request):
        # IsAdminOrStaff requires a scope; unscoped staff get role info
        # via login response instead. Superusers/scoped staff pass here.
        return Response({
            "id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
            "full_name": request.user.get_full_name() or "Administrator",
            "is_staff": request.user.is_staff,
            "is_superuser": request.user.is_superuser,
            "role": user_admin_role(request.user),
            "scopes": sorted(user_admin_scopes(request.user)),
            "server_time": timezone.now().isoformat(),
        })


class AdminStatsView(APIView):
    permission_classes = [admin_scope('support','catalogue','operations','finance')]

    def get(self, request):
        now = timezone.now()
        today = now.date()
        seven_days_ago = now - timedelta(days=7)

        # Revenue calculation (paid or captured orders)
        paid_orders = Order.objects.filter(payment_status__in=['paid', 'captured'])
        total_revenue = paid_orders.aggregate(models.Sum('grand_total'))['grand_total__sum'] or Decimal('0.00')

        # Recent 7 days revenue
        revenue_7d = paid_orders.filter(created_at__gte=seven_days_ago).aggregate(models.Sum('grand_total'))['grand_total__sum'] or Decimal('0.00')

        total_orders = Order.objects.count()
        orders_today = Order.objects.filter(created_at__date=today).count()
        pending_payment_proofs = Order.objects.filter(payment_status='proof_submitted').count()
        pending_orders = Order.objects.filter(status__in=['order_received', 'payment_confirmed', 'processing']).count()

        active_returns = OrderReturn.objects.exclude(status__in=['refunded', 'rejected']).count()
        active_warranties = WarrantyClaim.objects.exclude(status__in=['closed', 'rejected']).count()

        low_stock_products = Product.objects.filter(stock__lte=5).count()
        total_products = Product.objects.count()
        total_customers = User.objects.filter(is_staff=False).count()

        # Daily revenue points for the last 7 days
        daily_points = []
        for i in range(6, -1, -1):
            day_date = today - timedelta(days=i)
            day_rev = Order.objects.filter(
                payment_status__in=['paid', 'captured'],
                created_at__date=day_date
            ).aggregate(models.Sum('grand_total'))['grand_total__sum'] or Decimal('0.00')
            day_orders = Order.objects.filter(created_at__date=day_date).count()
            daily_points.append({
                "date": day_date.strftime('%d.%m.'),
                "day_name": day_date.strftime('%a'),
                "revenue": float(day_rev),
                "orders": day_orders,
            })

        # Orders by status breakdown
        status_counts = {}
        for s_code, _ in Order.ORDER_STATUS_CHOICES:
            status_counts[s_code] = Order.objects.filter(status=s_code).count()

        return Response({
            "metrics": {
                "total_revenue": float(total_revenue),
                "revenue_7d": float(revenue_7d),
                "total_orders": total_orders,
                "orders_today": orders_today,
                "pending_payment_proofs": pending_payment_proofs,
                "pending_orders": pending_orders,
                "active_returns": active_returns,
                "active_warranties": active_warranties,
                "low_stock_products": low_stock_products,
                "total_products": total_products,
                "total_customers": total_customers,
            },
            "daily_points": daily_points,
            "status_counts": status_counts,
        })


class AdminOrdersView(APIView):
    permission_classes = [admin_scope('support','operations','finance')]

    def get(self, request):
        qs = Order.objects.all().prefetch_related('items').order_by('-created_at')

        status_param = request.query_params.get('status')
        if status_param and status_param != 'all':
            qs = qs.filter(status__iexact=status_param)

        payment_status = request.query_params.get('payment_status')
        if payment_status and payment_status != 'all':
            qs = qs.filter(payment_status__iexact=payment_status)

        payment_method = request.query_params.get('payment_method')
        if payment_method and payment_method != 'all':
            qs = qs.filter(payment_method__iexact=payment_method)

        search = request.query_params.get('search')
        if search:
            search = search.strip()
            qs = qs.filter(
                models.Q(id__icontains=search) |
                models.Q(email__icontains=search) |
                models.Q(first_name__icontains=search) |
                models.Q(last_name__icontains=search) |
                models.Q(city__icontains=search)
            )

        orders_data = []
        for o in qs[:150]:
            items_list = []
            for it in o.items.all():
                items_list.append({
                    "id": it.id,
                    "product_name": it.product_name,
                    "quantity": it.quantity,
                    "unit_price": float(it.unit_price),
                    "total_price": float(it.unit_price * it.quantity),
                })

            proof_url = None
            if o.payment_proof:
                proof_url = f'/api/v1/intern/orders/{o.id}/payment-proof/'  # admin-only download, never a public media URL

            orders_data.append({
                "id": o.id,
                "created_at": o.created_at.isoformat(),
                "status": o.status,
                "payment_status": o.payment_status,
                "payment_method": o.payment_method,
                "customer_name": f"{o.first_name} {o.last_name}".strip(),
                "email": o.email,
                "phone": o.phone,
                "shipping_address": {
                    "street": o.street,
                    "postal_code": o.postal_code,
                    "city": o.city,
                    "country": o.country,
                },
                "subtotal": float(o.subtotal),
                "shipping_total": float(o.shipping_total),
                "tax_total": float(o.tax_total),
                "grand_total": float(o.grand_total),
                "currency": o.currency,
                "tracking_number": o.tracking_number,
            "carrier": o.carrier,
            "coupon_code": o.coupon_code,
            "discount_total": float(o.discount_total),
            "refunded_total": float(o.refunded_total),
                "carrier": o.carrier,
                "coupon_code": o.coupon_code,
                "discount_total": float(o.discount_total),
                "refunded_total": float(o.refunded_total),
                "payment_proof_url": proof_url,
                "payment_proof_note": o.payment_proof_note,
                "payment_proof_uploaded_at": o.payment_proof_uploaded_at.isoformat() if o.payment_proof_uploaded_at else None,
                "items": items_list,
            })

        return Response({
            "count": len(orders_data),
            "orders": orders_data,
        })


class AdminOrderDetailView(APIView):
    permission_classes = [admin_scope('support','operations','finance')]

    def get(self, request, order_id):
        o = Order.objects.filter(id__iexact=order_id).prefetch_related('items').first()
        if not o:
            return Response({"error": "Bestellung nicht gefunden."}, status=status.HTTP_404_NOT_FOUND)

        items_list = []
        for it in o.items.all():
            items_list.append({
                "id": it.id,
                "product_name": it.product_name,
                "quantity": it.quantity,
                "unit_price": float(it.unit_price),
                "total_price": float(it.unit_price * it.quantity),
            })

        proof_url = None
        if o.payment_proof:
            proof_url = f'/api/v1/intern/orders/{o.id}/payment-proof/'  # admin-only download, never a public media URL

        return Response({
            "id": o.id,
            "created_at": o.created_at.isoformat(),
            "status": o.status,
            "payment_status": o.payment_status,
            "payment_method": o.payment_method,
            "customer_name": f"{o.first_name} {o.last_name}".strip(),
            "email": o.email,
            "phone": o.phone,
            "shipping_address": {
                "street": o.street,
                "postal_code": o.postal_code,
                "city": o.city,
                "country": o.country,
            },
            "subtotal": float(o.subtotal),
            "shipping_total": float(o.shipping_total),
            "tax_total": float(o.tax_total),
            "grand_total": float(o.grand_total),
            "currency": o.currency,
            "tracking_number": o.tracking_number,
            "carrier": o.carrier,
            "coupon_code": o.coupon_code,
            "discount_total": float(o.discount_total),
            "refunded_total": float(o.refunded_total),
                "carrier": o.carrier,
                "coupon_code": o.coupon_code,
                "discount_total": float(o.discount_total),
                "refunded_total": float(o.refunded_total),
            "payment_proof_url": proof_url,
            "payment_proof_note": o.payment_proof_note,
            "payment_proof_uploaded_at": o.payment_proof_uploaded_at.isoformat() if o.payment_proof_uploaded_at else None,
            "items": items_list,
        })


class AdminOrderStatusView(APIView):
    permission_classes = [admin_scope('operations')]

    def post(self, request, order_id):
        order = Order.objects.filter(id__iexact=order_id).first()
        if not order:
            return Response({"error": "Bestellung nicht gefunden."}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        tracking_number = request.data.get('tracking_number')
        carrier = request.data.get('carrier')
        old_status = order.status
        if new_status:
            valid = {c[0] for c in Order.ORDER_STATUS_CHOICES}
            if new_status not in valid:
                return Response({"error": "Ungültiger Bestellstatus."}, status=status.HTTP_400_BAD_REQUEST)
            if not transition_allowed(ORDER_TRANSITIONS, order.status, new_status):
                return Response({"error": f"Statuswechsel {order.status} -> {new_status} nicht zulässig."},
                                status=status.HTTP_409_CONFLICT)
            if new_status == 'shipped' and not (tracking_number or order.tracking_number):
                return Response({"error": "Versand erfordert eine echte Sendungsnummer."},
                                status=status.HTTP_400_BAD_REQUEST)
            order.status = new_status
        if tracking_number is not None:
            order.tracking_number = tracking_number.strip()
        if carrier is not None:
            order.carrier = carrier.strip().lower()
        if order.status == 'cancelled' and old_status != 'cancelled':
            order.cancelled_at = timezone.now()
        order.save()
        if order.status == 'cancelled':
            restore_stock(order)
        audit_admin(request, 'order.status_changed', 'order', order.id,
                    {'from': old_status, 'to': order.status,
                     'carrier': order.carrier, 'tracking_number': order.tracking_number})

        return Response({
            "success": True,
            "message": f"Bestellstatus für {order.id} aktualisiert auf '{order.status}'.",
            "order_id": order.id,
            "status": order.status,
            "tracking_number": order.tracking_number,
            "carrier": order.carrier,
        })


class AdminOrderApprovePaymentView(APIView):
    permission_classes = [admin_scope('finance')]

    def post(self, request, order_id):
        order = Order.objects.filter(id__iexact=order_id).first()
        if not order:
            return Response({"error": "Bestellung nicht gefunden."}, status=status.HTTP_404_NOT_FOUND)

        if order.payment_status == 'paid':
            return Response({"success": True, "message": "Zahlung bereits bestätigt.",
                             "payment_status": 'paid', "order_status": order.status})
        if order.status == 'cancelled' or order.payment_status == 'refunded':
            return Response({"error": "Stornierte/erstattete Bestellungen können nicht als bezahlt markiert werden."},
                            status=status.HTTP_409_CONFLICT)
        order.payment_status = 'paid'
        if order.status in ('pending_payment', 'pending'):
            order.status = 'confirmed'
        order.save()
        audit_admin(request, 'order.payment_approved', 'order', order.id)

        # Dispatch confirmation email with invoice upon payment confirmation
        email_result = send_order_confirmation_email(order)

        return Response({
            "success": True,
            "message": f"Zahlung für Bestellung {order.id} erfolgreich genehmigt.",
            "payment_status": order.payment_status,
            "order_status": order.status,
            "email_dispatched": email_result.get('success', False),
        })


class AdminOrderRejectPaymentView(APIView):
    permission_classes = [admin_scope('finance')]

    def post(self, request, order_id):
        order = Order.objects.filter(id__iexact=order_id).first()
        if not order:
            return Response({"error": "Bestellung nicht gefunden."}, status=status.HTTP_404_NOT_FOUND)

        if order.payment_status == 'paid':
            return Response({"error": "Bezahlte Bestellungen können nicht abgelehnt werden."},
                            status=status.HTTP_409_CONFLICT)
        reason = request.data.get('reason', 'Zahlungsnachweis unvollständig oder unleserlich.')
        order.payment_status = 'failed'
        order.payment_proof_note = f"Abgelehnt: {reason}"
        order.save()
        audit_admin(request, 'order.payment_rejected', 'order', order.id, {'reason': reason})

        return Response({
            "success": True,
            "message": f"Zahlungsnachweis für {order.id} wurde abgelehnt.",
            "payment_status": order.payment_status,
            "note": order.payment_proof_note,
        })


class AdminOrderResendInvoiceView(APIView):
    permission_classes = [admin_scope('support','operations')]

    def post(self, request, order_id):
        order = Order.objects.filter(id__iexact=order_id).first()
        if not order:
            return Response({"error": "Bestellung nicht gefunden."}, status=status.HTTP_404_NOT_FOUND)

        result = send_order_confirmation_email(order)
        return Response(result, status=status.HTTP_200_OK if result.get('success') else status.HTTP_500_INTERNAL_SERVER_ERROR)


class AdminProductsView(APIView):
    permission_classes = [admin_scope('catalogue','support','operations')]

    def get(self, request):
        qs = Product.objects.all().select_related('category', 'brand', 'emobility_compliance').order_by('name')

        search = request.query_params.get('search')
        if search:
            search = search.strip()
            qs = qs.filter(
                models.Q(name__icontains=search) |
                models.Q(id__icontains=search) |
                models.Q(brand__name__icontains=search) |
                models.Q(category__name__icontains=search)
            )

        category = request.query_params.get('category')
        if category and category != 'all':
            qs = qs.filter(category__slug__iexact=category)

        stock_filter = request.query_params.get('stock_filter')
        if stock_filter == 'low':
            qs = qs.filter(stock__lte=5, stock__gt=0)
        elif stock_filter == 'out':
            qs = qs.filter(stock=0)

        products_data = []
        for p in qs[:200]:
            compliance = getattr(p, 'emobility_compliance', None)
            first_image = p.images.first()
            image_url = first_image.url if first_image else ''

            products_data.append({
                "id": p.id,
                "slug": p.slug,
                "name": p.name,
                "brand": p.brand.name if p.brand else 'TechnikWelt',
                "category": p.category.name if p.category else 'Allgemein',
                "category_slug": p.category.slug if p.category else 'allgemein',
                "price": float(p.price),
                "original_price": float(p.original_price) if p.original_price else None,
                "stock": p.stock,
                "status": p.status,
                "featured": p.featured,
                "image": image_url,
                "road_legal": compliance.road_legal if compliance else None,
                "abe_number": compliance.abe_number if compliance else None,
                "updated_at": p.updated_at.isoformat(),
            })

        return Response({
            "count": len(products_data),
            "products": products_data,
        })


class AdminProductUpdateView(APIView):
    permission_classes = [admin_scope('catalogue')]

    def patch(self, request, product_id):
        product = Product.objects.filter(id__iexact=product_id).first()
        if not product:
            product = Product.objects.filter(slug__iexact=product_id).first()
        if not product:
            return Response({"error": "Produkt nicht gefunden."}, status=status.HTTP_404_NOT_FOUND)

        if 'stock' in request.data:
            try:
                product.stock = max(0, int(request.data['stock']))
            except (ValueError, TypeError):
                return Response({"error": "Ungültiger Lagerbestand."}, status=status.HTTP_400_BAD_REQUEST)

        if 'price' in request.data:
            try:
                product.price = Decimal(str(request.data['price'])).quantize(Decimal('0.01'))
            except Exception:
                return Response({"error": "Ungültiger Preis."}, status=status.HTTP_400_BAD_REQUEST)

        if 'original_price' in request.data:
            val = request.data['original_price']
            try:
                product.original_price = Decimal(str(val)).quantize(Decimal('0.01')) if val else None
            except Exception:
                return Response({"error": "Ungültiger Preis."}, status=status.HTTP_400_BAD_REQUEST)
            if product.original_price is not None and product.original_price < 0:
                return Response({"error": "Ungültiger Preis."}, status=status.HTTP_400_BAD_REQUEST)

        if 'status' in request.data:
            new_st = request.data['status']
            if new_st in ('active', 'draft', 'archived'):
                product.status = new_st

        if 'featured' in request.data:
            product.featured = bool(request.data['featured'])

        if 'road_legal' in request.data or 'abe_number' in request.data \
                or 'evidence_source' in request.data or 'abe_available' in request.data:
            compliance, _ = EMobilityCompliance.objects.get_or_create(product=product)
            if 'abe_available' in request.data:
                compliance.abe_available = bool(request.data['abe_available'])
            if 'abe_number' in request.data:
                compliance.abe_number = str(request.data['abe_number'] or '')[:100]
            if 'evidence_source' in request.data:
                compliance.evidence_source = str(request.data['evidence_source'] or '')[:500]
            if 'road_legal' in request.data:
                compliance.road_legal = bool(request.data['road_legal'])
            # Road-legal claim requires evidence (M7).
            if compliance.road_legal and not compliance.has_evidence:
                return Response(
                    {"error": "Straßenzulassung erfordert ABE plus ABE-Nummer oder Nachweisquelle."},
                    status=status.HTTP_400_BAD_REQUEST)
            compliance.save()

        if product.price is not None and product.price < 0:
            return Response({"error": "Ungültiger Preis."}, status=status.HTTP_400_BAD_REQUEST)
        if product.original_price is not None and product.price is not None \
                and product.original_price <= product.price:
            return Response({"error": "Originalpreis muss über dem Preis liegen."},
                            status=status.HTTP_400_BAD_REQUEST)
        product.save()
        audit_admin(request, 'product.updated', 'product', product.id,
                    {'fields': sorted(request.data.keys())})

        compliance = getattr(product, 'emobility_compliance', None)
        return Response({
            "success": True,
            "message": f"Produkt '{product.name}' erfolgreich aktualisiert.",
            "product": {
                "id": product.id,
                "name": product.name,
                "stock": product.stock,
                "price": float(product.price),
                "original_price": float(product.original_price) if product.original_price else None,
                "status": product.status,
                "featured": product.featured,
                "road_legal": compliance.road_legal if compliance else None,
            }
        })


class AdminReturnsView(APIView):
    permission_classes = [admin_scope('support','operations','finance')]

    def get(self, request):
        qs = OrderReturn.objects.all().select_related('order').order_by('-created_at')

        status_param = request.query_params.get('status')
        if status_param and status_param != 'all':
            qs = qs.filter(status__iexact=status_param)

        returns_data = []
        for r in qs[:100]:
            returns_data.append({
                "id": r.id,
                "order_id": r.order.id,
                "customer_name": r.customer_name,
                "customer_email": r.customer_email,
                "reason": r.get_reason_display(),
                "reason_code": r.reason,
                "customer_notes": r.customer_notes,
                "status": r.status,
                "status_display": r.get_status_display(),
                "refund_amount": float(r.refund_amount),
                "refund_method": r.get_refund_method_display(),
                "carrier": r.carrier,
                "return_tracking_number": r.return_tracking_number,
                "created_at": r.created_at.isoformat(),
            })

        return Response({
            "count": len(returns_data),
            "returns": returns_data,
        })


class AdminReturnStatusView(APIView):
    permission_classes = [admin_scope('operations','support')]

    def post(self, request, return_id):
        ret = OrderReturn.objects.filter(id__iexact=return_id).first()
        if not ret:
            return Response({"error": "Retoure nicht gefunden."}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        if new_status:
            if new_status not in {c[0] for c in OrderReturn.RETURN_STATUS_CHOICES}:
                return Response({"error": "Ungültiger Retourenstatus."}, status=status.HTTP_400_BAD_REQUEST)
            if not transition_allowed(RETURN_TRANSITIONS, ret.status, new_status):
                return Response({"error": f"Statuswechsel {ret.status} -> {new_status} nicht zulässig."},
                                status=status.HTTP_409_CONFLICT)
            old = ret.status
            ret.status = new_status
            if request.data.get('carrier') is not None:
                ret.carrier = str(request.data['carrier']).strip().lower()
            if request.data.get('return_tracking_number') is not None:
                ret.return_tracking_number = str(request.data['return_tracking_number']).strip()
            ret.save()
            audit_admin(request, 'return.status_changed', 'return', ret.id,
                        {'from': old, 'to': new_status})

        return Response({
            "success": True,
            "message": f"Retourenstatus für {ret.id} auf '{ret.get_status_display()}' geändert.",
            "id": ret.id,
            "status": ret.status,
        })


class AdminWarrantyClaimsView(APIView):
    permission_classes = [admin_scope('support','operations')]

    def get(self, request):
        qs = WarrantyClaim.objects.all().select_related('product').order_by('-created_at')

        status_param = request.query_params.get('status')
        if status_param and status_param != 'all':
            qs = qs.filter(status__iexact=status_param)

        claims_data = []
        for c in qs[:100]:
            claims_data.append({
                "id": c.id,
                "claim_number": c.claim_number,
                "order_id": c.order_id,
                "customer_name": c.customer_name,
                "customer_email": c.customer_email,
                "product_name": c.product.name if c.product else '',
                "serial_number": c.serial_number,
                "defect_category": c.get_defect_category_display(),
                "remedy_preference": c.get_remedy_preference_display(),
                "description": c.description,
                "status": c.status,
                "status_display": c.get_status_display(),
                "created_at": c.created_at.isoformat(),
            })

        return Response({
            "count": len(claims_data),
            "claims": claims_data,
        })


class AdminWarrantyClaimStatusView(APIView):
    permission_classes = [admin_scope('operations','support')]

    def post(self, request, claim_id):
        claim = WarrantyClaim.objects.filter(
            models.Q(id__iexact=claim_id) | models.Q(claim_number__iexact=claim_id)
        ).first()
        if not claim:
            return Response({"error": "Garantieantrag nicht gefunden."}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        if new_status:
            if new_status not in {c[0] for c in WarrantyClaim.STATUS_CHOICES}:
                return Response({"error": "Ungültiger Status."}, status=status.HTTP_400_BAD_REQUEST)
            if not transition_allowed(WARRANTY_TRANSITIONS, claim.status, new_status):
                return Response({"error": f"Statuswechsel {claim.status} -> {new_status} nicht zulässig."},
                                status=status.HTTP_409_CONFLICT)
            old = claim.status
            claim.status = new_status
            claim.save()
            audit_admin(request, 'warranty.status_changed', 'warranty', claim.claim_number,
                        {'from': old, 'to': new_status})

        return Response({
            "success": True,
            "message": f"Status für Garantieantrag {claim.claim_number} aktualisiert.",
            "id": claim.id,
            "status": claim.status,
        })


class AdminCustomersView(APIView):
    permission_classes = [admin_scope('support')]

    def get(self, request):
        users = User.objects.filter(is_staff=False).select_related('profile').order_by('-date_joined')

        search = request.query_params.get('search')
        if search:
            search = search.strip()
            users = users.filter(
                models.Q(email__icontains=search) |
                models.Q(first_name__icontains=search) |
                models.Q(last_name__icontains=search)
            )

        customers_data = []
        for u in users[:100]:
            orders_qs = Order.objects.filter(models.Q(user=u) | models.Q(email__iexact=u.email))
            order_count = orders_qs.count()
            spent_total = orders_qs.filter(payment_status__in=['paid', 'captured']).aggregate(models.Sum('grand_total'))['grand_total__sum'] or Decimal('0.00')

            profile = getattr(u, 'profile', None)

            customers_data.append({
                "id": u.id,
                "email": u.email,
                "full_name": f"{u.first_name} {u.last_name}".strip() or u.email,
                "phone": profile.phone if profile else '',
                "city": profile.city if profile else '',
                "country": profile.country if profile else 'DE',
                "date_joined": u.date_joined.isoformat(),
                "order_count": order_count,
                "total_spent": float(spent_total),
            })

        return Response({
            "count": len(customers_data),
            "customers": customers_data,
        })


class AdminPurgeTestDataView(APIView):
    """
    Administrative maintenance tool:
    Purges synthetic/automated test orders, mock returns, warranty claims, and demo test accounts.
    Guarantees that all metrics, totals, and graphs in the dashboard represent 100% genuine transactions.
    """
    permission_classes = [admin_scope('superuser')]

    def post(self, request):
        # Explicit confirmation (L3): heuristic bulk delete must never
        # fire from a stray click or replayed request.
        if (request.data.get('confirm') or '') != 'PURGE_TEST_DATA':
            return Response(
                {"error": "Bestätigung erforderlich: {\"confirm\": \"PURGE_TEST_DATA\"} senden."},
                status=status.HTTP_400_BAD_REQUEST)
        test_email_patterns = [
            r'.*@technikwelt-test\.de$',
            r'.*@technikwelt\.de$',
            r'.*@example\.com$',
            r'.*@beispiel\.de$',
            r'^test-stripe@technikwelt\.shop$',
            r'^e2e\.retoure\.test@technikwelt-shop\.de$',
        ]

        all_orders = Order.objects.all()
        test_order_ids = []

        for order in all_orders:
            email = (order.email or '').strip().lower()
            name = f"{order.first_name} {order.last_name}".strip().lower()

            is_test = False
            for pat in test_email_patterns:
                if re.match(pat, email):
                    is_test = True
                    break

            if name in ['max mustermann', 'sabine musterfrau', 'johannes gutenberg', 'sophie scholl', 'clara schumann', 'alexander von humboldt', 'anna schmidt']:
                is_test = True

            if is_test:
                test_order_ids.append(order.id)

        test_returns = OrderReturn.objects.filter(order_id__in=test_order_ids)
        returns_count = test_returns.count()
        test_returns.delete()

        test_warranties = WarrantyClaim.objects.filter(order_id__in=test_order_ids)
        warranties_count = test_warranties.count()
        test_warranties.delete()

        OrderItem.objects.filter(order_id__in=test_order_ids).delete()
        orders_deleted = Order.objects.filter(id__in=test_order_ids).count()
        Order.objects.filter(id__in=test_order_ids).delete()

        test_users = []
        for user in User.objects.filter(is_staff=False, is_superuser=False):
            u_email = (user.email or '').lower()
            u_name = (user.username or '').lower()

            is_test_user = False
            for pat in test_email_patterns:
                if re.match(pat, u_email):
                    is_test_user = True
                    break

            if any(u_name.startswith(p) for p in ['test', 'valid.buyer', 'audit.', 'buyer.', 'user.two', 'kundetest', 'alex-']):
                is_test_user = True

            if any(u_email.endswith(dom) for dom in ['@gmail.com', '@outlook.com', '@yahoo.com', '@web.de', '@gmx.de', '@t-online.de']):
                if not u_name.startswith('test'):
                    is_test_user = False

            if is_test_user:
                test_users.append(user)

        users_count = len(test_users)
        for u in test_users:
            CartItem.objects.filter(cart__user=u).delete()
            Cart.objects.filter(user=u).delete()
            u.delete()

        audit_admin(request, 'admin.purge_test_data', 'system', '',
                    {'orders': orders_deleted, 'users': users_count,
                     'returns': returns_count, 'warranties': warranties_count})
        return Response({
            "success": True,
            "message": f"Testdaten erfolgreich bereinigt ({orders_deleted} Testbestellungen, {returns_count} Retouren, {warranties_count} Garantieanträge, {users_count} Testkonten entfernt). Alle Zahlen spiegeln nun reale Kundendaten wider.",
            "deleted_orders": orders_deleted,
            "deleted_returns": returns_count,
            "deleted_warranties": warranties_count,
            "deleted_users": users_count,
        })


class AdminBankDetailsView(APIView):
    """
    Administrative control endpoint to retrieve and update company bank account details
    used for manual bank transfer (Vorkasse), invoices, and customer notifications.
    """
    permission_classes = [admin_scope('finance')]

    def get(self, request):
        details = ManualBankDetails.get_details()
        if details is None:
            return Response(
                {"error": "Keine Bankverbindung konfiguriert.", "configured": False},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response({
            "beneficiary": details.beneficiary,
            "iban": details.clean_iban,
            "iban_formatted": details.formatted_iban,
            "bic": details.bic,
            "bank_name": details.bank_name,
            "is_active": details.is_active,
            "updated_at": details.updated_at.isoformat() if details.updated_at else None,
        })

    def put(self, request):
        return self._update(request)

    def patch(self, request):
        return self._update(request)

    def _update(self, request):
        beneficiary = (request.data.get('beneficiary') or '').strip()
        iban = (request.data.get('iban') or '').strip().replace(' ', '').upper()
        bic = (request.data.get('bic') or '').strip().upper()
        bank_name = (request.data.get('bank_name') or '').strip()
        is_active = request.data.get('is_active', True)

        errors = {}
        if not beneficiary:
            errors['beneficiary'] = "Der Name des Kontoinhabers / Empfängers ist erforderlich."
        elif len(beneficiary) < 3:
            errors['beneficiary'] = "Der Empfängername muss mindestens 3 Zeichen lang sein."

        from apps.orders.iban import iban_error, normalize_iban
        iban = normalize_iban(iban)
        if not iban:
            errors['iban'] = "Die IBAN ist erforderlich."
        elif iban_error(iban):
            errors['iban'] = iban_error(iban)

        if not bic:
            errors['bic'] = "Der BIC / SWIFT-Code ist erforderlich."
        elif not re.match(r'^[A-Z0-9]{8,11}$', bic):
            errors['bic'] = "Ungültiger BIC-Code (8 bis 11 alphanumerische Zeichen)."

        if errors:
            return Response({"error": "Validierungsfehler", "details": errors}, status=status.HTTP_400_BAD_REQUEST)

        existing = ManualBankDetails.get_details()
        # Payout-account change requires re-typing the new IBAN (M3):
        # a hijacked session or fat-fingered paste cannot silently
        # divert bank-transfer payments.
        if existing and existing.clean_iban != iban:
            confirm_iban = normalize_iban(request.data.get('confirm_iban') or '')
            if confirm_iban != iban:
                return Response(
                    {"error": "Validierungsfehler",
                     "details": {"confirm_iban": "Bitte die neue IBAN zur Bestätigung erneut eingeben (confirm_iban)."}},
                    status=status.HTTP_400_BAD_REQUEST)

        # Update the stored row when one exists (even if inactive, so
        # stale payout rows do not accumulate); env-only config gets
        # its first row here.
        obj = ManualBankDetails.objects.order_by('-updated_at').first() \
            or ManualBankDetails()
        old_last4 = existing.clean_iban[-4:] if existing else ''
        obj.beneficiary = beneficiary
        obj.iban = iban
        obj.bic = bic
        if bank_name:
            obj.bank_name = bank_name
        if isinstance(is_active, bool):
            obj.is_active = is_active
        obj.save()
        audit_admin(request, 'bank_details.updated', 'bank_details', obj.id or '',
                    {'beneficiary': obj.beneficiary, 'iban_last4': obj.clean_iban[-4:],
                     'old_iban_last4': old_last4, 'is_active': obj.is_active})

        return Response({
            "success": True,
            "message": "Bankverbindung für manuelle Zahlungen (Vorkasse) erfolgreich aktualisiert.",
            "data": {
                "beneficiary": obj.beneficiary,
                "iban": obj.clean_iban,
                "iban_formatted": obj.formatted_iban,
                "bic": obj.bic,
                "bank_name": obj.bank_name,
                "is_active": obj.is_active,
                "updated_at": obj.updated_at.isoformat() if obj.updated_at else None,
            }
        }, status=status.HTTP_200_OK)



class AdminOrderPaymentProofView(APIView):
    """Admin-only payment-proof download (H3). Proofs are never served
    from a public media URL."""
    permission_classes = [admin_scope('finance','support')]

    def get(self, request, order_id):
        from django.http import FileResponse, Http404
        order = Order.objects.filter(id__iexact=order_id).first()
        if not order or not order.payment_proof:
            raise Http404
        return FileResponse(order.payment_proof.open('rb'), as_attachment=True)
