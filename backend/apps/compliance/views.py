import secrets

from django.db import models
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from django.conf import settings
from django.core.mail import send_mail
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from django.conf import settings
from django.core.mail import send_mail
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from django.conf import settings
from django.core.mail import send_mail

from apps.orders.guest_access import request_can_access_order
from apps.orders.models import Order
from .models import LegalNotice, WarrantyClaim
from .serializers import LegalNoticeSerializer, WarrantyClaimSerializer


class LegalNoticeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = LegalNotice.objects.all()
    serializer_class = LegalNoticeSerializer
    lookup_field = 'notice_type'


class WarrantyClaimViewSet(viewsets.GenericViewSet):
    """Create/list/retrieve/track only. No inherited mutations (C5);
    creation requires proof of order ownership (H4)."""
    queryset = WarrantyClaim.objects.all().select_related('product')
    serializer_class = WarrantyClaimSerializer

    def _can_access(self, request, claim):
        user = request.user
        if user and user.is_authenticated and (
            user.is_staff or user.is_superuser
            or claim.customer_email.lower() == (user.email or '').lower()
        ):
            return True
        order = Order.objects.filter(id__iexact=claim.order_id).first() if claim.order_id else None
        return bool(order and request_can_access_order(request, order))

    def list(self, request):
        if not (request.user and request.user.is_authenticated):
            return Response({"error": "Authentifizierung erforderlich."},
                            status=status.HTTP_401_UNAUTHORIZED)
        claims = WarrantyClaim.objects.filter(
            customer_email__iexact=request.user.email
        ).select_related('product').order_by('-created_at')
        return Response(self.get_serializer(claims, many=True).data)

    def retrieve(self, request, pk=None):
        claim = WarrantyClaim.objects.filter(
            models.Q(id__iexact=pk) | models.Q(claim_number__iexact=pk)
        ).select_related('product').first()
        if not claim:
            return Response({"error": "Garantieantrag nicht gefunden."},
                            status=status.HTTP_404_NOT_FOUND)
        if not self._can_access(request, claim):
            return Response({"error": "Zugriff verweigert."},
                            status=status.HTTP_403_FORBIDDEN)
        return Response(self.get_serializer(claim).data)

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        order_id = (data.get('order_id') or '').strip()
        if not order_id:
            return Response(
                {"error": "Für einen Garantieantrag ist die Bestellnummer erforderlich."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order = Order.objects.filter(id__iexact=order_id).prefetch_related('items').first()
        if not order:
            return Response({"error": "Bestellung nicht gefunden."},
                            status=status.HTTP_404_NOT_FOUND)
        if not request_can_access_order(request, order):
            return Response({"error": "Zugriff verweigert."},
                            status=status.HTTP_403_FORBIDDEN)
        if order.email.strip().lower() != data['customer_email'].strip().lower():
            return Response(
                {"error": "Die angegebene E-Mail-Adresse stimmt nicht mit den Bestelldaten überein."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        product = data['product']
        if not any(item.product_id == product.id for item in order.items.all()):
            return Response(
                {"error": "Dieses Produkt gehört nicht zu der angegebenen Bestellung."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer.validated_data.pop('guest_token', None)
        claim = serializer.save(
            claim_number=f"WAR-DE-{secrets.token_hex(6).upper()}",
            customer_email=order.email.strip().lower(),
            order_id=order.id,
        )
        return Response(self.get_serializer(claim).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def track(self, request):
        claim_number = request.query_params.get('claim_number') or request.query_params.get('claim_id')
        if not claim_number:
            return Response({"error": "claim_number ist erforderlich."},
                            status=status.HTTP_400_BAD_REQUEST)
        claim = WarrantyClaim.objects.filter(
            claim_number__iexact=claim_number.strip()
        ).select_related('product').first()
        if not claim or not self._can_access(request, claim):
            return Response(
                {"error": "Kein passender Garantieantrag unter diesen Angaben gefunden."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response({
            "claim_number": claim.claim_number,
            "status": claim.status,
            "product_name": claim.product.name,
            "created_at": claim.created_at.isoformat(),
        })


class WiderrufView(APIView):
    """Electronic withdrawal (§ 312k BGB): creates a real return request
    for the order; success is only reported after it is recorded (C7)."""
    permission_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'checkout'

    def post(self, request):
        from decimal import Decimal
        from apps.orders.models import OrderReturn
        order_id = str(request.data.get('order_id') or '').strip()
        email = str(request.data.get('email') or '').strip().lower()
        name = str(request.data.get('name') or '').strip()
        items_text = str(request.data.get('items') or '').strip()
        if not order_id or not email or not name:
            return Response({"error": "Bestellnummer, Name und E-Mail sind erforderlich."},
                            status=status.HTTP_400_BAD_REQUEST)
        order = Order.objects.filter(id__iexact=order_id).prefetch_related('items').first()
        if not order or order.email.strip().lower() != email:
            return Response(
                {"error": "Keine passende Bestellung unter diesen Angaben gefunden."},
                status=status.HTTP_404_NOT_FOUND,
            )
        existing = order.returns.filter(status='requested', reason='other').first()
        if existing:
            return Response({"success": True, "return_id": existing.id,
                             "message": "Ihr Widerruf wurde bereits erfasst."})
        refund = sum((i.unit_price * i.quantity for i in order.items.all()), Decimal('0.00'))
        ret = OrderReturn.objects.create(
            id=f"RET-DE-{secrets.token_hex(6).upper()}",
            order=order,
            customer_email=email,
            customer_name=name,
            reason='other',
            customer_notes=('Widerruf (§ 355 BGB). ' + items_text)[:2000],
            refund_method='original_payment',
            refund_amount=refund if order.payment_status == 'paid' else Decimal('0.00'),
            items_data=[
                {'product_id': i.product_id, 'product_name': i.product_name,
                 'quantity': i.quantity, 'unit_price': float(i.unit_price)}
                for i in order.items.all()
            ],
            status='requested',
            return_tracking_number='',
            carrier='',
        )
        return Response({"success": True, "return_id": ret.id,
                         "message": "Ihr Widerruf wurde erfasst."},
                        status=status.HTTP_201_CREATED)


class ContactView(APIView):
    """Contact form: forwards by email to the configured support address;
    honest 503 when none is configured (C7)."""
    permission_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'checkout'

    def post(self, request):
        name = str(request.data.get('name') or '').strip()
        email = str(request.data.get('email') or '').strip()
        subject = str(request.data.get('subject') or 'Kontaktanfrage').strip()[:200]
        message = str(request.data.get('message') or '').strip()
        if not name or not email or not message:
            return Response({"error": "Name, E-Mail und Nachricht sind erforderlich."},
                            status=status.HTTP_400_BAD_REQUEST)
        support = getattr(settings, 'COMPANY_SUPPORT_EMAIL', '') or ''
        if not support:
            return Response(
                {"error": "Das Kontaktformular ist derzeit nicht verfügbar."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        try:
            send_mail(
                f"[Kontakt] {subject}",
                f"Name: {name}\nE-Mail: {email}\n\n{message}",
                getattr(settings, 'DEFAULT_FROM_EMAIL', None) or support,
                [support],
                fail_silently=False,
            )
        except Exception:
            return Response(
                {"error": "Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es später erneut."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        return Response({"success": True, "message": "Ihre Nachricht wurde gesendet."})
