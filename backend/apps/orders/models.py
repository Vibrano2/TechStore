import uuid
from decimal import Decimal
from django.conf import settings
from django.db import models
from apps.catalogue.models import Product, ProductVariant


class Cart(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session_key = models.CharField(max_length=100, blank=True, db_index=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='carts'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Warenkorb'
        verbose_name_plural = 'Warenkörbe'

    def __str__(self):
        return f"Cart {self.id}"

    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())

    @property
    def subtotal(self):
        return sum(item.total_price for item in self.items.all())


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    variant = models.ForeignKey(ProductVariant, on_delete=models.SET_NULL, null=True, blank=True)
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Warenkorb-Position'
        verbose_name_plural = 'Warenkorb-Positionen'
        unique_together = ('cart', 'product', 'variant')

    def __str__(self):
        return f"{self.quantity}x {self.product.name}"

    @property
    def unit_price(self):
        if self.variant and self.variant.price is not None:
            return self.variant.price
        return self.product.price

    @property
    def total_price(self):
        return self.unit_price * self.quantity


class Order(models.Model):
    ORDER_STATUS_CHOICES = [
        ('pending', 'Ausstehend'),
        ('pending_payment', 'Zahlung ausstehend'),
        ('confirmed', 'Bestätigt'),
        ('processing', 'In Bearbeitung'),
        ('shipped', 'Versendet'),
        ('delivered', 'Zugestellt'),
        ('cancelled', 'Storniert'),
    ]

    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Zahlung ausstehend'),
        ('proof_submitted', 'Zahlungsnachweis eingereicht'),
        ('paid', 'Bezahlt'),
        ('failed', 'Fehlgeschlagen'),
        ('refunded', 'Erstattet'),
        ('partially_refunded', 'Teilweise erstattet'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('stripe', 'Stripe (Kreditkarte / Apple Pay / Google Pay)'),
        ('bank_transfer', 'Manuelle Banküberweisung (Vorkasse)'),
        ('klarna', 'Klarna (Rechnung / Sofort)'),
        ('credit_card', 'Kreditkarte (Visa/Mastercard)'),
        ('sepa', 'SEPA Lastschrift'),
        ('apple_pay', 'Apple Pay / Google Pay'),
    ]

    id = models.CharField(max_length=64, primary_key=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='orders'
    )
    email = models.EmailField()
    status = models.CharField(max_length=20, choices=ORDER_STATUS_CHOICES, default='pending')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')
    payment_method = models.CharField(max_length=30, choices=PAYMENT_METHOD_CHOICES, default='stripe')

    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    shipping_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    tax_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'), help_text='Inkl. 19% MwSt.')
    discount_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    grand_total = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='EUR')

    # Shipping Address (German format)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    street = models.CharField(max_length=255, help_text='Straße und Hausnummer')
    postal_code = models.CharField(max_length=10, help_text='Postleitzahl (z. B. 10115)')
    city = models.CharField(max_length=100, help_text='Stadt (z. B. Berlin)')
    country = models.CharField(max_length=50, default='Deutschland')
    phone = models.CharField(max_length=50, blank=True)

    tracking_number = models.CharField(max_length=100, blank=True)
    carrier = models.CharField(max_length=50, blank=True, default='')
    coupon_code = models.CharField(max_length=50, blank=True, default='')
    refunded_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    stripe_payment_intent_id = models.CharField(max_length=255, blank=True, default='')
    cancelled_at = models.DateTimeField(null=True, blank=True)
    cancellation_reason = models.CharField(max_length=255, blank=True, default='')
    # Idempotency + Stripe binding (H1/H10); stock reservation flag so a
    # cancelled/rejected order restores stock exactly once.
    idempotency_key = models.CharField(max_length=128, null=True, blank=True, unique=True)
    stripe_session_id = models.CharField(max_length=255, null=True, blank=True, unique=True)
    stock_reserved = models.BooleanField(default=False)
    # Order-time bank snapshot (M3): invoices/emails render these, so a
    # later payout-account change never rewrites issued documents.
    # Empty on legacy orders created before the snapshot existed.
    bank_beneficiary = models.CharField(max_length=255, blank=True, default='')
    bank_iban = models.CharField(max_length=50, blank=True, default='')
    bank_bic = models.CharField(max_length=30, blank=True, default='')
    bank_name = models.CharField(max_length=255, blank=True, default='')
    payment_proof = models.FileField(upload_to='private_payment_proofs/', null=True, blank=True, help_text='Zahlungsnachweis / Überweisungsbeleg')
    payment_proof_uploaded_at = models.DateTimeField(null=True, blank=True)
    payment_proof_note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Bestellung'
        verbose_name_plural = 'Bestellungen'
        ordering = ['-created_at']

    def __str__(self):
        return f"Bestellung {self.id} ({self.grand_total} EUR)"

    def bank_details_for_document(self):
        """Snapshot taken at order time; falls back to current details
        only for legacy orders without a snapshot (M3)."""
        if self.bank_iban:
            raw = self.bank_iban.replace(' ', '').upper()
            return {
                'beneficiary': self.bank_beneficiary,
                'iban': raw,
                'iban_formatted': ' '.join(
                    raw[i:i + 4] for i in range(0, len(raw), 4)),
                'bic': self.bank_bic,
                'bank_name': self.bank_name,
            }
        details = ManualBankDetails.get_details()
        return details.snapshot_dict() if details else None


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='order_items')
    variant = models.ForeignKey(ProductVariant, on_delete=models.SET_NULL, null=True, blank=True)
    product_name = models.CharField(max_length=255)
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))

    class Meta:
        verbose_name = 'Bestellposition'
        verbose_name_plural = 'Bestellpositionen'

    def __str__(self):
        return f"{self.quantity}x {self.product_name}"


