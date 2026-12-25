import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Truck } from 'lucide-react';
import { fetchTracking, cancelOrder, type TrackingInfo } from '../services/ordersApi';
import { trackingLabel } from '../lib/commerce';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Ausstehend', pending_payment: 'Zahlung ausstehend',
  confirmed: 'Bestätigt', processing: 'In Bearbeitung',
  shipped: 'Versendet', delivered: 'Zugestellt', cancelled: 'Storniert',
};

export const OrderTracking = () => {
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
    else setError('Keine passende Bestellung gefunden. Bitte nutzen Sie den Link aus Ihrer Bestellbestätigung oder melden Sie sich an.');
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
    if (res.success) { setMessage('Ihre Bestellung wurde storniert.'); void load(info.id); }
    else setError(res.error || 'Stornierung nicht möglich.');
  };

  return (
    <div className="container-custom py-12 max-w-2xl">
      <h1 className="text-2xl font-bold text-navy-900 mb-2 flex items-center gap-2">
        <PackageSearch /> Bestellung verfolgen
      </h1>
      <p className="text-neutral-500 mb-6 text-sm">
        Aus Datenschutzgründen ist der Status nur über den persönlichen Link aus Ihrer
        Bestellbestätigung oder in Ihrem Kundenkonto einsehbar.
      </p>
      <form className="flex gap-2 mb-6" onSubmit={(e) => { e.preventDefault(); void load(orderId); }}>
        <input value={orderId} onChange={(e) => setOrderId(e.target.value)}
          placeholder="Bestellnummer (z. B. TS-…)"
          className="flex-1 border border-neutral-300 rounded-lg p-3 text-sm focus:border-electric-500 outline-none" />
        <button className="btn-primary px-5" disabled={loading}>{loading ? '…' : 'Anzeigen'}</button>
      </form>
      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-4 mb-4">{error}</p>}
      {message && <p className="text-green-700 bg-green-50 border border-green-200 rounded-lg p-4 mb-4">{message}</p>}
      {info && (
        <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
          <div className="flex justify-between">
            <span className="text-neutral-500">Bestellung</span>
            <span className="font-bold">{info.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Status</span>
            <span className="font-semibold">{STATUS_LABELS[info.status] || info.status}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-neutral-500 flex items-center gap-1"><Truck size={16} /> Versand</span>
            <span className="font-semibold">{trackingLabel(info)}</span>
          </div>
          {info.tracking_url && (
            <a href={info.tracking_url} target="_blank" rel="noreferrer"
              className="text-electric-600 hover:underline text-sm font-medium">
              Sendung beim Versanddienstleister verfolgen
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
              Bestellung stornieren
            </button>
          )}
        </div>
      )}
    </div>
  );
};
