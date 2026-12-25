import React, { useEffect, useState } from 'react';
import {
  fetchAdminCoupons, createAdminCoupon, updateAdminCoupon,
  refundAdminOrder, shipAdminOrder, fetchAdminAuditLog,
  fetchAdminMfa, adminMfaAction, assignAdminRole,
} from '../../services/adminApi';
import { API_BASE, apiFetch } from '../../services/apiConfig';

const inputCls = 'bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 w-full';
const btnCls = 'bg-blue-600 hover:bg-blue-500 text-white rounded-lg px-4 py-2 text-sm font-bold disabled:opacity-50';

export const AdminFeatures: React.FC = () => {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [audit, setAudit] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any>(null);
  const [mfa, setMfa] = useState<any>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [couponForm, setCouponForm] = useState({ code: '', discount_type: 'percentage', value: '10', min_spend: '0', usage_limit: '' });
  const [orderAction, setOrderAction] = useState({ orderId: '', amount: '', reason: '', carrier: 'dhl', tracking: '' });
  const [campaignForm, setCampaignForm] = useState({ subject: '', html_body: '', coupon_code: '', language: '', scheduled_at: '' });
  const [mfaCode, setMfaCode] = useState('');
  const [mfaSecret, setMfaSecret] = useState('');
  const [roleForm, setRoleForm] = useState({ email: '', role: 'support' });

  const load = async () => {
    try {
      const [c, a, m] = await Promise.all([
        fetchAdminCoupons().catch(() => ({ coupons: [] })),
        fetchAdminAuditLog().catch(() => ({ entries: [] })),
        fetchAdminMfa().catch(() => null),
      ]);
      setCoupons(c.coupons || []); setAudit(a.entries || []); setMfa(m);
      const subs = await apiFetch(`${API_BASE}/intern/subscribers/`);
      if (subs.ok) setSubscribers(await subs.json());
      const camps = await apiFetch(`${API_BASE}/intern/campaigns/`);
      if (camps.ok) setCampaigns(await camps.json());
    } catch { /* panels show empty states */ }
  };
  useEffect(() => { void load(); }, []);

  const run = async (fn: () => Promise<any>, okMsg: string) => {
    setNotice(''); setError('');
    try { await fn(); setNotice(okMsg); await load(); }
    catch (e: any) { setError(e?.message || 'Aktion fehlgeschlagen.'); }
  };

  const campaignAction = async (id: number, action: string) => {
    const res = await apiFetch(`${API_BASE}/intern/campaigns/${id}/action/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, confirm: action === 'send' ? window.confirm('Kampagne jetzt an alle bestätigten Abonnenten senden?') : undefined }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || 'Aktion fehlgeschlagen.');
    if (action === 'preview') window.alert('Vorschau erstellt (HTML im Backend geprüft). Empfänger: ' + data.audience);
    return data;
  };

  return (
    <div className="space-y-6">
      {notice && <p className="bg-green-900/40 border border-green-700 text-green-200 rounded-lg p-3 text-sm">{notice}</p>}
      {error && <p className="bg-red-900/40 border border-red-700 text-red-200 rounded-lg p-3 text-sm">{error}</p>}

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="font-bold text-white mb-3">Gutscheine</h3>
        <div className="grid sm:grid-cols-5 gap-2 mb-4">
          <input className={inputCls} placeholder="Code" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} />
          <select className={inputCls} value={couponForm.discount_type} onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })}>
            <option value="percentage">Prozent</option><option value="fixed">Festbetrag €</option>
          </select>
          <input className={inputCls} placeholder="Wert" value={couponForm.value} onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })} />
          <input className={inputCls} placeholder="Mindestbestellwert" value={couponForm.min_spend} onChange={(e) => setCouponForm({ ...couponForm, min_spend: e.target.value })} />
          <button className={btnCls} onClick={() => run(() => createAdminCoupon({
            ...couponForm, usage_limit: couponForm.usage_limit ? Number(couponForm.usage_limit) : null,
          }), 'Gutschein erstellt.')}>Erstellen</button>
        </div>
        <ul className="text-sm text-slate-300 space-y-1">
          {coupons.map((c) => (
            <li key={c.id} className="flex justify-between border-b border-slate-800 py-1">
              <span><strong>{c.code}</strong> · {c.discount_type === 'percentage' ? `${c.value}%` : `${c.value} €`} · eingelöst: {c.times_redeemed}</span>
              <button className="text-red-300" onClick={() => run(() => updateAdminCoupon(c.id, { is_active: !c.is_active }), 'Aktualisiert.')}>
                {c.is_active ? 'Deaktivieren' : 'Aktivieren'}
              </button>
            </li>
          ))}
          {coupons.length === 0 && <li className="text-slate-500">Keine Gutscheine.</li>}
        </ul>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="font-bold text-white mb-3">Erstattung & Versand</h3>
        <div className="grid sm:grid-cols-3 gap-2 mb-2">
          <input className={inputCls} placeholder="Bestellnummer" value={orderAction.orderId} onChange={(e) => setOrderAction({ ...orderAction, orderId: e.target.value })} />
          <input className={inputCls} placeholder="Erstattungsbetrag €" value={orderAction.amount} onChange={(e) => setOrderAction({ ...orderAction, amount: e.target.value })} />
          <input className={inputCls} placeholder="Grund" value={orderAction.reason} onChange={(e) => setOrderAction({ ...orderAction, reason: e.target.value })} />
        </div>
        <button className={btnCls} onClick={() => run(
          () => refundAdminOrder(orderAction.orderId, orderAction.amount, orderAction.reason),
          'Erstattung ausgeführt.')}>Erstatten (Finance)</button>
        <div className="grid sm:grid-cols-3 gap-2 mt-4 mb-2">
          <select className={inputCls} value={orderAction.carrier} onChange={(e) => setOrderAction({ ...orderAction, carrier: e.target.value })}>
            <option value="dhl">DHL</option><option value="dpd">DPD</option>
            <option value="hermes">Hermes</option><option value="ups">UPS</option><option value="gls">GLS</option>
          </select>
          <input className={inputCls} placeholder="Echte Sendungsnummer" value={orderAction.tracking} onChange={(e) => setOrderAction({ ...orderAction, tracking: e.target.value })} />
          <button className={btnCls} onClick={() => run(
            () => shipAdminOrder(orderAction.orderId, orderAction.carrier, orderAction.tracking),
            'Als versendet markiert, Kunde benachrichtigt (falls E-Mail konfiguriert).')}>Versand eintragen</button>
        </div>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="font-bold text-white mb-1">Newsletter & Kampagnen</h3>
        <p className="text-xs text-slate-400 mb-3">
          E-Mail-Versand (cPanel SMTP): {campaigns?.email_configured ? 'konfiguriert' : 'nicht konfiguriert – Versand deaktiviert'}
          {subscribers && <> · Bestätigt: {subscribers.counts?.confirmed ?? 0} · Ausstehend: {subscribers.counts?.pending ?? 0} · Abgemeldet: {subscribers.counts?.unsubscribed ?? 0}</>}
        </p>
        <div className="grid gap-2 mb-3">
          <input className={inputCls} placeholder="Betreff" value={campaignForm.subject} onChange={(e) => setCampaignForm({ ...campaignForm, subject: e.target.value })} />
          <textarea className={inputCls} rows={4} placeholder="HTML-Inhalt" value={campaignForm.html_body} onChange={(e) => setCampaignForm({ ...campaignForm, html_body: e.target.value })} />
          <div className="grid sm:grid-cols-3 gap-2">
            <input className={inputCls} placeholder="Gutscheincode (optional)" value={campaignForm.coupon_code} onChange={(e) => setCampaignForm({ ...campaignForm, coupon_code: e.target.value })} />
            <input className={inputCls} type="datetime-local" value={campaignForm.scheduled_at} onChange={(e) => setCampaignForm({ ...campaignForm, scheduled_at: e.target.value })} />
            <button className={btnCls} onClick={() => run(async () => {
              const res = await apiFetch(`${API_BASE}/intern/campaigns/`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...campaignForm, scheduled_at: campaignForm.scheduled_at ? new Date(campaignForm.scheduled_at).toISOString() : null }),
              });
              const data = await res.json().catch(() => null);
              if (!res.ok) throw new Error(data?.error || 'Erstellen fehlgeschlagen.');
            }, 'Kampagne erstellt.')}>Kampagne erstellen</button>
          </div>
        </div>
        <ul className="text-sm text-slate-300 space-y-2">
          {(campaigns?.campaigns || []).map((c: any) => (
            <li key={c.id} className="flex flex-wrap items-center gap-2 border-b border-slate-800 py-2">
              <span className="flex-1"><strong>{c.subject}</strong> · {c.status} · Empfänger: {c.audience} · gesendet: {c.sent}</span>
              <button className="text-blue-300" onClick={() => run(() => campaignAction(c.id, 'preview'), 'Vorschau OK.')}>Vorschau</button>
              <button className="text-blue-300" onClick={() => run(() => campaignAction(c.id, 'test'), 'Test-E-Mail gesendet.')}>Test an mich</button>
              <button className="text-green-300 font-bold" onClick={() => run(() => campaignAction(c.id, 'send'), 'Kampagne gesendet.')}>Senden</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="font-bold text-white mb-3">Admin-Sicherheit (MFA & Rollen)</h3>
        <p className="text-sm text-slate-300 mb-3">
          Rolle: {mfa?.role || '—'} · Rechte: {(mfa?.scopes || []).join(', ') || 'keine'} · MFA: {mfa?.totp_enabled ? 'aktiv' : 'nicht aktiv'}
        </p>
        {!mfa?.totp_enabled && (
          <div className="flex flex-wrap gap-2 mb-3">
            <button className={btnCls} onClick={() => run(async () => {
              const res = await adminMfaAction('enroll');
              setMfaSecret(res.secret);
            }, 'Secret erstellt – in Authenticator-App eintragen, dann Code bestätigen.')}>MFA einrichten</button>
            {mfaSecret && <code className="bg-slate-800 rounded px-3 py-2 text-amber-300">{mfaSecret}</code>}
            <input className={`${inputCls} max-w-[160px]`} placeholder="6-stelliger Code" value={mfaCode} onChange={(e) => setMfaCode(e.target.value)} />
            <button className={btnCls} onClick={() => run(() => adminMfaAction('confirm', mfaCode), 'MFA aktiv. Bitte neu anmelden.')}>Bestätigen</button>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <input className={`${inputCls} max-w-[260px]`} placeholder="Admin-E-Mail" value={roleForm.email} onChange={(e) => setRoleForm({ ...roleForm, email: e.target.value })} />
          <select className={`${inputCls} max-w-[180px]`} value={roleForm.role} onChange={(e) => setRoleForm({ ...roleForm, role: e.target.value })}>
            <option value="support">Support</option><option value="catalogue">Katalog</option>
            <option value="operations">Operations</option><option value="finance">Finance</option>
            <option value="">Keine Rolle</option>
          </select>
          <button className={btnCls} onClick={() => run(() => assignAdminRole(roleForm.email, roleForm.role), 'Rolle zugewiesen.')}>Rolle zuweisen (Superuser)</button>
        </div>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="font-bold text-white mb-3">Audit-Log</h3>
        <ul className="text-xs text-slate-300 space-y-1 max-h-64 overflow-y-auto">
          {audit.map((e) => (
            <li key={e.id} className="border-b border-slate-800 py-1">
              {new Date(e.created_at).toLocaleString('de-DE')} · {e.actor} · <strong>{e.action}</strong> · {e.target_type} {e.target_id}
            </li>
          ))}
          {audit.length === 0 && <li className="text-slate-500">Keine Einträge (oder keine Berechtigung).</li>}
        </ul>
      </section>
    </div>
  );
};
