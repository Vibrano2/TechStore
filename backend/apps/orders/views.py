import hashlib
import hmac
import json
import secrets
import time
from decimal import Decimal

import requests
from django.conf import settings
from django.db import transaction, models
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from apps.catalogue.models import Product, ProductVariant
from .models import Cart, CartItem, Order, OrderItem, OrderReturn, ManualBankDetails
from .serializers import (
    CartSerializer,
    AddToCartSerializer,
    OrderSerializer,
    CreateOrderSerializer,
    OrderReturnSerializer,
    CreateOrderReturnSerializer,
)
from .guest_access import make_guest_token, request_can_access_order
from .stock import InsufficientStock, reserve_stock, restore_stock
from .commerce import (CouponError, carrier_tracking_url, redeem_coupon,
                       shipping_config, shipping_total as calc_shipping,
                       validate_coupon)
from .invoice import generate_invoice_pdf
from .return_label import generate_return_label_pdf
from .email import send_order_confirmation_email, send_return_label_email

MAX_QTY_PER_LINE = 99
PROOF_MAX_BYTES = 10 * 1024 * 1024
PROOF_CONTENT_TYPES = {
    'application/pdf': (b'%PDF-',),
    'image/jpeg': (b'\xff\xd8\xff',),
    'image/png': (b'\x89PNG\r\n\x1a\n',),
}
PROOF_EXTENSIONS = {'.pdf', '.jpg', '.jpeg', '.png'}


def _err(message, code=status.HTTP_400_BAD_REQUEST):
    return Response({"error": message}, status=code)


def _request_session_key(request):
    """Stable guest identity for cart ownership (M12). Creates the
    session on first use so the cookie binds later requests."""
    if not request.session.session_key:
        request.session['cart_owner'] = True
        request.session.save()
    return request.session.session_key or ''


def _owned_cart(request, cart_id=None, create=False):
    """Cart bound to the authenticated user or guest session (M12).

    A cart UUID alone is no longer a credential: carts owned by
    someone else read as not-found. Legacy unowned carts are claimed
    by their first accessor, then bound. Returns Cart or None."""
    user = request.user if request.user and request.user.is_authenticated else None
    session_key = _request_session_key(request)
    if cart_id:
        try:
            cart = Cart.objects.filter(id=cart_id).first()
        except (ValueError, TypeError):
            return None
        if not cart:
            return None
        if cart.user_id:
            return cart if user and cart.user_id == user.id else None
        if cart.session_key:
            if user:
                # Logged-in owner of the guest session claims the cart.
                if cart.session_key == session_key:
                    cart.user = user
                    cart.save(update_fields=['user', 'updated_at'])
                    return cart
                return None
            return cart if cart.session_key == session_key else None
        # Legacy unowned cart: claim and bind.
        if user:
            cart.user = user
        cart.session_key = session_key
        cart.save(update_fields=['user', 'session_key', 'updated_at'])
        return cart
    if user:
        cart = Cart.objects.filter(user=user).order_by('-updated_at').first()
    else:
        cart = Cart.objects.filter(
            session_key=session_key, user__isnull=True).order_by('-updated_at').first()
    if not cart and create:
        cart = Cart.objects.create(user=user, session_key=session_key)
    return cart


def _resolve_items(request, cart_id, raw_items):
    """Resolve checkout lines to DB products/variants at DB prices (C3).

    Client-supplied price/name are ignored entirely. Unknown or inactive
    products, variant/product mismatches, and out-of-range quantities
    are rejected. A cart_id must belong to the requester (M12).
    Returns (items, error_response)."""
    items = []
    if cart_id:
        cart = _owned_cart(request, cart_id)
        if not cart or cart.items.count() == 0:
            return None, _err("Der Warenkorb ist leer oder nicht vorhanden.")
        raw = [
            {
                'product_id': ci.product_id,
                'variant_id': ci.variant_id,
                'quantity': ci.quantity,
            }
            for ci in cart.items.all()
        ]
    elif raw_items:
        raw = raw_items
    else:
        return None, _err("Keine gültigen Positionen für die Bestellung.")

    for entry in raw:
        if not isinstance(entry, dict):
            return None, _err("Ungültige Bestellposition.")
        product_id = entry.get('product_id') or entry.get('id')
        if not product_id:
            return None, _err("Produkt-ID fehlt in einer Bestellposition.")
        product = (
            Product.objects.filter(id=product_id).first()
            or Product.objects.filter(slug=product_id).first()
        )
        if not product or product.status != 'active':
            return None, _err(f"Produkt '{product_id}' nicht gefunden oder nicht verfügbar.")
        variant = None
        variant_id = entry.get('variant_id')
        if variant_id:
            variant = ProductVariant.objects.filter(id=variant_id, product=product).first()
            if not variant:
                return None, _err("Die gewählte Variante gehört nicht zu diesem Produkt.")
        qty = entry.get('quantity', 1)
        if isinstance(qty, bool) or not isinstance(qty, int):
            try:
                qty = int(str(qty), 10)
            except (TypeError, ValueError):
                return None, _err("Ungültige Anzahl in einer Bestellposition.")
        if qty < 1 or qty > MAX_QTY_PER_LINE:
            return None, _err("Ungültige Anzahl in einer Bestellposition.")
        unit_price = variant.price if (variant and variant.price is not None) else product.price
        if unit_price is None or unit_price < 0:
            return None, _err("Für ein Produkt ist kein gültiger Preis hinterlegt.")
        name = product.name + (f" – {variant.name}" if variant else "")
        items.append({
            'product': product,
            'variant': variant,
            'product_name': name,
            'quantity': qty,
            'unit_price': Decimal(str(unit_price)),
        })
    if not items:
        return None, _err("Keine gültigen Positionen für die Bestellung.")
    return items, None


