import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Truck } from 'lucide-react';
import { useSEO } from '../utils/useSEO';
import { useShop } from '../context/ShopContext';
import { fetchStoreConfig, type StoreConfig } from '../services/ordersApi';
import { formatPrice } from '../utils/formatPrice';

// Shipping costs page (audit L4: PDP linked to a dead /shipping route).
// Values come from the backend store-config endpoint, the same source
// checkout uses. If it cannot be loaded, no prices are invented: the
// page says so and points at checkout/AGB instead.
export const Shipping: React.FC = () => {
  const { t } = useShop();
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useSEO({
    title: 'Versand & Versandkosten',
    description: 'Versandkosten und kostenlose Lieferung innerhalb Deutschlands bei TechnikWelt.',
    canonical: '/shipping',
  });

  useEffect(() => {
    let alive = true;
    fetchStoreConfig().then((cfg) => {
      if (!alive) return;
      if (cfg && Number.isFinite(cfg.standardShipping)) {
        setConfig(cfg);
        setState('ready');
      } else {
        setState('error');
      }
    });
    return () => { alive = false; };
  }, []);

  return (
    <div className="container-custom py-10 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-electric-500 transition-colors">
          <ArrowLeft size={14} /> {t('back')}
        </Link>
      </div>
      <div className="bg-white rounded-2xl border border-neutral-200 p-8 sm:p-10 shadow-xs space-y-6">
        <h1 className="text-3xl font-extrabold text-navy-900 tracking-tight flex items-center gap-3">
          <Truck size={28} className="text-electric-500" /> {t('shippingPageTitle')}
        </h1>

        {state === 'loading' && (
          <p className="text-sm text-neutral-500">Versandkosten werden geladen …</p>
        )}

        {state === 'error' && (
          <p className="text-sm text-neutral-600 leading-relaxed">
            Die aktuellen Versandkosten können derzeit nicht geladen werden. Die
            verbindlichen Kosten werden vor Abschluss der Bestellung im Checkout
            angezeigt; die Regelungen finden Sie in unseren{' '}
            <Link to="/agb" className="text-electric-600 font-semibold underline">AGB</Link>.
          </p>
        )}

        {state === 'ready' && config && (
          <>
            <ul className="text-sm text-neutral-700 space-y-3 leading-relaxed">
              <li className="flex justify-between border-b border-neutral-100 pb-3">
                <span>Standardversand (Deutschland)</span>
                <span className="font-semibold text-navy-900">{formatPrice(config.standardShipping)}</span>
              </li>
              <li className="flex justify-between border-b border-neutral-100 pb-3">
                <span>Kostenloser Standardversand ab Bestellwert</span>
                <span className="font-semibold text-navy-900">{formatPrice(config.freeShippingThreshold)}</span>
              </li>
              <li className="flex justify-between border-b border-neutral-100 pb-3">
                <span>Expressversand</span>
                <span className="font-semibold text-navy-900">{formatPrice(config.expressShipping)}</span>
              </li>
            </ul>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Alle Preise inkl. gesetzlicher MwSt. Die im Checkout angezeigten
              Versandkosten sind verbindlich; siehe auch{' '}
              <Link to="/agb" className="text-electric-600 font-semibold underline">AGB § 3</Link>{' '}
              und die{' '}
              <Link to="/widerruf" className="text-electric-600 font-semibold underline">Widerrufsbelehrung</Link>.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