class OrderReturn(models.Model):
    RETURN_REASON_CHOICES = [
        ('not_liked', 'Artikel gefällt nicht'),
        ('not_as_described', 'Entspricht nicht der Beschreibung'),
        ('wrong_item', 'Falscher Artikel geliefert'),
        ('defective_on_arrival', 'Defekt bei Lieferung (Transportschaden)'),
        ('better_price', 'Günstigeren Preis gefunden'),
        ('ordered_by_mistake', 'Versehentlich bestellt'),
        ('other', 'Sonstiger Grund'),
    ]

    RETURN_STATUS_CHOICES = [
        ('requested', 'Rücksendeantrag eingereicht'),
        ('label_created', 'Rücksendeetikett bereitgestellt'),
        ('in_transit', 'Rücksendung unterwegs'),
        ('received', 'Im Logistikzentrum eingetroffen'),
        ('inspected', 'Ware geprüft'),
        ('refunded', 'Erstattung abgeschlossen'),
        ('rejected', 'Rücksendung abgelehnt'),
    ]

    REFUND_METHOD_CHOICES = [
        ('original_payment', 'Ursprüngliche Zahlungsmethode'),
        ('store_credit', 'Guthaben auf Kundenkonto'),
    ]

    id = models.CharField(max_length=64, primary_key=True)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='returns')
    customer_email = models.EmailField()
    customer_name = models.CharField(max_length=255)
    reason = models.CharField(max_length=40, choices=RETURN_REASON_CHOICES, default='not_liked')
    customer_notes = models.TextField(blank=True)
    refund_method = models.CharField(max_length=30, choices=REFUND_METHOD_CHOICES, default='original_payment')
    refund_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    items_data = models.JSONField(default=list, help_text='Liste der zurückgesendeten Artikel mit Stückzahl und Preis')
    status = models.CharField(max_length=30, choices=RETURN_STATUS_CHOICES, default='requested')
    return_tracking_number = models.CharField(max_length=100, blank=True)
    carrier = models.CharField(max_length=50, blank=True, default='')  # set only with a real carrier label
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Rücksendung / Retoure'
        verbose_name_plural = 'Rücksendungen'
        ordering = ['-created_at']

    def __str__(self):
        return f"Retoure {self.id} zu {self.order.id} ({self.refund_amount} EUR)"