def _totals(items, shipping_method, discount=Decimal('0.00')):
    subtotal = sum(i['unit_price'] * i['quantity'] for i in items)
    shipping_total = calc_shipping(subtotal - discount, shipping_method)
    grand_total = subtotal - discount + shipping_total
    tax_total = (grand_total - (grand_total / Decimal('1.19'))).quantize(Decimal('0.01'))
    return subtotal, shipping_total, tax_total, grand_total


def _create_order(request, data, items, payment_method):
    """Create a pending_payment order with stock reserved (C4/H10).
    Never marks anything paid and never invents a tracking number."""
    raw_subtotal = sum(i['unit_price'] * i['quantity'] for i in items)
    user_for_coupon = request.user if request.user and request.user.is_authenticated else None
    coupon, discount = validate_coupon(
        data.get('coupon_code'), raw_subtotal, email=data.get('email', ''),
        user=user_for_coupon)  # redeem_coupon locks+rechecks if data.get('coupon_code') else (None, Decimal('0.00'))
    subtotal, shipping_total, tax_total, grand_total = _totals(
        items, data.get('shipping_method', 'standard'), discount
    )
    order_id = f"TS-{timezone.now().strftime('%Y%m%d')}-{secrets.token_hex(6).upper()}"
    user = request.user if request.user and request.user.is_authenticated else None
    idempotency_key = (
        request.headers.get('Idempotency-Key')
        or data.get('idempotency_key')
        or None
    )
    with transaction.atomic():
        if idempotency_key:
            existing = Order.objects.filter(idempotency_key=idempotency_key).first()
            if existing:
                return existing, True
        reserve_stock(items)  # raises InsufficientStock
        # Bank snapshot at order time (M3) for invoice/email rendering.
        bank = ManualBankDetails.get_details()
        bank_snapshot = bank.snapshot_dict() if bank else {}
        order = Order.objects.create(
            id=order_id,
            user=user,
            email=data['email'],
            first_name=data['first_name'],
            last_name=data['last_name'],
            street=data['street'],
            postal_code=data['postal_code'],
            city=data['city'],
            country=data.get('country', 'Deutschland'),
            phone=data.get('phone', ''),
            payment_method=payment_method,
            payment_status='pending',
            status='pending_payment',
            subtotal=subtotal,
            discount_total=discount,
            coupon_code=coupon.code if coupon else '',
            shipping_total=shipping_total,
            tax_total=tax_total,
            grand_total=grand_total,
            currency='EUR',
            tracking_number='',
            idempotency_key=idempotency_key,
            stock_reserved=True,
            bank_beneficiary=bank_snapshot.get('beneficiary', ''),
            bank_iban=bank_snapshot.get('iban', ''),
            bank_bic=bank_snapshot.get('bic', ''),
            bank_name=bank_snapshot.get('bank_name', ''),
        )
        for oi in items:
            item_total = oi['unit_price'] * oi['quantity']
            OrderItem.objects.create(
                order=order,
                product=oi['product'],
                variant=oi['variant'],
                product_name=oi['product_name'],
                quantity=oi['quantity'],
                unit_price=oi['unit_price'],
                tax_amount=(item_total - (item_total / Decimal('1.19'))).quantize(Decimal('0.01')),
            )
        if coupon:
            redeem_coupon(coupon, order, discount)
        cart_id = data.get('cart_id')
        if cart_id:
            owned = _owned_cart(request, cart_id)
            if owned:
                CartItem.objects.filter(cart=owned).delete()
    return order, False


def _order_payload(order, request=None):
    fresh = (
        Order.objects.filter(id=order.id)
        .prefetch_related('items__product__images', 'items__product__brand')
        .first()
    )
    payload = OrderSerializer(fresh).data
    payload['guest_token'] = make_guest_token(fresh)
    return payload


def _mark_paid(order, stripe_session_id=None, payment_intent_id=None):
    """Idempotently mark paid; returns True only on the transition."""
    with transaction.atomic():
        locked = Order.objects.select_for_update().get(pk=order.pk)
        if locked.payment_status == 'paid':
            if stripe_session_id and locked.stripe_session_id not in (None, stripe_session_id):
                raise ValueError('session_mismatch')
            return False
        if locked.status in ('cancelled',) or locked.payment_status == 'refunded':
            raise ValueError('order_not_payable')
        locked.payment_status = 'paid'
        locked.status = 'confirmed'
        locked.payment_method = 'stripe' if stripe_session_id else locked.payment_method
        if stripe_session_id:
            locked.stripe_session_id = stripe_session_id
        if payment_intent_id:
            locked.stripe_payment_intent_id = payment_intent_id
        locked.save()
        order.payment_status = locked.payment_status
        order.status = locked.status
    return True


def _stripe_session_matches(session_data, order):
    """Bind a Stripe session to this exact order and amount (H1)."""
    metadata = session_data.get('metadata') or {}
    bound_id = metadata.get('order_id') or session_data.get('client_reference_id')
    if not bound_id or str(bound_id).lower() != order.id.lower():
        return False
    if session_data.get('payment_status') != 'paid':
        return False
    if (session_data.get('currency') or '').lower() != 'eur':
        return False
    expected_cents = int((order.grand_total * 100).to_integral_value())
    return session_data.get('amount_total') == expected_cents


