import React, { useState } from 'react';
import { API_BASE, apiFetch } from '../../services/apiConfig';
import { useShop } from '../../context/ShopContext';

export const NewsletterForm: React.FC = () => {
  const { language } = useShop();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(''); setError('');
    if (!consent) { setError('Bitte bestätigen Sie die Einwilligung.'); return; }
    setBusy(true);
    try {
      const res = await apiFetch(`${API_BASE}/newsletter/subscribe/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), language }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) setMessage(data?.message || 'Bitte bestätigen Sie die Anmeldung in Ihrem Postfach.');
      else setError(data?.error || 'Anmeldung derzeit nicht möglich.');
    } catch { setError('Anmeldung derzeit nicht möglich.'); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <h4 className="text-white font-semibold text-[15px] tracking-wide">Newsletter</h4>
      <p className="text-sm text-neutral-400">Angebote und Neuigkeiten per E-Mail. Double-Opt-In, jederzeit abbestellbar.</p>
      <div className="flex gap-2">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="E-Mail-Adresse" aria-label="E-Mail-Adresse"
          className="flex-1 min-w-0 rounded-lg px-3 py-2 text-sm text-navy-900" />
        <button disabled={busy} className="bg-electric-500 hover:bg-electric-600 text-white rounded-lg px-4 py-2 text-sm font-bold disabled:opacity-50">
          Anmelden
        </button>
      </div>
      <label className="flex items-start gap-2 text-xs text-neutral-400">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
        <span>Ich möchte den Newsletter erhalten und bin mit der Verarbeitung meiner E-Mail-Adresse einverstanden.</span>
      </label>
      {message && <p className="text-xs text-green-400">{message}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </form>
  );
};
