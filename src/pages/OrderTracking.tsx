import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Truck } from 'lucide-react';
import { fetchTracking, cancelOrder, type TrackingInfo } from '../services/ordersApi';
import { useShop } from '../context/ShopContext';

const STATUS_KEYS: Record<string, string> = {
  pending: 'trackStatusPending', pending_payment: 'trackStatusPendingPayment',
  confirmed: 'trackStatusConfirmed', processing: 'trackStatusProcessing',
  shipped: 'trackStatusShipped', delivered: 'trackStatusDelivered', cancelled: 'trackStatusCancelled',
};

export const OrderTracking = () => {
  const { t } = useShop();
  const [params] = useSearchParams();
  const [orderId, setOrderId] = useState(params.get('order_id') || '');
  const guestToken = params.get('guest_token');
  const [info, setInfo] = useState<TrackingInfo | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const load = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true); setError(''); setInfo(null);
    const result = await fetchTracking(id.trim(), guestToken);
    if (result) setInfo(result);
    else setError(t('trackNotFound'));
    setLoading(false);
  };

  useEffect(() => {
    const id = params.get('order_id');
    if (id) void load(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = async () => {
    if (!info) return;
    const res = await cancelOrder(info.id);
    if (res.success) { setMessage(t('trackCancelledMsg')); void load(info.id); }
    else setError(res.error || t('trackCancelImpossible'));
  };

  return (
    <div className="container-custom py-12 max-w-2xl">
      <h1 className="text-2xl font-bold text-navy-900 mb-2 flex items-center gap-2">
        <PackageSearch /> {t('trackTitle')}
      </h1>
      <p className="text-neutral-500 mb-6 text-sm">
        {t('trackIntro')}
      </p>
      <form className="flex gap-2 mb-6" onSubmit={(e) => { e.preventDefault(); void load(orderId); }}>
        <input value={orderId} onChange={(e) => setOrderId(e.target.value)}
          placeholder={t('trackOrderPlaceholder')}
          className="flex-1 border border-neutral-300 rounded-lg p-3 text-sm focus:border-electric-500 outline-none" />
        <button className="btn-primary px-5" disabled={loading}>{loading ? '…' : t('trackShow')}</button>
      </form>
      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-4 mb-4">{error}</p>}
      {message && <p className="text-green-700 bg-green-50 border border-green-200 rounded-lg p-4 mb-4">{message}</p>}
      {info && (
        <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
          <div className="flex justify-between">
            <span className="text-neutral-500">{t('trackOrderLabel')}</span>
            <span className="font-bold">{info.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">{t('miscStatus')}</span>
            <span className="font-semibold">{STATUS_KEYS[info.status] ? t(STATUS_KEYS[info.status]) : info.status}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-neutral-500 flex items-center gap-1"><Truck size={16} /> {t('trackShippingLabel')}</span>
            <span className="font-semibold">{info.tracking_number && info.carrier ? `${info.carrier.toUpperCase()} · ${info.tracking_number}` : info.status === 'shipped' ? t('trackShippedNoNumber') : info.status === 'cancelled' ? t('trackStatusCancelled') : info.status === 'delivered' ? t('trackStatusDelivered') : t('trackNotShipped')}</span>
          </div>
          {info.tracking_url && (
            <a href={info.tracking_url} target="_blank" rel="noreferrer"
              className="text-electric-600 hover:underline text-sm font-medium">
              {t('trackCarrierLink')}
            </a>
          )}
          <ul className="border-t border-neutral-100 pt-3 space-y-1 text-sm">
            {info.items.map((item, i) => (
              <li key={i} className="flex justify-between">
                <span>{item.product_name}</span><span>× {item.quantity}</span>
              </li>
            ))}
          </ul>
          {info.can_cancel && (
            <button onClick={handleCancel}
              className="border border-red-300 text-red-600 rounded-lg px-4 py-2 text-sm font-semibold hover:bg-red-50">
              {t('trackCancelOrder')}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
