import type { SavedOrder } from '../pages/Checkout';
import { getStoredUser } from './authApi';
import { API_BASE, guestHeaders, storeGuestToken, apiFetch} from './apiConfig';

export interface CreateOrderItemInput {
  product_id: string;
  quantity: number;
  variant_id?: string | null;
}

export interface CreateOrderPayload {
  email: string;
  first_name: string;
  last_name: string;
  street: string;
  postal_code: string;
  city: string;
  country?: string;
  phone?: string;
  payment_method?: string;
  shipping_method?: 'standard' | 'express';
  items: CreateOrderItemInput[];
  coupon_code?: string;
}

export interface CreateOrderResult {
  success: boolean;
  order?: SavedOrder;
  error?: string;
}

const UNAVAILABLE = 'Der Shop ist derzeit nicht erreichbar. Es wurde keine Bestellung angelegt. Bitte versuchen Sie es später erneut.';

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return extra; // cookie session
}

function normalizeBackendOrder(data: any): SavedOrder {
  if (data?.id && data?.guest_token) storeGuestToken(data.id, data.guest_token);
  return {
    id: data.id || data.orderNumber,
    orderNumber: data.orderNumber || data.id,
    date: data.date || (data.created_at ? new Date(data.created_at).toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' }) : ''),
    items: Array.isArray(data.items)
      ? data.items.map((it: any) => ({
          id: String(it.product || it.id),
          name: it.product_name || it.name || '',
          brand: it.brand || '',
          price: Number(it.unit_price ?? it.price ?? 0),
          quantity: Number(it.quantity || 1),
          image: it.image || it.product_image || '',
        }))
      : [],
    subtotal: Number(data.subtotal || 0),
    vatAmount: Number(data.vatAmount ?? data.tax_total ?? 0),
    shipping: Number(data.shipping ?? data.shipping_total ?? 0),
    shippingMethod: data.shipping_method === 'express' ? 'Expressversand' : 'Standardversand',
    paymentMethod: (data.payment_method || '').toLowerCase() === 'bank_transfer'
      ? 'Manuelle Banküberweisung (Vorkasse)'
      : 'Kreditkarte (Stripe)',
    total: Number(data.total ?? data.grand_total ?? 0),
    status: data.payment_status === 'paid'
      ? 'Bezahlt'
      : data.status === 'shipped'
        ? 'Versendet'
        : data.status === 'delivered'
          ? 'Geliefert'
          : data.status === 'cancelled'
            ? 'Storniert'
            : 'Zahlung ausstehend',
    customer: {
      email: data.customer?.email || data.email || '',
      firstName: data.customer?.firstName || data.first_name || '',
      lastName: data.customer?.lastName || data.last_name || '',
      street: data.customer?.street || data.street || '',
      postalCode: data.customer?.postalCode || data.postal_code || '',
      city: data.customer?.city || data.city || '',
    },
  };
}

function formatDrfErrors(data: any): string {
  if (!data) return UNAVAILABLE;
  if (typeof data === 'string') return data;
  if (typeof data.error === 'string') return data.error;
  if (typeof data.detail === 'string') return data.detail;
  if (typeof data === 'object') {
    const messages: string[] = [];
    for (const [key, val] of Object.entries(data)) {
      if (Array.isArray(val)) messages.push(`${key}: ${val.join(', ')}`);
      else if (typeof val === 'string') messages.push(`${key}: ${val}`);
    }
    if (messages.length) return messages.join('; ');
  }
  return 'Ungültige Bestelldaten. Bitte überprüfen Sie Ihre Angaben.';
}

function newIdempotencyKey(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

export async function createOrder(payload: CreateOrderPayload): Promise<CreateOrderResult> {
  try {
    const res = await apiFetch(`${API_BASE}/orders/checkout/`, {
      method: 'POST',
      headers: authHeaders({
        'Content-Type': 'application/json',
        'Idempotency-Key': newIdempotencyKey(),
      }),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.id) return { success: true, order: normalizeBackendOrder(data) };
    return { success: false, error: formatDrfErrors(data) };
  } catch {
    return { success: false, error: UNAVAILABLE };
  }
}

export async function fetchUserOrders(): Promise<SavedOrder[]> {
  if (!getStoredUser()) return [];
  try {
    const res = await apiFetch(`${API_BASE}/orders/`);
    if (!res.ok) return [];
    const list = await res.json();
    return Array.isArray(list) ? list.map(normalizeBackendOrder) : [];
  } catch {
    return [];
  }
}

export async function trackOrder(orderId: string): Promise<SavedOrder | null> {
  try {
    const res = await apiFetch(
      `${API_BASE}/orders/track/?order_id=${encodeURIComponent(orderId)}`,
      { headers: authHeaders(guestHeaders(orderId)) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return normalizeBackendOrder({ ...data, items: data.items || [] });
  } catch {
    return null;
  }
}

export async function downloadInvoicePdf(orderId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await apiFetch(`${API_BASE}/orders/${encodeURIComponent(orderId)}/invoice/`, {
      headers: authHeaders(guestHeaders(orderId)),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      return { success: false, error: errData?.error || 'Rechnung konnte nicht heruntergeladen werden.' };
    }
    const blob = await res.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `Rechnung_${orderId.replace('TS-', 'RE-')}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(downloadUrl);
    document.body.removeChild(a);
    return { success: true };
  } catch {
    return { success: false, error: UNAVAILABLE };
  }
}

export async function resendOrderConfirmation(orderId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await apiFetch(`${API_BASE}/orders/${encodeURIComponent(orderId)}/resend_confirmation/`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json', ...guestHeaders(orderId) }),
      body: JSON.stringify({}),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) return { success: false, error: data?.error || 'Bestellbestätigung konnte nicht erneut gesendet werden.' };
    return { success: true };
  } catch {
    return { success: false, error: UNAVAILABLE };
  }
}

export async function uploadPaymentProof(
  orderId: string,
  file: File,
  note?: string
): Promise<{ success: boolean; message?: string; error?: string }> {
  const formData = new FormData();
  formData.append('file', file);
  if (note) formData.append('note', note);
  try {
    const res = await apiFetch(`${API_BASE}/orders/${encodeURIComponent(orderId)}/upload-proof/`, {
      method: 'POST',
      headers: authHeaders(guestHeaders(orderId)),
      body: formData,
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success) return { success: true, message: data.message };
    return { success: false, error: data?.error || 'Zahlungsnachweis konnte nicht übermittelt werden.' };
  } catch {
    return { success: false, error: UNAVAILABLE };
  }
}

export interface StripeSessionResult {
  success: boolean;
  checkout_url?: string;
  session_id?: string;
  order_id?: string;
  error?: string;
}

export interface VerifyStripeResult {
  success: boolean;
  order?: SavedOrder;
  error?: string;
}

export async function createStripeSession(payload: CreateOrderPayload): Promise<StripeSessionResult> {
  try {
    const res = await apiFetch(`${API_BASE}/orders/create-stripe-session/`, {
      method: 'POST',
      headers: authHeaders({
        'Content-Type': 'application/json',
        'Idempotency-Key': newIdempotencyKey(),
      }),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => null);
    if (data?.order_id && data?.guest_token) storeGuestToken(data.order_id, data.guest_token);
    if (res.ok && data?.checkout_url) {
      return {
        success: true,
        checkout_url: data.checkout_url,
        session_id: data.session_id,
        order_id: data.order_id,
      };
    }
    return { success: false, error: data?.error || formatDrfErrors(data) };
  } catch {
    return { success: false, error: UNAVAILABLE };
  }
}

export async function verifyStripeSession(sessionId: string, orderId?: string): Promise<VerifyStripeResult> {
  try {
    const res = await apiFetch(`${API_BASE}/orders/verify-stripe-session/`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ session_id: sessionId, order_id: orderId }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success && data?.order) {
      return { success: true, order: normalizeBackendOrder(data.order) };
    }
    return { success: false, error: data?.error || 'Zahlung konnte noch nicht verifiziert werden.' };
  } catch {
    return { success: false, error: UNAVAILABLE };
  }
}

export interface BankDetailsResponse {
  configured: boolean;
  beneficiary: string;
  iban: string;
  iban_formatted: string;
  bic: string;
  bank_name: string;
}

// Returns null when bank transfer is not configured (C8) — never a
// hardcoded fallback account.
export async function fetchPublicBankDetails(): Promise<BankDetailsResponse | null> {
  try {
    const res = await apiFetch(`${API_BASE}/bank-details/`);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.iban) return null;
    return {
      configured: true,
      beneficiary: data.beneficiary || '',
      iban: data.iban || '',
      iban_formatted: data.iban_formatted || data.iban || '',
      bic: data.bic || '',
      bank_name: data.bank_name || '',
    };
  } catch {
    return null;
  }
}

export interface StoreConfig {
  freeShippingThreshold: number; standardShipping: number;
  expressShipping: number; stripePaymentMethods: string[];
  bankTransferAvailable: boolean;
}
export async function fetchStoreConfig(): Promise<StoreConfig | null> {
  try {
    const res = await apiFetch(`${API_BASE}/orders/store-config/`);
    if (!res.ok) return null;
    const d = await res.json();
    return {
      freeShippingThreshold: Number(d.free_shipping_threshold),
      standardShipping: Number(d.standard_shipping),
      expressShipping: Number(d.express_shipping),
      stripePaymentMethods: d.stripe_payment_methods || ['card'],
      bankTransferAvailable: Boolean(d.bank_transfer_available),
    };
  } catch { return null; }
}

export async function validateCoupon(code: string, items: CreateOrderItemInput[],
  email: string, shippingMethod: string): Promise<{ valid: boolean; discount?: number; error?: string }> {
  try {
    const res = await apiFetch(`${API_BASE}/orders/validate-coupon/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coupon_code: code, items, email, shipping_method: shippingMethod }),
    });
    const d = await res.json().catch(() => null);
    if (res.ok && d?.valid) return { valid: true, discount: Number(d.discount_total) };
    return { valid: false, error: d?.error || 'Gutscheincode nicht gültig.' };
  } catch { return { valid: false, error: 'Prüfung derzeit nicht möglich.' }; }
}

export async function cancelOrder(orderId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await apiFetch(`${API_BASE}/orders/${encodeURIComponent(orderId)}/cancel/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...guestHeaders(orderId) },
      body: JSON.stringify({}),
    });
    const d = await res.json().catch(() => null);
    return res.ok ? { success: true } : { success: false, error: d?.error || 'Stornierung nicht möglich.' };
  } catch { return { success: false, error: 'Server nicht erreichbar.' }; }
}

export interface TrackingInfo {
  id: string; status: string; payment_status: string;
  tracking_number: string | null; carrier: string | null;
  tracking_url: string | null; can_cancel: boolean;
  items: Array<{ product_name: string; quantity: number }>;
}
export async function fetchTracking(orderId: string, guestToken?: string | null): Promise<TrackingInfo | null> {
  try {
    const qs = new URLSearchParams({ order_id: orderId });
    if (guestToken) qs.set('guest_token', guestToken);
    const res = await apiFetch(`${API_BASE}/orders/track/?${qs}`, {
      headers: guestHeaders(orderId),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}