class ManualBankDetails(models.Model):
    beneficiary = models.CharField(max_length=255, default='', verbose_name='Empfänger / Kontoinhaber')
    iban = models.CharField(max_length=50, default='', verbose_name='IBAN')
    bic = models.CharField(max_length=30, default='', verbose_name='BIC / SWIFT')
    bank_name = models.CharField(max_length=255, default='', verbose_name='Bankname')
    is_active = models.BooleanField(default=True, verbose_name='Aktiv')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Bankverbindung (Manuelle Überweisung)'
        verbose_name_plural = 'Bankverbindungen (Manuelle Überweisung)'

    def __str__(self):
        return f"{self.beneficiary} - {self.iban}"

    @property
    def clean_iban(self):
        return self.iban.replace(' ', '').strip().upper()

    @property
    def formatted_iban(self):
        raw = self.clean_iban
        return ' '.join(raw[i:i+4] for i in range(0, len(raw), 4))

    def snapshot_dict(self):
        return {
            'beneficiary': self.beneficiary,
            'iban': self.clean_iban,
            'iban_formatted': self.formatted_iban,
            'bic': self.bic,
            'bank_name': self.bank_name,
        }

    def clean(self):
        from django.core.exceptions import ValidationError
        from .iban import iban_error
        if self.iban:
            error = iban_error(self.iban)
            if error:
                raise ValidationError({'iban': error})

    @classmethod
    def get_details(cls):
        """Active configured account, or None. Never invents/falls back to
        a hardcoded account, never creates a row on read (C8), never
        returns an inactive row, and never returns a checksum-invalid
        IBAN (M3) — an invalid configured account reads as unconfigured
        so checkout fails closed instead of diverting payments."""
        from .iban import is_valid_iban
        obj = cls.objects.filter(is_active=True).exclude(iban='').first()
        if obj:
            return obj if is_valid_iban(obj.iban) else None
        beneficiary = getattr(settings, 'COMPANY_BANK_BENEFICIARY', '') or ''
        iban = getattr(settings, 'COMPANY_BANK_IBAN', '') or ''
        bic = getattr(settings, 'COMPANY_BANK_BIC', '') or ''
        if beneficiary and iban and bic and is_valid_iban(iban):
            return cls(
                beneficiary=beneficiary, iban=iban, bic=bic,
                bank_name=getattr(settings, 'COMPANY_BANK_NAME', '') or '',
                is_active=True,
            )
        return None


class Coupon(models.Model):
    """Promotions engine (feature 4): server-validated codes only."""
    DISCOUNT_TYPES = [('percentage', 'Prozent'), ('fixed', 'Festbetrag')]
    code = models.CharField(max_length=50, unique=True)
    discount_type = models.CharField(max_length=20, choices=DISCOUNT_TYPES)
    value = models.DecimalField(max_digits=10, decimal_places=2)
    min_spend = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    max_discount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    starts_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    usage_limit = models.PositiveIntegerField(null=True, blank=True)
    per_customer_limit = models.PositiveIntegerField(null=True, blank=True)
    times_redeemed = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.code


class CouponRedemption(models.Model):
    coupon = models.ForeignKey(Coupon, on_delete=models.CASCADE, related_name='redemptions')
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='coupon_redemption')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                             null=True, blank=True, related_name='coupon_redemptions')
    customer_email = models.EmailField()
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)


class RefundRecord(models.Model):
    """Executed refunds (feature 3): idempotent, bound to a paid order."""
    STATUS = [('pending', 'Ausstehend'), ('succeeded', 'Erfolgreich'),
              ('failed', 'Fehlgeschlagen'), ('manual', 'Manuell (Bank)')]
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='refunds')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='EUR')
    provider = models.CharField(max_length=30, default='stripe')
    provider_refund_id = models.CharField(max_length=255, blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS, default='pending')
    reason = models.CharField(max_length=255, blank=True, default='')
    idempotency_key = models.CharField(max_length=128, unique=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                              null=True, blank=True, related_name='refunds_executed')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
