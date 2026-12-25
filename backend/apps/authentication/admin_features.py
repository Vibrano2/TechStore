"""Admin feature endpoints: Stripe refunds (3), coupons (4),
carrier shipment (9), audit log + role assignment (7)."""
from decimal import Decimal, InvalidOperation

import requests
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.orders.commerce import carrier_label_configured, carrier_tracking_url
from apps.orders.models import Coupon, Order, RefundRecord
from apps.orders.stock import restore_stock
from .models import AdminAuditLog, UserProfile
from .security import ADMIN_ROLES, admin_scope, audit_admin


def _err(msg, code=status.HTTP_400_BAD_REQUEST):
    return Response({'error': msg}, status=code)


def execute_refund(request, order, amount, reason, idempotency_key):
    """Bound, idempotent refund. Returns (record, error_response)."""
    existing = RefundRecord.objects.filter(idempotency_key=idempotency_key).first()
    if existing:
        if existing.order_id != order.id or existing.amount != amount:
            return None, _err('Idempotency-Key bereits für eine andere Erstattung verwendet.',
                              status.HTTP_409_CONFLICT)
        return existing, None
    if order.payment_status not in ('paid', 'partially_refunded'):
        return None, _err('Nur bezahlte Bestellungen können erstattet werden.',
                          status.HTTP_409_CONFLICT)
    remaining = order.grand_total - order.refunded_total
    if amount <= 0 or amount > remaining:
        return None, _err(f'Erstattungsbetrag muss zwischen 0.01 und {remaining} EUR liegen.')
    record = RefundRecord.objects.create(
        order=order, amount=amount, reason=reason[:255],
        idempotency_key=idempotency_key, actor=request.user,
        provider='stripe' if order.payment_method == 'stripe' else 'manual')
    if order.payment_method != 'stripe':
        # Bank-transfer orders: refund is a manual bank payout; record it
        # honestly as manual, never claim a provider executed it.
        record.status = 'manual'
        record.save(update_fields=['status'])
    else:
        secret = getattr(settings, 'STRIPE_SECRET_KEY', '') or ''
        if not secret:
            record.status = 'failed'
            record.save(update_fields=['status'])
            return None, _err('Stripe ist nicht konfiguriert; Erstattung nicht ausgeführt.',
                              status.HTTP_503_SERVICE_UNAVAILABLE)
        data = {'amount': str(int((amount * 100).to_integral_value())),
                'metadata[order_id]': order.id}
        if order.stripe_payment_intent_id:
            data['payment_intent'] = order.stripe_payment_intent_id
        elif order.stripe_session_id:
            # Resolve the payment intent from the bound session first.
            try:
                sess = requests.get(
                    f'https://api.stripe.com/v1/checkout/sessions/{order.stripe_session_id}',
                    headers={'Authorization': f'Bearer {secret}'}, timeout=15)
                intent = (sess.json() or {}).get('payment_intent')
            except Exception:
                intent = None
            if not intent:
                record.status = 'failed'
                record.save(update_fields=['status'])
                return None, _err('PaymentIntent zur Bestellung nicht gefunden.',
                                  status.HTTP_502_BAD_GATEWAY)
            data['payment_intent'] = intent
        else:
            record.status = 'failed'
            record.save(update_fields=['status'])
            return None, _err('Keine Stripe-Zahlung zu dieser Bestellung gebunden.',
                              status.HTTP_409_CONFLICT)
        try:
            res = requests.post('https://api.stripe.com/v1/refunds',
                                headers={'Authorization': f'Bearer {secret}',
                                         'Idempotency-Key': idempotency_key},
                                data=data, timeout=15)
            payload = res.json() or {}
        except Exception:
            payload, res = {}, None
        if res is None or res.status_code != 200 or 'error' in payload:
            record.status = 'failed'
            record.save(update_fields=['status'])
            return None, _err('Stripe hat die Erstattung abgelehnt.',
                              status.HTTP_502_BAD_GATEWAY)
        record.provider_refund_id = payload.get('id', '')
        record.status = 'succeeded' if payload.get('status') in ('succeeded', 'pending') else 'pending'
        record.save(update_fields=['provider_refund_id', 'status'])
    with transaction.atomic():
        locked = Order.objects.select_for_update().get(pk=order.pk)
        locked.refunded_total += amount
        locked.payment_status = ('refunded' if locked.refunded_total >= locked.grand_total
                                 else 'partially_refunded')
        locked.save(update_fields=['refunded_total', 'payment_status'])
        order.refunded_total = locked.refunded_total
        order.payment_status = locked.payment_status
    audit_admin(request, 'order.refund_executed', 'order', order.id,
                {'amount': str(amount), 'provider': record.provider,
                 'refund_id': record.provider_refund_id, 'reason': reason})
    return record, None


