import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { API_BASE, apiFetch } from '../services/apiConfig';

export const NewsletterAction = () => {
  const [params] = useSearchParams();
  const location = useLocation();
  const isConfirm = location.pathname.includes('confirm');
  const [state, setState] = useState<'loading' | 'done' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = params.get('token') || '';
    apiFetch(`${API_BASE}/newsletter/${isConfirm ? 'confirm' : 'unsubscribe'}/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    }).then(async (res) => {
      const data = await res.json().catch(() => null);
      if (res.ok) { setState('done'); setMessage(data?.message || 'Erledigt.'); }
      else { setState('error'); setMessage(data?.error || 'Link ungültig oder abgelaufen.'); }
    }).catch(() => { setState('error'); setMessage('Server nicht erreichbar.'); });
  }, [isConfirm, params]);

  return (
    <div className="container-custom py-16 text-center max-w-lg">
      <h1 className="text-2xl font-bold text-navy-900 mb-3">
        {isConfirm ? 'Newsletter-Anmeldung' : 'Newsletter-Abmeldung'}
      </h1>
      <p className={state === 'error' ? 'text-red-600' : 'text-neutral-600'}>
        {state === 'loading' ? 'Wird verarbeitet…' : message}
      </p>
      <Link to="/" className="btn-primary inline-block px-6 py-3 mt-6">Zum Shop</Link>
    </div>
  );
};
