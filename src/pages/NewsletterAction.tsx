import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { API_BASE, apiFetch } from '../services/apiConfig';
import { useShop } from '../context/ShopContext';

export const NewsletterAction = () => {
  const { t } = useShop();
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
      if (res.ok) { setState('done'); setMessage(data?.message || t('newsActionDone')); }
      else { setState('error'); setMessage(data?.error || t('newsActionInvalid')); }
    }).catch(() => { setState('error'); setMessage(t('newsActionServerDown')); });
  }, [isConfirm, params]); // eslint-disable-line react-hooks/exhaustive-deps -- t identity changes each render; fallback strings only

  return (
    <div className="container-custom py-16 text-center max-w-lg">
      <h1 className="text-2xl font-bold text-navy-900 mb-3">
        {isConfirm ? t('newsActionConfirmTitle') : t('newsActionUnsubscribeTitle')}
      </h1>
      <p className={state === 'error' ? 'text-red-600' : 'text-neutral-600'}>
        {state === 'loading' ? t('newsActionProcessing') : message}
      </p>
      <Link to="/" className="btn-primary inline-block px-6 py-3 mt-6">{t('newsActionToShop')}</Link>
    </div>
  );
};
