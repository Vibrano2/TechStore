import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { API_BASE, apiFetch } from '../services/apiConfig';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/formatPrice';

interface SpecRow { group: string; name: string; values: Record<string, string | null> }
interface CompareData { products: any[]; spec_rows: SpecRow[] }

export const Compare = () => {
  const [params] = useSearchParams();
  const { compareIds, toggleCompare, clearCompare, addToCart } = useShop();
  const ids = (params.get('ids')?.split(',').filter(Boolean) || compareIds).slice(0, 4);
  const [data, setData] = useState<CompareData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const key = ids.join(',');

  useEffect(() => {
    if (ids.length < 2) { setData(null); return; }
    let alive = true;
    setLoading(true); setError('');
    apiFetch(`${API_BASE}/products/compare/?ids=${encodeURIComponent(key)}`)
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!alive) return;
        if (!res.ok) { setError(body?.error || 'Vergleich nicht verfügbar.'); setData(null); }
        else setData(body);
      })
      .catch(() => { if (alive) setError('Vergleich derzeit nicht erreichbar.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (ids.length < 2) {
    return (
      <div className="container-custom py-16 text-center">
        <Scale className="mx-auto mb-4 text-neutral-400" size={40} />
        <h1 className="text-2xl font-bold text-navy-900 mb-2">Produktvergleich</h1>
        <p className="text-neutral-500 mb-6">Wählen Sie 2 bis 4 Produkte über „Vergleichen“ auf den Produktkarten aus.</p>
        <Link to="/" className="btn-primary px-6 py-3">Produkte entdecken</Link>
      </div>
    );
  }

  return (
    <div className="container-custom py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Produktvergleich</h1>
        <button onClick={clearCompare} className="text-sm text-neutral-500 hover:text-electric-600">Auswahl löschen</button>
      </div>
      {loading && <p className="text-neutral-500">Wird geladen…</p>}
      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">{error}</p>}
      {data && (
        <div className="overflow-x-auto bg-white border border-neutral-200 rounded-xl">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-neutral-200">
                <th className="text-left p-4 w-48 text-neutral-500 font-medium">Merkmal</th>
                {data.products.map((p) => (
                  <th key={p.id} className="text-left p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <Link to={`/product/${p.slug}`} className="font-bold text-navy-900 hover:text-electric-600">{p.name}</Link>
                      <button aria-label="Entfernen" onClick={() => toggleCompare(p.id)} className="text-neutral-400 hover:text-red-500"><X size={16} /></button>
                    </div>
                    <div className="text-neutral-500 font-normal">{p.brand}</div>
                    <div className="text-lg font-bold text-navy-900 mt-1">{formatPrice(Number(p.price))}</div>
                    <div className="font-normal text-xs mt-1">{Number(p.stock) > 0 ? 'Auf Lager' : 'Derzeit ausverkauft'}</div>
                    <button disabled={Number(p.stock) <= 0}
                      onClick={() => addToCart({ ...p, price: Number(p.price), images: p.images || [], specifications: {}, badges: [] } as any, 1)}
                      className="btn-primary px-4 py-2 mt-3 text-xs disabled:opacity-50">In den Warenkorb</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.spec_rows.length === 0 && (
                <tr><td colSpan={data.products.length + 1} className="p-4 text-neutral-500">
                  Für diese Produkte sind keine technischen Daten hinterlegt.
                </td></tr>
              )}
              {data.spec_rows.map((row) => (
                <tr key={`${row.group}-${row.name}`} className="border-b border-neutral-100">
                  <td className="p-4 text-neutral-500">{row.name}</td>
                  {data.products.map((p) => (
                    <td key={p.id} className="p-4">
                      {row.values[p.id] ?? <span className="text-neutral-400">Nicht angegeben</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