class CartViewSet(viewsets.GenericViewSet):
    """Carts are bound to the user/guest session (M12); a cart UUID
    held by someone else reads as not-found."""
    queryset = Cart.objects.all().prefetch_related('items__product', 'items__variant')
    serializer_class = CartSerializer

    @action(detail=False, methods=['get'])
    def current(self, request):
        cart_id = request.query_params.get('cart_id')
        if cart_id:
            cart = _owned_cart(request, cart_id)
            if not cart:
                return _err("Warenkorb nicht gefunden.", status.HTTP_404_NOT_FOUND)
        else:
            cart = _owned_cart(request, create=True)
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def add_item(self, request):
        cart_id = request.data.get('cart_id')
        if cart_id:
            cart = _owned_cart(request, cart_id)
            if not cart:
                return _err("Warenkorb nicht gefunden.", status.HTTP_404_NOT_FOUND)
        else:
            cart = _owned_cart(request, create=True)
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = Product.objects.get(id=serializer.validated_data['product_id'])
        variant_id = serializer.validated_data.get('variant_id')
        variant = None
        if variant_id:
            variant = ProductVariant.objects.filter(id=variant_id, product=product).first()
            if not variant:
                return _err("Die gewählte Variante gehört nicht zu diesem Produkt.")
        quantity = min(serializer.validated_data.get('quantity', 1), MAX_QTY_PER_LINE)
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart, product=product, variant=variant,
            defaults={'quantity': quantity},
        )
        if not created:
            cart_item.quantity = min(cart_item.quantity + quantity, MAX_QTY_PER_LINE)
            cart_item.save()
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'])
    def update_item(self, request):
        cart_id = request.data.get('cart_id')
        item_id = request.data.get('item_id')
        quantity = request.data.get('quantity')
        if not item_id or quantity is None:
            return _err("item_id und quantity sind erforderlich.")
        cart = _owned_cart(request, cart_id) if cart_id else _owned_cart(request)
        if not cart:
            return _err("Warenkorb nicht gefunden.", status.HTTP_404_NOT_FOUND)
        item = CartItem.objects.filter(cart=cart, id=item_id).first()
        if not item:
            return _err("Position nicht gefunden.", status.HTTP_404_NOT_FOUND)
        try:
            qty = int(quantity)
        except (TypeError, ValueError):
            return _err("Ungültige Anzahl.")
        if qty <= 0:
            item.delete()
        elif qty > MAX_QTY_PER_LINE:
            return _err("Ungültige Anzahl.")
        else:
            item.quantity = qty
            item.save()
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        cart_id = request.data.get('cart_id')
        item_id = request.data.get('item_id')
        cart = _owned_cart(request, cart_id) if cart_id else _owned_cart(request)
        if not cart:
            return _err("Warenkorb nicht gefunden.", status.HTTP_404_NOT_FOUND)
        CartItem.objects.filter(cart=cart, id=item_id).delete()
        return Response(CartSerializer(cart).data)


