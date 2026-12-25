import binascii
import hashlib
import os
from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    phone = models.CharField(max_length=30, blank=True, default='')
    language = models.CharField(max_length=5, default='de', choices=[('de', 'Deutsch'), ('en', 'English'), ('fr', 'Français'), ('es', 'Español')])
    street = models.CharField(max_length=150, blank=True, default='')
    house_number = models.CharField(max_length=20, blank=True, default='')
    postal_code = models.CharField(max_length=10, blank=True, default='')
    city = models.CharField(max_length=100, blank=True, default='')
    country = models.CharField(max_length=10, default='DE')
    # Scoped admin role (feature 7): '' = no admin scope (fail closed).
    admin_role = models.CharField(max_length=20, blank=True, default='')
    phone_verified_at = models.DateTimeField(null=True, blank=True)
    # TOTP MFA: secret stored Fernet-encrypted, never plaintext.
    totp_secret_encrypted = models.TextField(blank=True, default='')
    totp_enabled = models.BooleanField(default=False)
    totp_last_counter = models.BigIntegerField(default=-1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profil von {self.user.email or self.user.username}"


class EmailOTP(models.Model):
    email = models.EmailField(db_index=True)
    otp_hash = models.CharField(max_length=128)
    # Requesting IP for DB-backed send caps (M2): DRF cache throttles are
    # per-process on cPanel, so the hourly IP/email budgets live here.
    ip_address = models.GenericIPAddressField(null=True, blank=True, db_index=True)
    attempts = models.PositiveSmallIntegerField(default=0)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['email', '-created_at']),
        ]

    def is_expired(self) -> bool:
        return timezone.now() > self.expires_at

    def __str__(self):
        status = "Gültig" if not self.is_expired() and not self.is_verified else "Abgelaufen/Verifiziert"
        return f"OTP für {self.email} ({status})"


class AuthToken(models.Model):
    # Only the SHA-256 hash of the bearer token is stored (H7). The raw
    # token exists once, on the instance returned by create_for_user.
    key_hash = models.CharField(max_length=64, primary_key=True)
    raw_key = None  # transient, never persisted
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='auth_tokens')
    # customer | admin | admin_mfa_enroll (limited, enrollment only)
    audience = models.CharField(max_length=20, default='customer')
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    @classmethod
    def generate_key(cls) -> str:
        return binascii.hexlify(os.urandom(32)).decode()

    @staticmethod
    def hash_key(raw_key: str) -> str:
        return hashlib.sha256(raw_key.encode()).hexdigest()

    @classmethod
    def create_for_user(cls, user: User, days_valid: int = 14, audience: str = 'customer') -> 'AuthToken':
        # Clean up expired tokens for this user
        cls.objects.filter(user=user, expires_at__lt=timezone.now()).delete()
        raw_key = cls.generate_key()
        expires_at = timezone.now() + timedelta(days=days_valid)
        token = cls.objects.create(
            key_hash=cls.hash_key(raw_key), user=user, expires_at=expires_at, audience=audience
        )
        token.raw_key = raw_key
        return token

    def is_valid(self) -> bool:
        return timezone.now() < self.expires_at

    def __str__(self):
        return f"Token ({self.user.username}) bis {self.expires_at}"


class ConsentRecord(models.Model):
    """GDPR consent history (feature 6): every grant/revoke is a row."""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='consents')
    consent_type = models.CharField(max_length=50)  # analytics | marketing | cookies
    granted = models.BooleanField()
    version = models.CharField(max_length=20, default='1')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class AdminAuditLog(models.Model):
    """Append-only audit trail for admin mutations (feature 7)."""
    actor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True,
                              related_name='admin_audit_entries')
    actor_label = models.CharField(max_length=255)
    action = models.CharField(max_length=100, db_index=True)
    target_type = models.CharField(max_length=50, blank=True)
    target_id = models.CharField(max_length=100, blank=True)
    details = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']


class PhoneOTP(models.Model):
    """SMS OTP (item 13): hashed at rest, expiry, attempt cap, single-use."""
    phone = models.CharField(max_length=20, db_index=True)  # E.164
    otp_hash = models.CharField(max_length=128)
    attempts = models.PositiveSmallIntegerField(default=0)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    class Meta:
        ordering = ['-created_at']
        indexes = [models.Index(fields=['phone', '-created_at'])]
