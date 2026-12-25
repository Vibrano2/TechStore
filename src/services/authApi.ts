import type { User, SendOtpResult, VerifyOtpResult } from '../types/auth';
import { getTranslation, type Language } from '../i18n/translations';
import { API_BASE, apiFetch} from './apiConfig';

// Session lives in an httpOnly cookie (H7 finished): JS never sees or
// stores the token. Only the non-sensitive profile is cached. Legacy
// stored tokens are purged. There is no demo auth mode.
const TOKEN_KEY = 'technikwelt_auth_token';
const USER_KEY = 'technikwelt_auth_user';
const LEGACY_KEYS = [
  'technikwelt_auth_token',
  'technikwelt_auth_user',
  'techstore_auth_token',
  'techstore_auth_user',
  'technikwelt_demo_token',
  'technikwelt_demo_user',
  'technikwelt_demo_mode',
];

function purgeLegacyLocalStorage(): void {
  try {
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

const getActiveLanguage = (preferred?: string): Language => {
  if (preferred === 'de' || preferred === 'en' || preferred === 'fr' || preferred === 'es') {
    return preferred;
  }
  try {
    const saved = localStorage.getItem('technikwelt_lang') || localStorage.getItem('techstore_lang');
    if (saved === 'de' || saved === 'en' || saved === 'fr' || saved === 'es') return saved;
  } catch {
    /* ignore */
  }
  return 'de';
};

export const getStoredToken = (): string | null => {
  purgeLegacyLocalStorage();
  try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  return null; // cookie session; nothing for JS to hold
};

export const getStoredUser = (): User | null => {
  try {
    const data = sessionStorage.getItem(USER_KEY);
    if (!data) return null;
    const user = JSON.parse(data) as User;
    if ((user as unknown as { is_demo?: boolean }).is_demo) return null;
    return user;
  } catch {
    return null;
  }
};

export const storeSession = (_token: string | null, user: User) => {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch { /* ignore */ }
  purgeLegacyLocalStorage();
};

export const clearSession = () => {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  } catch {
    /* ignore */
  }
  purgeLegacyLocalStorage();
};

export const sendOtp = async (email: string, language?: Language): Promise<SendOtpResult> => {
  const cleanEmail = email.toLowerCase().trim();
  try {
    const res = await apiFetch(`${API_BASE}/auth/send-otp/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, language: getActiveLanguage(language) }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success) {
      return {
        success: true,
        message: data.message || getTranslation('authSubtitleOtp', getActiveLanguage(language)),
        devCode: data.dev_code || undefined,
      };
    }
    if (res.status === 429) {
      return {
        success: false,
        error: data?.error || getTranslation('authServiceUnavailable', getActiveLanguage(language)),
        cooldownSeconds: data?.cooldown_seconds || 60,
      };
    }
    return {
      success: false,
      error: data?.error || data?.email?.[0] || getTranslation('authErrorGeneral', getActiveLanguage(language)),
    };
  } catch {
    return {
      success: false,
      error: getTranslation('authServiceUnavailable', getActiveLanguage(language)),
    };
  }
};

export const verifyOtp = async (
  email: string,
  otp: string,
  firstName: string = '',
  lastName: string = '',
  language: 'de' | 'en' | 'fr' | 'es' = 'de'
): Promise<VerifyOtpResult> => {
  try {
    const res = await apiFetch(`${API_BASE}/auth/verify-otp/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.toLowerCase().trim(),
        otp: otp.trim(),
        first_name: firstName,
        last_name: lastName,
        language,
      }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success) {
      storeSession(null, data.user);
      return { success: true, user: data.user, isNewUser: data.is_new_user };
    }
    return {
      success: false,
      error: data?.error || getTranslation('authErrorInvalidCode', language),
    };
  } catch {
    return {
      success: false,
      error: getTranslation('authServiceUnavailable', getActiveLanguage(language)),
    };
  }
};

export const fetchCurrentUser = async (): Promise<User | null> => {
  try {
    const res = await apiFetch(`${API_BASE}/auth/me/`);
    if (res.ok) {
      const user = await res.json();
      try {
        sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      } catch {
        /* ignore */
      }
      return user;
    }
    if (res.status === 401 || res.status === 403) clearSession();
    return null;
  } catch {
    // Network failure is not a logout; keep the cached profile.
    return getStoredUser();
  }
};

export const updateProfile = async (data: Partial<User>): Promise<User | null> => {
  try {
    const res = await apiFetch(`${API_BASE}/auth/me/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const user = await res.json();
      try {
        sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      } catch {
        /* ignore */
      }
      return user;
    }
    return null;
  } catch {
    return null;
  }
};

export const logoutUser = async (): Promise<void> => {
  try {
    await apiFetch(`${API_BASE}/auth/logout/`, { method: 'POST' });
  } catch { /* local profile is cleared regardless */ }
  clearSession();
};

// GDPR (feature 6)
export const exportMyData = async (): Promise<boolean> => {
  const res = await apiFetch(`${API_BASE}/auth/data-export/`);
  if (!res.ok) return false;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'techstore-data-export.json'; a.click();
  URL.revokeObjectURL(url);
  return true;
};

export const setConsent = async (consentType: string, granted: boolean): Promise<boolean> => {
  try {
    const res = await apiFetch(`${API_BASE}/auth/consents/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ consent_type: consentType, granted }),
    });
    return res.ok;
  } catch { return false; }
};

export const deleteMyAccount = async (confirmEmail: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const res = await apiFetch(`${API_BASE}/auth/delete-account/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm_email: confirmEmail }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok) { clearSession(); return { success: true }; }
    return { success: false, error: data?.error || getTranslation('authErrorGeneral', getActiveLanguage()) };
  } catch { return { success: false, error: getTranslation('authServiceUnavailable', getActiveLanguage()) }; }
};

// SMS OTP (item 13, KYA): honest unavailable until provider configured.
export const fetchSmsStatus = async (): Promise<boolean> => {
  try {
    const res = await apiFetch(`${API_BASE}/auth/sms/status/`);
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.configured);
  } catch { return false; }
};
export const sendSmsOtp = async (phone: string, language?: Language): Promise<SendOtpResult> => {
  try {
    const res = await apiFetch(`${API_BASE}/auth/sms/send-otp/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, language: getActiveLanguage(language) }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success) return { success: true, message: data.message, devCode: data.dev_code };
    return { success: false, error: data?.error || getTranslation('authSmsUnavailable', getActiveLanguage(language)),
             cooldownSeconds: data?.cooldown_seconds };
  } catch { return { success: false, error: getTranslation('authSmsUnavailable', getActiveLanguage(language)) }; }
};
export const verifySmsOtp = async (phone: string, otp: string,
  firstName = '', lastName = '', language?: Language): Promise<VerifyOtpResult> => {
  try {
    const res = await apiFetch(`${API_BASE}/auth/sms/verify-otp/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, otp, first_name: firstName, last_name: lastName, language: getActiveLanguage(language) }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.success) {
      storeSession(null, data.user);
      return { success: true, user: data.user, isNewUser: data.is_new_user };
    }
    return { success: false, error: data?.error || getTranslation('authErrorInvalidCode', getActiveLanguage(language)) };
  } catch { return { success: false, error: getTranslation('authServiceUnavailable', getActiveLanguage(language)) }; }
};