class OrderViewSet(viewsets.GenericViewSet):
    queryset = Order.objects.all().prefetch_related('items__product__images', 'items__product__brand')
    serializer_class = OrderSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'checkout'

    def list(self, request):
        """Authenticated users only; email alone never lists PII (H2)."""
        if not (request.user and request.user.is_authenticated):
            return _err("Authentifizierung erforderlich.", status.HTTP_401_UNAUTHORIZED)
        orders = Order.objects.filter(
            models.Q(user=request.user) | models.Q(email__iexact=request.user.email)
        ).prefetch_related('items__product__images', 'items__product__brand').order_by('-created_at')
        return Response(self.get_serializer(orders, many=True).data)

    def retrieve(self, request, pk=None):
        order = Order.objects.filter(id__iexact=pk).prefetch_related(
            'items__product__images', 'items__product__brand').first()
        if not order:
            return _err("Bestellung nicht gefunden.", status.HTTP_404_NOT_FOUND)
        if not request_can_access_order(request, order):
            return _err("Zugriff verweigert.", status.HTTP_403_FORBIDDEN)
        return Response(self.get_serializer(order).data)

    @action(detail=False, methods=['post'])
    def checkout(self, request):
        """Bank-transfer checkout only. Card payment goes through
        create-stripe-session; nothing here can mark an order paid (C4)."""
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if data.get('payment_method', 'bank_transfer') != 'bank_transfer':
            return _err(
                "Diese Zahlungsart wird über den Zahlungsdienstleister abgewickelt "
                "und kann hier nicht abgeschlossen werden."
            )
        if ManualBankDetails.get_details() is None:
            return _err(
                "Banküberweisung ist derzeit nicht verfügbar.",
                status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        items, error = _resolve_items(request, data.get('cart_id'), data.get('items'))
        if error:
            return error
        try:
            order, replayed = _create_order(request, data, items, 'bank_transfer')
        except CouponError as exc:
            return _err(str(exc))
        except InsufficientStock as exc:
            return _err(str(exc), status.HTTP_409_CONFLICT)
        if not replayed:
            try:
                send_order_confirmation_email(order)
            except Exception:
                pass
        return Response(
            _order_payload(order),
            status=status.HTTP_200_OK if replayed else status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=['post'], url_path='create-stripe-session')
    def create_stripe_session(self, request):
        stripe_secret = (getattr(settings, 'STRIPE_SECRET_KEY', '') or '').strip()
        if not stripe_secret:
            return Response({
                "success": False,
                "error": "Kartenzahlung ist derzeit nicht verfügbar.",
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        items, error = _resolve_items(request, data.get('cart_id'), data.get('items'))
        if error:
            return error
        try:
            order, replayed = _create_order(request, data, items, 'stripe')
        except CouponError as exc:
            return _err(str(exc))
        except InsufficientStock as exc:
            return _err(str(exc), status.HTTP_409_CONFLICT)
        if replayed:
            return Response({
                "success": False,
                "error": "Diese Bestellung wurde bereits angelegt.",
                "order_id": order.id,
                "guest_token": make_guest_token(order),
            }, status=status.HTTP_409_CONFLICT)

        frontend_url = (getattr(settings, 'FRONTEND_URL', '') or '').rstrip('/')
        allowed_origins = set(getattr(settings, 'CORS_ALLOWED_ORIGINS', []) or [])
        origin = (request.headers.get('Origin') or '').rstrip('/')
        if origin not in allowed_origins:
            origin = frontend_url
        success_url = f"{origin}/checkout?payment_status=success&session_id={{CHECKOUT_SESSION_ID}}&order_id={order.id}"
        cancel_url = f"{origin}/checkout?payment_status=cancelled&order_id={order.id}"

        stripe_data = {
            'mode': 'payment',
            **{f'payment_method_types[{i}]': m for i, m in enumerate(
                getattr(settings, 'STRIPE_PAYMENT_METHODS', ['card']) or ['card'])},
            'customer_email': order.email,
            'client_reference_id': order.id,
            'metadata[order_id]': order.id,
            'success_url': success_url,
            'cancel_url': cancel_url,
            'locale': 'de',
        }
        for idx, oi in enumerate(items):
            unit_cents = int((oi['unit_price'] * 100).to_integral_value())
            stripe_data[f'line_items[{idx}][price_data][currency]'] = 'eur'
            stripe_data[f'line_items[{idx}][price_data][product_data][name]'] = oi['product_name']
            stripe_data[f'line_items[{idx}][price_data][unit_amount]'] = str(unit_cents)
            stripe_data[f'line_items[{idx}][quantity]'] = str(oi['quantity'])
        if order.shipping_total > 0:
            ship_idx = len(items)
            ship_label = 'Expressversand' if data.get('shipping_method') == 'express' else 'Standardversand'
            stripe_data[f'line_items[{ship_idx}][price_data][currency]'] = 'eur'
            stripe_data[f'line_items[{ship_idx}][price_data][product_data][name]'] = ship_label
            stripe_data[f'line_items[{ship_idx}][price_data][unit_amount]'] = str(
                int((order.shipping_total * 100).to_integral_value()))
            stripe_data[f'line_items[{ship_idx}][quantity]'] = '1'

        if order.discount_total > 0:
            # Real Stripe coupon for the server-validated discount.
            try:
                cres = requests.post(
                    'https://api.stripe.com/v1/coupons',
                    headers={'Authorization': f'Bearer {stripe_secret}'},
                    data={'amount_off': str(int((order.discount_total * 100).to_integral_value())),
                          'currency': 'eur', 'duration': 'once',
                          'name': order.coupon_code or 'Rabatt'},
                    timeout=15)
                coupon_id = (cres.json() or {}).get('id') if cres.status_code == 200 else None
            except Exception:
                coupon_id = None
            if not coupon_id:
                order.status = 'cancelled'; order.payment_status = 'failed'
                order.save(update_fields=['status', 'payment_status'])
                restore_stock(order)
                return Response({"success": False,
                                 "error": "Der Gutschein konnte nicht angewendet werden."},
                                status=status.HTTP_502_BAD_GATEWAY)
            stripe_data['discounts[0][coupon]'] = coupon_id
        try:
            stripe_res = requests.post(
                'https://api.stripe.com/v1/checkout/sessions',
                headers={'Authorization': f'Bearer {stripe_secret}'},
                data=stripe_data,
                timeout=15,
            )
            stripe_json = stripe_res.json()
        except Exception:
            stripe_json = {}
            stripe_res = None
        if stripe_res is None or stripe_res.status_code != 200 or 'error' in stripe_json:
            # Honest failure: cancel the unpaid order and release stock.
            order.status = 'cancelled'
            order.payment_status = 'failed'
            order.save(update_fields=['status', 'payment_status'])
            restore_stock(order)
            return Response({
                "success": False,
                "error": "Die Zahlungssitzung konnte nicht erstellt werden. Bitte erneut versuchen.",
            }, status=status.HTTP_502_BAD_GATEWAY)

        order.stripe_session_id = stripe_json.get('id')
        order.save(update_fields=['stripe_session_id'])
        return Response({
            "success": True,
            "checkout_url": stripe_json.get('url'),
            "session_id": stripe_json.get('id'),
            "order_id": order.id,
            "guest_token": make_guest_token(order),
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='verify-stripe-session')
    def verify_stripe_session(self, request):
        session_id = request.data.get('session_id') or request.query_params.get('session_id')
        order_id = request.data.get('order_id') or request.query_params.get('order_id')
        if not session_id or not order_id:
            return Response({"success": False, "error": "session_id und order_id sind erforderlich."},
                            status=status.HTTP_400_BAD_REQUEST)
        order = Order.objects.filter(id__iexact=order_id).first()
        if not order:
            return Response({"success": False, "error": "Bestellung nicht gefunden."},
                            status=status.HTTP_404_NOT_FOUND)
        stripe_secret = (getattr(settings, 'STRIPE_SECRET_KEY', '') or '').strip()
        if not stripe_secret:
            return Response({"success": False, "error": "Kartenzahlung ist derzeit nicht verfügbar."},
                            status=status.HTTP_503_SERVICE_UNAVAILABLE)
        try:
            stripe_res = requests.get(
                f'https://api.stripe.com/v1/checkout/sessions/{session_id}',
                headers={'Authorization': f'Bearer {stripe_secret}'},
                timeout=15,
            )
            session_data = stripe_res.json()
        except Exception:
            return Response({"success": False, "error": "Zahlungsprüfung derzeit nicht möglich."},
                            status=status.HTTP_502_BAD_GATEWAY)
        if stripe_res.status_code != 200 or 'error' in session_data:
            return Response({"success": False, "error": "Sitzung ungültig."},
                            status=status.HTTP_400_BAD_REQUEST)
        if not _stripe_session_matches(session_data, order):
            return Response({
                "success": False,
                "error": "Die Zahlung konnte dieser Bestellung nicht zugeordnet werden.",
            }, status=status.HTTP_400_BAD_REQUEST)
        try:
            transitioned = _mark_paid(order, stripe_session_id=session_id, payment_intent_id=session_data.get('payment_intent'))
        except ValueError:
            return Response({"success": False, "error": "Bestellung kann nicht als bezahlt markiert werden."},
                            status=status.HTTP_409_CONFLICT)
        if transitioned:
            try:
                send_order_confirmation_email(order)
            except Exception:
                pass
        return Response({
            "success": True,
            "order": _order_payload(order),
            "payment_status": "paid",
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='stripe-webhook',
            permission_classes=[], authentication_classes=[])
    def stripe_webhook(self, request):
        """Signed Stripe webhook: source of truth for card payment (H1)."""
        webhook_secret = (getattr(settings, 'STRIPE_WEBHOOK_SECRET', '') or '').strip()
        if not webhook_secret:
            return _err("Webhook nicht konfiguriert.", status.HTTP_503_SERVICE_UNAVAILABLE)
        payload = request.body or b''
        signature_header = request.headers.get('Stripe-Signature', '')
        parts = dict(
            piece.split('=', 1) for piece in signature_header.split(',')
            if '=' in piece
        )
        timestamp = parts.get('t', '')
        provided = parts.get('v1', '')
        try:
            ts = int(timestamp)
        except ValueError:
            return _err("Ungültige Signatur.", status.HTTP_400_BAD_REQUEST)
        if abs(time.time() - ts) > 300:
            return _err("Signatur abgelaufen.", status.HTTP_400_BAD_REQUEST)
        signed = f"{timestamp}.".encode() + payload
        expected = hmac.new(webhook_secret.encode(), signed, hashlib.sha256).hexdigest()
        if not provided or not hmac.compare_digest(expected, provided):
            return _err("Ungültige Signatur.", status.HTTP_400_BAD_REQUEST)
        try:
            event = json.loads(payload.decode('utf-8'))
        except (ValueError, UnicodeDecodeError):
            return _err("Ungültiges Ereignis.", status.HTTP_400_BAD_REQUEST)
        if event.get('type') == 'checkout.session.completed':
            session_data = (event.get('data') or {}).get('object') or {}
            metadata = session_data.get('metadata') or {}
            order_id = metadata.get('order_id') or session_data.get('client_reference_id')
            order = Order.objects.filter(id__iexact=order_id).first() if order_id else None
            if order and _stripe_session_matches(session_data, order):
                try:
                    transitioned = _mark_paid(order, stripe_session_id=session_data.get('id'), payment_intent_id=session_data.get('payment_intent'))
                except ValueError:
                    transitioned = False
                if transitioned:
                    try:
                        send_order_confirmation_email(order)
                    except Exception:
                        pass
        return Response({"received": True}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['get'])
    def invoice(self, request, pk=None):
        order = Order.objects.filter(id__iexact=pk).prefetch_related(
            'items__product__images', 'items__product__brand').first()
        if not order:
            return _err("Bestellung nicht gefunden.", status.HTTP_404_NOT_FOUND)
        if not request_can_access_order(request, order):
            return _err("Zugriff verweigert.", status.HTTP_403_FORBIDDEN)
        pdf_bytes = generate_invoice_pdf(order)
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'inline; filename="Rechnung_{order.id.replace("TS-", "RE-")}.pdf"'
        response['Content-Length'] = len(pdf_bytes)
        return response

    @action(detail=True, methods=['post'])
    def resend_confirmation(self, request, pk=None):
        order = Order.objects.filter(id__iexact=pk).first()
        if not order:
            return _err("Bestellung nicht gefunden.", status.HTTP_404_NOT_FOUND)
        if not request_can_access_order(request, order):
            return _err("Zugriff verweigert.", status.HTTP_403_FORBIDDEN)
        result = send_order_confirmation_email(order)
        return Response(result, status=status.HTTP_200_OK if result.get('success')
                        else status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=True, methods=['post'], url_path='upload-proof')
    def upload_proof(self, request, pk=None):
        """Payment proof: owner/guest-token only, validated file (H3)."""
        order = Order.objects.filter(id__iexact=pk).first()
        if not order:
            return _err("Bestellung nicht gefunden.", status.HTTP_404_NOT_FOUND)
        if not request_can_access_order(request, order):
            return _err("Zugriff verweigert.", status.HTTP_403_FORBIDDEN)
        if order.payment_method != 'bank_transfer' or order.payment_status not in ('pending', 'failed'):
            return _err("Für diese Bestellung kann kein Zahlungsnachweis hochgeladen werden.",
                        status.HTTP_409_CONFLICT)
        file_obj = request.FILES.get('file') or request.FILES.get('proof')
        if not file_obj:
            return _err("Bitte eine Datei (PDF, JPG oder PNG) hochladen.")
        if file_obj.size > PROOF_MAX_BYTES:
            return _err("Die Datei ist zu groß (max. 10 MB).")
        name = (file_obj.name or '').lower()
        ext = '.' + name.rsplit('.', 1)[-1] if '.' in name else ''
        content_type = (file_obj.content_type or '').lower()
        if ext not in PROOF_EXTENSIONS or content_type not in PROOF_CONTENT_TYPES:
            return _err("Nur PDF-, JPG- oder PNG-Dateien sind zulässig.")
        head = file_obj.read(16)
        file_obj.seek(0)
        if not any(head.startswith(magic) for magic in PROOF_CONTENT_TYPES[content_type]):
            return _err("Die Datei entspricht nicht dem angegebenen Format.")
        # Server-generated filename; never trust the client name.
        safe_name = f"proof-{order.id}-{secrets.token_hex(6)}{ext}"
        file_obj.name = safe_name
        if order.payment_proof:
            order.payment_proof.delete(save=False)
        order.payment_proof = file_obj
        order.payment_proof_note = (request.data.get('note') or '')[:255]
        order.payment_status = 'proof_submitted'
        order.payment_proof_uploaded_at = timezone.now()
        order.save()
        return Response({
            "success": True,
            "message": "Zahlungsnachweis erfolgreich übermittelt. Wir prüfen Ihren Beleg.",
            "payment_status": order.payment_status,
            "uploaded_at": order.payment_proof_uploaded_at.isoformat(),
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='store-config')
    def store_config(self, request):
        cfg = shipping_config()
        return Response({
            'free_shipping_threshold': str(cfg['free_shipping_threshold']),
            'standard_shipping': str(cfg['standard_shipping']),
            'express_shipping': str(cfg['express_shipping']),
            'currency': cfg['currency'],
            'stripe_payment_methods': list(getattr(settings, 'STRIPE_PAYMENT_METHODS', ['card'])),
            'bank_transfer_available': ManualBankDetails.get_details() is not None,
        })

    @action(detail=False, methods=['post'], url_path='validate-coupon')
    def validate_coupon_action(self, request):
        items, error = _resolve_items(request, request.data.get('cart_id'), request.data.get('items'))
        if error:
            return error
        subtotal = sum(i['unit_price'] * i['quantity'] for i in items)
        user = request.user if request.user and request.user.is_authenticated else None
        try:
            coupon, discount = validate_coupon(
                request.data.get('coupon_code'), subtotal,
                email=request.data.get('email', ''), user=user)
        except CouponError as exc:
            return _err(str(exc))
        if not coupon:
            return _err('Bitte einen Gutscheincode eingeben.')
        _, ship, _, grand = _totals(items, request.data.get('shipping_method', 'standard'), discount)
        return Response({'valid': True, 'code': coupon.code,
                         'discount_total': str(discount), 'subtotal': str(subtotal),
                         'shipping_total': str(ship), 'grand_total': str(grand)})

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Customer cancellation (8): state-validated, stock restored,
        paid Stripe orders refunded via the bound refund path."""
        order = Order.objects.filter(id__iexact=pk).first()
        if not order or not request_can_access_order(request, order):
            return _err("Keine passende Bestellung gefunden.", status.HTTP_404_NOT_FOUND)
        if order.status in ('shipped', 'delivered', 'cancelled'):
            return _err("Diese Bestellung kann nicht mehr storniert werden.",
                        status.HTTP_409_CONFLICT)
        refund_note = None
        if order.payment_status in ('paid', 'partially_refunded'):
            remaining = order.grand_total - order.refunded_total
            if remaining > 0:
                from apps.authentication.admin_features import execute_refund
                # execute_refund needs an actor; customer-initiated refund
                # is recorded with the customer as actor when logged in.
                record, error = execute_refund(
                    request, order, remaining, 'Kundenstornierung',
                    f'cancel-{order.id}')
                if error:
                    return error
                refund_note = record.status
        with transaction.atomic():
            locked = Order.objects.select_for_update().get(pk=order.pk)
            locked.status = 'cancelled'
            locked.cancelled_at = timezone.now()
            locked.cancellation_reason = str(request.data.get('reason') or '')[:255]
            if locked.payment_status == 'pending':
                locked.payment_status = 'failed'
            locked.save()
            order.status = 'cancelled'
            order.payment_status = locked.payment_status
        restore_stock(order)
        return Response({'success': True, 'order_id': order.id,
                         'status': 'cancelled', 'payment_status': order.payment_status,
                         'refund_status': refund_note})

    @action(detail=False, methods=['get'])
    def track(self, request):
        """Minimal tracking payload; requires owner auth or guest token (H2)."""
        order_id = request.query_params.get('order_id')
        if not order_id:
            return _err("order_id ist erforderlich.")
        order = Order.objects.filter(id__iexact=order_id).first()
        if not order or not request_can_access_order(request, order):
            return _err("Keine passende Bestellung unter diesen Angaben gefunden.",
                        status.HTTP_404_NOT_FOUND)
        return Response({
            "id": order.id,
            "status": order.status,
            "payment_status": order.payment_status,
            "tracking_number": order.tracking_number or None,
            "carrier": order.carrier or None,
            "tracking_url": carrier_tracking_url(order.carrier, order.tracking_number),
            "can_cancel": order.status in ('pending', 'pending_payment', 'confirmed', 'processing'),
            "created_at": order.created_at.isoformat(),
            "items": [
                {"product_name": i.product_name, "quantity": i.quantity}
                for i in order.items.all()
            ],
        })


class OrderReturnViewSet(viewsets.GenericViewSet):
    """Create/list/retrieve/track/label only. No inherited mutations (C5)."""
    queryset = OrderReturn.objects.all().select_related('order')
    serializer_class = OrderReturnSerializer

    def _can_access(self, request, ret):
        user = request.user
        if user and user.is_authenticated and (
            user.is_staff or user.is_superuser
            or ret.customer_email.lower() == (user.email or '').lower()
            or (ret.order.user_id and ret.order.user_id == user.id)
        ):
            return True
        return request_can_access_order(request, ret.order)

    def list(self, request):
        if not (request.user and request.user.is_authenticated):
            return _err("Authentifizierung erforderlich.", status.HTTP_401_UNAUTHORIZED)
        returns = OrderReturn.objects.filter(
            models.Q(order__user=request.user)
            | models.Q(customer_email__iexact=request.user.email)
        ).select_related('order').order_by('-created_at')
        return Response(self.get_serializer(returns, many=True).data)

    def retrieve(self, request, pk=None):
        ret = OrderReturn.objects.filter(id__iexact=pk).select_related('order').first()
        if not ret:
            return _err("Rücksendung nicht gefunden.", status.HTTP_404_NOT_FOUND)
        if not self._can_access(request, ret):
            return _err("Zugriff verweigert.", status.HTTP_403_FORBIDDEN)
        return Response(self.get_serializer(ret).data)

    def create(self, request):
        serializer = CreateOrderReturnSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        order = Order.objects.filter(id__iexact=data['order_id']).prefetch_related('items').first()
        if not order:
            return _err("Bestellung nicht gefunden.", status.HTTP_404_NOT_FOUND)
        # Ownership: authenticated owner or signed guest token. Email
        # matching alone is not proof (H2/H4).
        if not request_can_access_order(request, order):
            return _err("Zugriff verweigert.", status.HTTP_403_FORBIDDEN)
        if order.email.strip().lower() != data['customer_email'].strip().lower():
            return _err("Die angegebene E-Mail-Adresse stimmt nicht mit den Bestelldaten überein.")
        if order.payment_status != 'paid':
            return _err("Eine Rücksendung ist erst nach bestätigter Zahlung möglich.",
                        status.HTTP_409_CONFLICT)

        order_items = {i.product_id: i for i in order.items.all()}
        requested = data.get('items') or []
        if not requested:
            requested = [
                {'product_id': i.product_id, 'quantity': i.quantity}
                for i in order.items.all()
            ]
        # Quantities already covered by open returns count against the cap.
        already = {}
        for existing in order.returns.exclude(status__in=('rejected',)):
            for entry in existing.items_data or []:
                pid = entry.get('product_id')
                already[pid] = already.get(pid, 0) + int(entry.get('quantity', 0))

        refund_amount = Decimal('0.00')
        items_data = []
        seen = {}
        for entry in requested:
            if not isinstance(entry, dict):
                return _err("Ungültige Rücksendeposition.")
            pid = entry.get('product_id')
            order_item = order_items.get(pid)
            if not order_item:
                return _err("Ein Artikel gehört nicht zu dieser Bestellung.")
            qty = entry.get('quantity', 1)
            if isinstance(qty, bool):
                return _err("Ungültige Anzahl.")
            try:
                qty = int(str(qty), 10)
            except (TypeError, ValueError):
                return _err("Ungültige Anzahl.")
            seen[pid] = seen.get(pid, 0) + qty
            if qty < 1 or seen[pid] + already.get(pid, 0) > order_item.quantity:
                return _err("Die Rücksendemenge übersteigt die bestellte Menge.")
            # Refund is computed from the order, never the client (H4).
            refund_amount += order_item.unit_price * qty
            items_data.append({
                'product_id': pid,
                'product_name': order_item.product_name,
                'quantity': qty,
                'unit_price': float(order_item.unit_price),
            })

        return_obj = OrderReturn.objects.create(
            id=f"RET-DE-{secrets.token_hex(6).upper()}",
            order=order,
            customer_email=order.email.strip().lower(),
            customer_name=f"{order.first_name} {order.last_name}".strip(),
            reason=data.get('reason', 'not_liked'),
            customer_notes=data.get('customer_notes', ''),
            refund_method=data.get('refund_method', 'original_payment'),
            refund_amount=refund_amount,
            items_data=items_data,
            status='requested',
            return_tracking_number='',
            carrier='',
        )
        return Response(OrderReturnSerializer(return_obj).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get'])
    def label(self, request, pk=None):
        ret = OrderReturn.objects.filter(id__iexact=pk).select_related('order').first()
        if not ret:
            return _err("Rücksendung nicht gefunden.", status.HTTP_404_NOT_FOUND)
        if not self._can_access(request, ret):
            return _err("Zugriff verweigert.", status.HTTP_403_FORBIDDEN)
        if not ret.return_tracking_number:
            # No carrier label exists yet; never fabricate one (C7/H9).
            return _err(
                "Das Retourenlabel ist noch nicht verfügbar. "
                "Sie erhalten es, sobald die Rücksendung bearbeitet wurde.",
                status.HTTP_409_CONFLICT,
            )
        pdf_bytes = generate_return_label_pdf(ret)
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'inline; filename="Retourenschein_{ret.id}.pdf"'
        response['Content-Length'] = len(pdf_bytes)
        return response

    @action(detail=True, methods=['post'])
    def resend_label(self, request, pk=None):
        ret = OrderReturn.objects.filter(id__iexact=pk).select_related('order').first()
        if not ret:
            return _err("Rücksendung nicht gefunden.", status.HTTP_404_NOT_FOUND)
        if not self._can_access(request, ret):
            return _err("Zugriff verweigert.", status.HTTP_403_FORBIDDEN)
        if not ret.return_tracking_number:
            return _err("Das Retourenlabel ist noch nicht verfügbar.",
                        status.HTTP_409_CONFLICT)
        result = send_return_label_email(ret)
        return Response(result, status=status.HTTP_200_OK if result.get('success')
                        else status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['get'], url_path='store-config')
    def store_config(self, request):
        cfg = shipping_config()
        return Response({
            'free_shipping_threshold': str(cfg['free_shipping_threshold']),
            'standard_shipping': str(cfg['standard_shipping']),
            'express_shipping': str(cfg['express_shipping']),
            'currency': cfg['currency'],
            'stripe_payment_methods': list(getattr(settings, 'STRIPE_PAYMENT_METHODS', ['card'])),
            'bank_transfer_available': ManualBankDetails.get_details() is not None,
        })

    @action(detail=False, methods=['post'], url_path='validate-coupon')
    def validate_coupon_action(self, request):
        items, error = _resolve_items(request, request.data.get('cart_id'), request.data.get('items'))
        if error:
            return error
        subtotal = sum(i['unit_price'] * i['quantity'] for i in items)
        user = request.user if request.user and request.user.is_authenticated else None
        try:
            coupon, discount = validate_coupon(
                request.data.get('coupon_code'), subtotal,
                email=request.data.get('email', ''), user=user)
        except CouponError as exc:
            return _err(str(exc))
        if not coupon:
            return _err('Bitte einen Gutscheincode eingeben.')
        _, ship, _, grand = _totals(items, request.data.get('shipping_method', 'standard'), discount)
        return Response({'valid': True, 'code': coupon.code,
                         'discount_total': str(discount), 'subtotal': str(subtotal),
                         'shipping_total': str(ship), 'grand_total': str(grand)})

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Customer cancellation (8): state-validated, stock restored,
        paid Stripe orders refunded via the bound refund path."""
        order = Order.objects.filter(id__iexact=pk).first()
        if not order or not request_can_access_order(request, order):
            return _err("Keine passende Bestellung gefunden.", status.HTTP_404_NOT_FOUND)
        if order.status in ('shipped', 'delivered', 'cancelled'):
            return _err("Diese Bestellung kann nicht mehr storniert werden.",
                        status.HTTP_409_CONFLICT)
        refund_note = None
        if order.payment_status in ('paid', 'partially_refunded'):
            remaining = order.grand_total - order.refunded_total
            if remaining > 0:
                from apps.authentication.admin_features import execute_refund
                # execute_refund needs an actor; customer-initiated refund
                # is recorded with the customer as actor when logged in.
                record, error = execute_refund(
                    request, order, remaining, 'Kundenstornierung',
                    f'cancel-{order.id}')
                if error:
                    return error
                refund_note = record.status
        with transaction.atomic():
            locked = Order.objects.select_for_update().get(pk=order.pk)
            locked.status = 'cancelled'
            locked.cancelled_at = timezone.now()
            locked.cancellation_reason = str(request.data.get('reason') or '')[:255]
            if locked.payment_status == 'pending':
                locked.payment_status = 'failed'
            locked.save()
            order.status = 'cancelled'
            order.payment_status = locked.payment_status
        restore_stock(order)
        return Response({'success': True, 'order_id': order.id,
                         'status': 'cancelled', 'payment_status': order.payment_status,
                         'refund_status': refund_note})

    @action(detail=False, methods=['get'])
    def track(self, request):
        return_id = request.query_params.get('return_id')
        if not return_id:
            return _err("return_id ist erforderlich.")
        ret = OrderReturn.objects.filter(id__iexact=return_id.strip()).select_related('order').first()
        if not ret or not self._can_access(request, ret):
            return _err("Keine passende Rücksendung unter diesen Angaben gefunden.",
                        status.HTTP_404_NOT_FOUND)
        return Response({
            "id": ret.id,
            "status": ret.status,
            "refund_amount": str(ret.refund_amount),
            "return_tracking_number": ret.return_tracking_number or None,
            "carrier": ret.carrier or None,
            "created_at": ret.created_at.isoformat(),
        })


class PublicBankDetailsView(APIView):
    """Configured bank details, or honest 503 when unconfigured (C8)."""
    permission_classes = []

    def get(self, request):
        details = ManualBankDetails.get_details()
        if details is None:
            return Response(
                {"error": "Banküberweisung ist derzeit nicht verfügbar.", "configured": False},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response({
            "configured": True,
            "beneficiary": details.beneficiary,
            "iban": details.clean_iban,
            "iban_formatted": details.formatted_iban,
            "bic": details.bic,
            "bank_name": details.bank_name,
        }, status=status.HTTP_200_OK)
