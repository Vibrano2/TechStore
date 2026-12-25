import type { WarrantyClaim, DefectCategory, RemedyPreference } from '../types';
import { getStoredUser } from './authApi';
import { API_BASE, guestHeaders, getGuestToken, apiFetch} from './apiConfig';

export interface CreateWarrantyClaimPayload {
  customer_email: string;
  customer_name: string;
  order_id?: string;
  product: string;
  product_name?: string;
  serial_number?: string;
  defect_category: DefectCategory;
  remedy_preference: RemedyPreference;
  description: string;
}

export interface CreateWarrantyClaimResult {
  success: boolean;
  claim?: WarrantyClaim;
  error?: string;
}

const UNAVAILABLE = 'Der Shop ist derzeit nicht erreichbar. Es wurde kein Garantieantrag angelegt. Bitte versuchen Sie es später erneut.';

function headers(extra: Record<string, string> = {}): Record<string, string> {
  return extra; // cookie session
}

function normalizeClaim(data: any): WarrantyClaim {
  return {
    id: data.id,
    claim_number: data.claim_number,
    customer_email: data.customer_email || '',
    customer_name: data.customer_name || '',
    order_id: data.order_id || '',
    product: String(data.product || ''),
    product_name: data.product_name || '',
    serial_number: data.serial_number || '',
    defect_category: data.defect_category,
    defect_category_display: data.defect_category_display || 'Mangel',
    remedy_preference: data.remedy_preference,
    remedy_preference_display: data.remedy_preference_display || 'Nachbesserung',
    description: data.description || '',
    status: data.status,
    status_display: data.status_display || 'Eingereicht',
    created_at: data.created_at || '',
    updated_at: data.updated_at || '',
  };
}

export async function fetchUserWarrantyClaims(): Promise<WarrantyClaim[]> {
  if (!getStoredUser()) return [];
  try {
    const res = await apiFetch(`${API_BASE}/warranty-claims/`, { headers: headers() });
    if (!res.ok) return [];
    const list = await res.json();
    return Array.isArray(list) ? list.map(normalizeClaim) : [];
  } catch {
    return [];
  }
}

export async function createWarrantyClaim(
  payload: CreateWarrantyClaimPayload
): Promise<CreateWarrantyClaimResult> {
  try {
    const res = await apiFetch(`${API_BASE}/warranty-claims/`, {
      method: 'POST',
      headers: headers({ 'Content-Type': 'application/json', ...guestHeaders(payload.order_id) }),
      body: JSON.stringify({
        ...payload,
        guest_token: getGuestToken(payload.order_id) || '',
      }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.claim_number) return { success: true, claim: normalizeClaim(data) };
    const firstError =
      data && typeof data === 'object'
        ? (data.error as string) ||
          (Object.values(data).flat().find((v) => typeof v === 'string') as string | undefined)
        : undefined;
    return { success: false, error: firstError || 'Garantieantrag konnte nicht angelegt werden.' };
  } catch {
    return { success: false, error: UNAVAILABLE };
  }
}

export async function trackWarrantyClaim(
  claimNumber: string,
  orderId?: string
): Promise<WarrantyClaim | null> {
  try {
    const res = await apiFetch(
      `${API_BASE}/warranty-claims/track/?claim_number=${encodeURIComponent(claimNumber)}`,
      { headers: headers(guestHeaders(orderId)) }
    );
    if (!res.ok) return null;
    return normalizeClaim(await res.json());
  } catch {
    return null;
  }
}
