from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import ScopedRateThrottle

from .serializers import SendOTPSerializer, VerifyOTPSerializer, UserProfileSerializer
from .services import send_otp_email, verify_otp_and_login
from .models import AuthToken, ConsentRecord, UserProfile
from .cookies import set_session_cookie, clear_session_cookies, is_web_client
from . import security
from .i18n_messages import msg, resolve_language


import logging

logger = logging.getLogger('techstore.auth.views')


class SendOTPView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'otp_send'

    def post(self, request):
        try:
            language = resolve_language(request, request.data)
            serializer = SendOTPSerializer(data=request.data)
            if not serializer.is_valid():
                return Response({'success': False, 'error': msg('email_invalid', language)},
                                status=status.HTTP_400_BAD_REQUEST)

            email = serializer.validated_data['email']
            ip = (request.META.get('HTTP_X_FORWARDED_FOR', '').split(',')[0].strip()
                  or request.META.get('REMOTE_ADDR', ''))
            result = send_otp_email(email, ip_address=ip or None, language=language)

            if not result.get('success'):
                return Response(
                    result,
                    status=status.HTTP_429_TOO_MANY_REQUESTS if 'cooldown_seconds' in result else status.HTTP_400_BAD_REQUEST
                )

            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            logger.exception(f"Unexpected error in SendOTPView: {e}")
            return Response({
                "success": False,
                "error": msg('send_server_error', resolve_language(request, request.data))
            }, status=status.HTTP_400_BAD_REQUEST)


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'otp_verify'

    def post(self, request):
        try:
            language = resolve_language(request, request.data)
            serializer = VerifyOTPSerializer(data=request.data)
            if not serializer.is_valid():
                key = 'otp_format' if 'otp' in serializer.errors else 'email_invalid'
                return Response({'success': False, 'error': msg(key, language)},
                                status=status.HTTP_400_BAD_REQUEST)

            data = serializer.validated_data
            result = verify_otp_and_login(
                email=data['email'],
                code=data['otp'],
                first_name=data.get('first_name', ''),
                last_name=data.get('last_name', ''),
                language=language
            )

            if not result.get('success'):
                return Response(result, status=status.HTTP_400_BAD_REQUEST)

            raw_token = result.pop('token', None)
            response = Response(result, status=status.HTTP_200_OK)
            if raw_token:
                set_session_cookie(response, request, raw_token, 'customer', 14)
                if not is_web_client(request):
                    result['token'] = raw_token  # API clients only; web JS never sees it
            return response
        except Exception as e:
            logger.exception(f"Unexpected error in VerifyOTPView: {e}")
            return Response({
                "success": False,
                "error": msg('verify_error', resolve_language(request, request.data))
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request):
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Revoke every token for the user, not just the presented one (H7).
        AuthToken.objects.filter(user=request.user).delete()
        response = Response({
            "success": True,
            "message": msg('logged_out', resolve_language(request, request.data))
        }, status=status.HTTP_200_OK)
        return clear_session_cookies(response)


# --- GDPR (feature 6) ---
class DataExportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from apps.orders.models import Order, OrderReturn, Cart
        from apps.compliance.models import WarrantyClaim
        from apps.catalogue.models import ProductReview
        user = request.user
        profile = getattr(user, 'profile', None)
        orders = Order.objects.filter(user=user).prefetch_related('items')
        data = {
            'account': {'id': user.id, 'email': user.email,
                        'first_name': user.first_name, 'last_name': user.last_name,
                        'date_joined': user.date_joined.isoformat()},
            'profile': ({'phone': profile.phone, 'street': profile.street,
                         'house_number': profile.house_number,
                         'postal_code': profile.postal_code, 'city': profile.city,
                         'country': profile.country, 'language': profile.language}
                        if profile else None),
            'orders': [{'id': o.id, 'status': o.status, 'payment_status': o.payment_status,
                        'grand_total': str(o.grand_total), 'currency': o.currency,
                        'created_at': o.created_at.isoformat(),
                        'items': [{'product_name': i.product_name, 'quantity': i.quantity,
                                   'unit_price': str(i.unit_price)} for i in o.items.all()]}
                       for o in orders],
            'returns': [{'id': r.id, 'order_id': r.order_id, 'status': r.status,
                         'refund_amount': str(r.refund_amount)}
                        for r in OrderReturn.objects.filter(customer_email__iexact=user.email)],
            'warranty_claims': [{'claim_number': c.claim_number, 'status': c.status,
                                 'order_id': c.order_id}
                                for c in WarrantyClaim.objects.filter(customer_email__iexact=user.email)],
            'reviews': [{'id': r.id, 'product_id': r.product_id, 'rating': r.rating,
                         'title': r.title, 'status': r.status}
                        for r in ProductReview.objects.filter(user=user)],
            'consents': [{'consent_type': c.consent_type, 'granted': c.granted,
                          'version': c.version, 'created_at': c.created_at.isoformat()}
                         for c in user.consents.all()],
            'carts': [{'id': str(c.id)} for c in Cart.objects.filter(user=user)],
        }
        security.audit_admin(request, 'gdpr.data_export', 'user', user.id)
        response = Response(data)
        response['Content-Disposition'] = 'attachment; filename="techstore-data-export.json"'
        return response


class ConsentView(APIView):
    permission_classes = [IsAuthenticated]
    TYPES = {'analytics', 'marketing', 'cookies'}

    def get(self, request):
        latest = {}
        for c in request.user.consents.all():
            latest.setdefault(c.consent_type, c.granted)
        return Response({'consents': latest})

    def post(self, request):
        consent_type = str(request.data.get('consent_type') or '').strip().lower()
        if consent_type not in self.TYPES:
            return Response({'error': msg('consent_type_invalid', resolve_language(request, request.data))},
                            status=status.HTTP_400_BAD_REQUEST)
        granted = bool(request.data.get('granted'))
        record = ConsentRecord.objects.create(
            user=request.user, consent_type=consent_type, granted=granted,
            version=str(request.data.get('version') or '1')[:20])
        security.audit_admin(request, 'gdpr.consent', 'user', request.user.id,
                             {'type': consent_type, 'granted': granted})
        return Response({'consent_type': consent_type, 'granted': granted,
                         'created_at': record.created_at.isoformat()})


class AccountDeletionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        confirm = str(request.data.get('confirm_email') or '').strip().lower()
        if confirm != (user.email or '').strip().lower():
            return Response({'error': msg('delete_confirm_email', resolve_language(request, request.data))},
                            status=status.HTTP_400_BAD_REQUEST)
        if user.is_staff or user.is_superuser:
            return Response({'error': msg('delete_admin_forbidden', resolve_language(request, request.data))},
                            status=status.HTTP_403_FORBIDDEN)
        from django.db import transaction
        from apps.orders.models import Order, OrderReturn, Cart
        from apps.compliance.models import WarrantyClaim
        from apps.catalogue.models import ProductReview
        email = user.email
        with transaction.atomic():
            # Orders are retained for tax law but stripped of identity.
            Order.objects.filter(user=user).update(
                user=None, email='deleted@invalid', first_name='', last_name='',
                street='', postal_code='', city='', phone='')
            OrderReturn.objects.filter(customer_email__iexact=email).update(
                customer_email='deleted@invalid', customer_name='')
            WarrantyClaim.objects.filter(customer_email__iexact=email).update(
                customer_email='deleted@invalid', customer_name='')
            ProductReview.objects.filter(user=user).update(
                user=None, author_name='Gelöschtes Konto', author_email='deleted@invalid')
            Cart.objects.filter(user=user).delete()
            AuthToken.objects.filter(user=user).delete()
            security.audit_admin(request, 'gdpr.account_deleted', 'user', '',
                                 {'orders_anonymized': True})
            user.delete()
        response = Response({'success': True, 'message': msg('account_deleted', resolve_language(request, request.data))})
        return clear_session_cookies(response)


# --- Admin MFA enrollment (feature 7) ---
class AdminMfaView(APIView):
    """Enroll/confirm/disable TOTP for the signed-in staff account.
    Accepts the limited enrollment token issued when MFA is required."""
    permission_classes = [IsAuthenticated]

    def _staff_profile(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return None
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        return profile

    def get(self, request):
        profile = self._staff_profile(request)
        if profile is None:
            return Response({'error': msg('admin_permission_required', resolve_language(request, request.data))},
                            status=status.HTTP_403_FORBIDDEN)
        return Response({'totp_enabled': profile.totp_enabled,
                         'role': security.user_admin_role(request.user),
                         'scopes': sorted(security.user_admin_scopes(request.user))})

    def post(self, request):
        profile = self._staff_profile(request)
        if profile is None:
            return Response({'error': msg('admin_permission_required', resolve_language(request, request.data))},
                            status=status.HTTP_403_FORBIDDEN)
        action = str(request.data.get('action') or '').strip().lower()
        if action == 'enroll':
            if profile.totp_enabled:
                return Response({'error': msg('mfa_already_active', resolve_language(request, request.data))},
                                status=status.HTTP_409_CONFLICT)
            secret = security.generate_totp_secret()
            profile.totp_secret_encrypted = security.encrypt_secret(secret)
            profile.totp_last_counter = -1
            profile.save(update_fields=['totp_secret_encrypted', 'totp_last_counter'])
            return Response({'secret': secret,
                             'otpauth_uri': security.otpauth_uri(secret, request.user.email or request.user.username)})
        if action == 'confirm':
            secret = security.decrypt_secret(profile.totp_secret_encrypted)
            counter = security.verify_totp(secret, request.data.get('code'),
                                           profile.totp_last_counter)
            if counter is None:
                return Response({'error': msg('code_invalid', resolve_language(request, request.data))},
                                status=status.HTTP_400_BAD_REQUEST)
            profile.totp_enabled = True
            profile.totp_last_counter = counter
            profile.save(update_fields=['totp_enabled', 'totp_last_counter'])
            security.audit_admin(request, 'admin.mfa_enabled', 'user', request.user.id)
            return Response({'success': True, 'totp_enabled': True,
                             'message': msg('relogin_required', resolve_language(request, request.data))})
        if action == 'disable':
            secret = security.decrypt_secret(profile.totp_secret_encrypted)
            counter = security.verify_totp(secret, request.data.get('code'),
                                           profile.totp_last_counter)
            if not profile.totp_enabled or counter is None:
                return Response({'error': msg('code_invalid', resolve_language(request, request.data))},
                                status=status.HTTP_400_BAD_REQUEST)
            profile.totp_enabled = False
            profile.totp_secret_encrypted = ''
            profile.totp_last_counter = -1
            profile.save(update_fields=['totp_enabled', 'totp_secret_encrypted',
                                        'totp_last_counter'])
            security.audit_admin(request, 'admin.mfa_disabled', 'user', request.user.id)
            return Response({'success': True, 'totp_enabled': False})
        return Response({'error': msg('unknown_action', resolve_language(request, request.data))}, status=status.HTTP_400_BAD_REQUEST)


# --- SMS OTP (item 13) ---
class SmsStatusView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        from .sms import sms_configured, sms_provider
        return Response({'configured': sms_configured(),
                         'provider': sms_provider() or None})


class SendSmsOtpView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'sms_send'

    def post(self, request):
        from .sms_otp import send_phone_otp
        result = send_phone_otp(request.data.get('phone') or '', language=resolve_language(request, request.data))
        if not result.get('success'):
            code = (status.HTTP_503_SERVICE_UNAVAILABLE if result.get('sms_unavailable')
                    else status.HTTP_429_TOO_MANY_REQUESTS if 'cooldown_seconds' in result
                    else status.HTTP_400_BAD_REQUEST)
            return Response(result, status=code)
        return Response(result)


class VerifySmsOtpView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'sms_verify'

    def post(self, request):
        from .sms_otp import verify_phone_otp
        result = verify_phone_otp(
            request.data.get('phone') or '', request.data.get('otp') or '',
            email=request.data.get('email') or '',
            first_name=request.data.get('first_name') or '',
            last_name=request.data.get('last_name') or '',
            language=resolve_language(request, request.data))
        if not result.get('success'):
            return Response(result, status=status.HTTP_400_BAD_REQUEST)
        raw_token = result.pop('token', None)
        response = Response(result)
        if raw_token:
            set_session_cookie(response, request, raw_token, 'customer', 14)
            if not is_web_client(request):
                result['token'] = raw_token
        return response