class AdminOrderRefundView(APIView):
    permission_classes = [admin_scope('finance')]

    def post(self, request, order_id):
        order = Order.objects.filter(id__iexact=order_id).first()
        if not order:
            return _err('Bestellung nicht gefunden.', status.HTTP_404_NOT_FOUND)
        try:
            amount = Decimal(str(request.data.get('amount'))).quantize(Decimal('0.01'))
        except (InvalidOperation, TypeError, ValueError):
            return _err('Ungültiger Erstattungsbetrag.')
        key = (request.headers.get('Idempotency-Key')
               or str(request.data.get('idempotency_key') or '').strip())
        if not key:
            return _err('Idempotency-Key ist erforderlich.')
        record, error = execute_refund(request, order, amount,
                                       str(request.data.get('reason') or ''), key)
        if error:
            return error
        return Response({'success': True, 'refund': {
            'id': record.id, 'amount': str(record.amount), 'status': record.status,
            'provider': record.provider, 'provider_refund_id': record.provider_refund_id},
            'payment_status': order.payment_status,
            'refunded_total': str(order.refunded_total)})


class AdminCouponView(APIView):
    permission_classes = [admin_scope('finance', 'operations')]

    def get(self, request):
        return Response({'coupons': [self._payload(c) for c in Coupon.objects.order_by('-created_at')]})

    def post(self, request):
        data, error = self._validate(request.data)
        if error:
            return error
        if Coupon.objects.filter(code__iexact=data['code']).exists():
            return _err('Ein Code mit dieser Bezeichnung existiert bereits.',
                        status.HTTP_409_CONFLICT)
        coupon = Coupon.objects.create(**data)
        audit_admin(request, 'coupon.created', 'coupon', coupon.code)
        return Response({'success': True, 'coupon': self._payload(coupon)},
                        status=status.HTTP_201_CREATED)

    @staticmethod
    def _payload(c):
        return {'id': c.id, 'code': c.code, 'discount_type': c.discount_type,
                'value': str(c.value), 'min_spend': str(c.min_spend),
                'max_discount': str(c.max_discount) if c.max_discount is not None else None,
                'starts_at': c.starts_at.isoformat() if c.starts_at else None,
                'expires_at': c.expires_at.isoformat() if c.expires_at else None,
                'usage_limit': c.usage_limit, 'per_customer_limit': c.per_customer_limit,
                'times_redeemed': c.times_redeemed, 'is_active': c.is_active}

    @staticmethod
    def _validate(raw):
        from django.utils.dateparse import parse_datetime
        code = str(raw.get('code') or '').strip().upper()
        dtype = str(raw.get('discount_type') or '').strip()
        if not code or len(code) > 50:
            return None, _err('Code ist erforderlich (max. 50 Zeichen).')
        if dtype not in ('percentage', 'fixed'):
            return None, _err('discount_type muss percentage oder fixed sein.')
        try:
            value = Decimal(str(raw.get('value'))).quantize(Decimal('0.01'))
            min_spend = Decimal(str(raw.get('min_spend') or '0')).quantize(Decimal('0.01'))
            max_discount = (Decimal(str(raw['max_discount'])).quantize(Decimal('0.01'))
                            if raw.get('max_discount') not in (None, '') else None)
        except (InvalidOperation, TypeError, ValueError):
            return None, _err('Ungültige Beträge.')
        if value <= 0 or (dtype == 'percentage' and value > 100) or min_spend < 0:
            return None, _err('Ungültiger Rabattwert.')
        def _dt(key):
            val = raw.get(key)
            return parse_datetime(val) if val else None
        data = {'code': code, 'discount_type': dtype, 'value': value,
                'min_spend': min_spend, 'max_discount': max_discount,
                'starts_at': _dt('starts_at'), 'expires_at': _dt('expires_at'),
                'usage_limit': raw.get('usage_limit') or None,
                'per_customer_limit': raw.get('per_customer_limit') or None,
                'is_active': bool(raw.get('is_active', True))}
        if data['starts_at'] and data['expires_at'] and data['expires_at'] <= data['starts_at']:
            return None, _err('expires_at muss nach starts_at liegen.')
        return data, None


