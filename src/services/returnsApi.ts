import type { OrderReturn, ReturnItemData, ReturnReason, RefundMethod } from '../types';
import { getStoredUser } from './authApi';
import { API_BASE, guestHeaders, getGuestToken, apiFetch} from './apiConfig';

export interface CreateReturnPayload {
  order_id: string;
  customer_email: string;
  customer_name?: string;
  reason: ReturnReason;
  customer_notes?: string;
  refund_method: RefundMethod;
  items: ReturnItemData[];
}

export interface CreateReturnResult {
  success: boolean;
  returnData?: OrderReturn;
  error?: string;
}

const UNAVAILABLE = 'Der Shop ist derzeit nicht erreichbar. Es wurde keine Rücksendung angelegt. Bitte versuchen Sie es später erneut.';

function headers(extra: Record<string, string> = {}): Record<string, string> {
  return extra; // cookie session
}

function normalizeReturn(data: any): OrderReturn {
  return {
    id: data.id,
    order_id: data.order_id || '',
    customer_email: data.customer_email || '',
    customer_name: data.customer_name || '',
    reason: data.reason,
    reason_display: data.reason_display || 'Rücksendung',
    customer_notes: data.customer_notes || '',
    refund_method: data.refund_method,
    refund_method_display: data.refund_method_display || 'Ursprüngliche Zahlungsmethode',
    refund_amount: Number(data.refund_amount || 0),
    items_data: Array.isArray(data.items_data) ? data.items_data : [],
    status: data.status,
    status_display: data.status_display || 'Rücksendeantrag eingereicht',
    return_tracking_number: data.return_tracking_number || '',
    carrier: data.carrier || '',
    created_at: data.created_at || '',
    updated_at: data.updated_at || '',
  };
}

export async function fetchUserReturns(): Promise<OrderReturn[]> {
  if (!getStoredUser()) return [];
  try {
    const res = await apiFetch(`${API_BASE}/returns/`, { headers: headers() });
    if (!res.ok) return [];
    const list = await res.json();
    return Array.isArray(list) ? list.map(normalizeReturn) : [];
  } catch {
    return [];
  }
}

export async function createOrderReturn(payload: CreateReturnPayload): Promise<CreateReturnResult> {
  try {
    const res = await apiFetch(`${API_BASE}/returns/`, {
      method: 'POST',
      headers: headers({ 'Content-Type': 'application/json', ...guestHeaders(payload.order_id) }),
      body: JSON.stringify({
        ...payload,
        guest_token: getGuestToken(payload.order_id) || '',
        items: payload.items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
        })),
      }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.id) return { success: true, returnData: normalizeReturn(data) };
    return { success: false, error: data?.error || 'Rücksendung konnte nicht angelegt werden.' };
  } catch {
    return { success: false, error: UNAVAILABLE };
  }
}

export async function downloadReturnLabelPdf(
  returnId: string,
  orderId?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await apiFetch(`${API_BASE}/returns/${encodeURIComponent(returnId)}/label/`, {
      headers: headers(guestHeaders(orderId)),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return { success: false, error: data?.error || 'Retourenlabel ist noch nicht verfügbar.' };
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Retourenschein_${returnId}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    return { success: true };
  } catch {
    return { success: false, error: UNAVAILABLE };
  }
}

export async function trackReturn(returnId: string, orderId?: string): Promise<OrderReturn | null> {
  try {
    const res = await apiFetch(
      `${API_BASE}/returns/track/?return_id=${encodeURIComponent(returnId)}`,
      { headers: headers(guestHeaders(orderId)) }
    );
    if (!res.ok) return null;
    return normalizeReturn(await res.json());
  } catch {
    return null;
  }
}
