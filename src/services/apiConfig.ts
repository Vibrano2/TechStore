// Single shared API base for every service (H6). Relative by default so
// a production build without VITE_API_BASE_URL still talks to the
// same-origin API instead of silently calling localhost.
export const API_BASE: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  '/api/v1';

const GUEST_TOKENS_KEY = 'technikwelt_guest_tokens';

export function storeGuestToken(orderId: string, token?: string | null): void {
  if (!orderId || !token) return;
  try {
    const raw = sessionStorage.getItem(GUEST_TOKENS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[orderId] = token;
    sessionStorage.setItem(GUEST_TOKENS_KEY, JSON.stringify(map));
  } catch {
    /* storage unavailable */
  }
}

export function getGuestToken(orderId?: string | null): string | null {
  if (!orderId) return null;
  try {
    const raw = sessionStorage.getItem(GUEST_TOKENS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    return typeof map[orderId] === 'string' ? map[orderId] : null;
  } catch {
    return null;
  }
}

export function guestHeaders(orderId?: string | null): Record<string, string> {
  const token = getGuestToken(orderId);
  return token ? { 'X-Guest-Access-Token': token } : {};
}

// httpOnly-cookie session transport (H7): JS never holds the session
// token. Mutations carry Django's CSRF token (double-submit).
export function csrfToken(): string | null {
  try {
    const match = document.cookie.match(/(?:^|; )csrftoken=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : null;
  } catch { return null; }
}

export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  headers.set('X-TechStore-Client', 'web');
  // Selected UI language drives backend notification language.
  try {
    const lang = localStorage.getItem('technikwelt_lang') || localStorage.getItem('techstore_lang');
    if (lang && ['de', 'en', 'fr', 'es'].includes(lang) && !headers.has('Accept-Language')) {
      headers.set('Accept-Language', lang);
    }
  } catch { /* ignore */ }
  const method = (init.method || 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = csrfToken();
    if (token && !headers.has('X-CSRFToken')) headers.set('X-CSRFToken', token);
  }
  return fetch(input, { ...init, headers, credentials: 'include' });
}