class AdminCouponDetailView(APIView):
    permission_classes = [admin_scope('finance', 'operations')]

    def patch(self, request, coupon_id):
        coupon = Coupon.objects.filter(id=coupon_id).first() or \
            Coupon.objects.filter(code__iexact=str(coupon_id)).first()
        if not coupon:
            return _err('Gutschein nicht gefunden.', status.HTTP_404_NOT_FOUND)
        merged = {'code': coupon.code, 'discount_type': coupon.discount_type,
                  'value': str(coupon.value), 'min_spend': str(coupon.min_spend),
                  'max_discount': str(coupon.max_discount) if coupon.max_discount else None,
                  'starts_at': coupon.starts_at.isoformat() if coupon.starts_at else None,
                  'expires_at': coupon.expires_at.isoformat() if coupon.expires_at else None,
                  'usage_limit': coupon.usage_limit,
                  'per_customer_limit': coupon.per_customer_limit,
                  'is_active': coupon.is_active}
        merged.update(request.data)
        data, error = AdminCouponView._validate(merged)
        if error:
            return error
        for key, val in data.items():
            setattr(coupon, key, val)
        coupon.save()
        audit_admin(request, 'coupon.updated', 'coupon', coupon.code)
        return Response({'success': True, 'coupon': AdminCouponView._payload(coupon)})

    def delete(self, request, coupon_id):
        coupon = Coupon.objects.filter(id=coupon_id).first()
        if not coupon:
            return _err('Gutschein nicht gefunden.', status.HTTP_404_NOT_FOUND)
        coupon.is_active = False
        coupon.save(update_fields=['is_active'])
        audit_admin(request, 'coupon.deactivated', 'coupon', coupon.code)
        return Response({'success': True})


class AdminOrderShipmentView(APIView):
    """Real carrier+tracking entered by admin (9). Label APIs fail closed."""
    permission_classes = [admin_scope('operations')]

    def post(self, request, order_id):
        order = Order.objects.filter(id__iexact=order_id).first()
        if not order:
            return _err('Bestellung nicht gefunden.', status.HTTP_404_NOT_FOUND)
        carrier = str(request.data.get('carrier') or '').strip().lower()
        tracking = str(request.data.get('tracking_number') or '').strip()
        if request.data.get('create_label'):
            if not carrier_label_configured(carrier):
                return _err(f'{carrier.upper() or "Carrier"}-Label-API ist nicht konfiguriert. '
                            'Bitte Sendungsnummer manuell eintragen.',
                            status.HTTP_503_SERVICE_UNAVAILABLE)
            return _err('Label-Erstellung ist konfiguriert, aber noch nicht aktiviert.',
                        status.HTTP_503_SERVICE_UNAVAILABLE)
        if not carrier or not tracking:
            return _err('Carrier und echte Sendungsnummer sind erforderlich.')
        if order.status not in ('confirmed', 'processing', 'shipped'):
            return _err('Bestellung ist nicht versandbereit.', status.HTTP_409_CONFLICT)
        order.carrier = carrier
        order.tracking_number = tracking
        order.status = 'shipped'
        order.save(update_fields=['carrier', 'tracking_number', 'status'])
        audit_admin(request, 'order.shipped', 'order', order.id,
                    {'carrier': carrier, 'tracking_number': tracking})
        notified = False
        try:
            from apps.orders.email import send_shipping_notification_email
            notified = bool(send_shipping_notification_email(order).get('success'))
        except Exception:
            notified = False
        return Response({'success': True, 'carrier': carrier,
                         'tracking_number': tracking,
                         'tracking_url': carrier_tracking_url(carrier, tracking),
                         'customer_notified': notified})


class AdminAuditLogView(APIView):
    permission_classes = [admin_scope('superuser', 'finance')]

    def get(self, request):
        qs = AdminAuditLog.objects.all()[:200]
        return Response({'entries': [{
            'id': e.id, 'actor': e.actor_label, 'action': e.action,
            'target_type': e.target_type, 'target_id': e.target_id,
            'details': e.details, 'created_at': e.created_at.isoformat(),
        } for e in qs]})


class AdminRoleAssignmentView(APIView):
    permission_classes = [admin_scope('superuser')]

    def post(self, request):
        from django.contrib.auth.models import User
        email = str(request.data.get('email') or '').strip().lower()
        role = str(request.data.get('role') or '').strip().lower()
        if role and role not in ADMIN_ROLES:
            return _err('Ungültige Rolle.')
        user = User.objects.filter(email__iexact=email).first()
        if not user:
            return _err('Benutzer nicht gefunden.', status.HTTP_404_NOT_FOUND)
        profile, _ = UserProfile.objects.get_or_create(user=user)
        profile.admin_role = role
        profile.save(update_fields=['admin_role'])
        if role:
            user.is_staff = True
            user.save(update_fields=['is_staff'])
        audit_admin(request, 'admin.role_assigned', 'user', user.id, {'role': role})
        return Response({'success': True, 'email': user.email, 'role': role})
