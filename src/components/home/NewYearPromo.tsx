import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Timer } from 'lucide-react';
import { formatPrice } from '../../utils/formatPrice';
import type { Product } from '../../types';
import { isPromoEligible } from '../../lib/homeCatalogue';

// New Year campaign end: 1 Jan 2027, 23:59 Europe/Berlin (CET, UTC+1).
// Change this constant to run the promo again. After this moment the
// whole section hides itself, so no expired promo stays on the homepage.
export const NEW_YEAR_PROMO_END = new Date('2027-01-01T23:59:59+01:00');

interface CategoryLink {
  id: string;
  name: string;
  image: string;
}

interface Props {
  products: Product[];
  categories: CategoryLink[];
  t: (key: string) => string;
}

function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const diff = Math.max(0, target.getTime() - now);
  return {
    ended: diff <= 0,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1_000) % 60,
  };
}

// Festive confetti and firework bursts, pure SVG, no external images.
const Confetti = () => (
  <svg className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1200 320">
    {[
      [60, 40, '#F59E0B'], [150, 90, '#DC2626'], [240, 30, '#38BDF8'], [340, 110, '#FBBF24'],
      [470, 45, '#F87171'], [590, 95, '#F59E0B'], [700, 35, '#7DD3FC'], [820, 105, '#FBBF24'],
      [930, 50, '#DC2626'], [1040, 90, '#38BDF8'], [1140, 40, '#F59E0B'], [110, 210, '#7DD3FC'],
      [300, 250, '#F87171'], [520, 230, '#FBBF24'], [760, 260, '#F59E0B'], [980, 220, '#F87171'],
      [1120, 250, '#FBBF24'], [430, 160, '#38BDF8'], [880, 170, '#F59E0B'],
    ].map(([cx, cy, fill], i) => (
      <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 5 : 3.5} fill={fill as string} opacity="0.85" />
    ))}
    {[[180, 60], [640, 55], [1080, 70], [420, 270], [900, 280]].map(([cx, cy], i) => (
      <g key={`burst-${i}`} stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" opacity="0.9">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <line
              key={deg}
              x1={(cx as number) + Math.cos(rad) * 8}
              y1={(cy as number) + Math.sin(rad) * 8}
              x2={(cx as number) + Math.cos(rad) * 22}
              y2={(cy as number) + Math.sin(rad) * 22}
            />
          );
        })}
        <circle cx={cx} cy={cy} r="3" fill="#FDE68A" stroke="none" />
      </g>
    ))}
  </svg>
);

export const NewYearPromo = ({ products, categories, t }: Props) => {
  const { ended, days, hours, minutes, seconds } = useCountdown(NEW_YEAR_PROMO_END);

  // Promo rail: one product per category first, then fill, max 12.
  const promoProducts = useMemo(() => {
    const seen = new Set<string>();
    const picked: Product[] = [];
    for (const p of products) {
      if (!seen.has(p.category)) {
        seen.add(p.category);
        picked.push(p);
      }
    }
    for (const p of products) {
      if (picked.length >= 12) break;
      if (!picked.includes(p)) picked.push(p);
    }
    return picked.slice(0, 12);
  }, [products]);

  if (ended) return null;

  const units = [
    { value: days, label: t('nyDays') },
    { value: hours, label: t('nyHours') },
    { value: minutes, label: t('nyMinutes') },
    { value: seconds, label: t('nySeconds') },
  ];

  return (
    <section aria-label={t('nyTitle')} className="bg-white">
      {/* Festive banner */}
      <div className="relative overflow-hidden bg-[#0B1F33]">
        <Confetti />
        <div className="container-custom relative z-10 py-8 md:py-12 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/50 bg-amber-400/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-amber-300">
            <Sparkles size={14} aria-hidden="true" />
            <span>{t('nyBadge')}</span>
          </div>
          <h2 className="mt-4 text-4xl md:text-6xl font-extrabold tracking-tight text-white">
            {t('nyTitle')} <span className="text-amber-400">2027</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm md:text-base text-neutral-300">{t('nySubtitle')}</p>

          <div className="mt-6 flex items-center justify-center gap-2 text-amber-300">
            <Timer size={16} aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wide">{t('nyCountdownLabel')}</span>
          </div>
          <div className="mt-2 flex items-stretch justify-center gap-2" role="timer" aria-label={t('nyCountdownLabel')}>
            {units.map((u) => (
              <div key={u.label} className="min-w-[64px] rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm border border-white/15">
                <div className="text-2xl font-extrabold tabular-nums text-white">{String(u.value).padStart(2, '0')}</div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-neutral-300">{u.label}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-neutral-400">{t('nyEnds')}</p>
          <Link
            to="/category/all"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#DC2626] px-7 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-[#B91C1C]"
          >
            {t('nyCta')} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Promo rail, AliExpress style, brand colours */}
      {promoProducts.length > 0 && (
        <div className="container-custom py-6 md:py-8">
          <div className="overflow-hidden rounded-3xl bg-[#DC2626] p-4 md:p-6">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h3 className="text-xl md:text-2xl font-extrabold text-white">{t('nyRailTitle')}</h3>
                <p className="text-xs md:text-sm text-red-100">{t('nyRailSubtitle')}</p>
              </div>
              <Link to="/category/all" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-white hover:underline">
                {t('viewAll')} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x">
              {promoProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.slug}`}
                  className="group w-[150px] shrink-0 snap-start overflow-hidden rounded-2xl bg-white sm:w-[180px]"
                >
                  <div className="relative flex h-[130px] items-center justify-center bg-neutral-50 p-2 sm:h-[150px]">
                    <img
                      src={product.images[1] || product.images[0]}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      width="150"
                      height="130"
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    {isPromoEligible(product) && (
                      <span className="absolute left-2 top-2 rounded bg-[#0B1F33] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
                        {t('nyDealBadge')}
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <div className="line-clamp-2 min-h-[36px] text-[13px] font-medium leading-snug text-navy-900">{product.name}</div>
                    <div className={`mt-1 text-base font-extrabold ${isPromoEligible(product) ? 'text-[#DC2626]' : 'text-navy-900'}`}>{formatPrice(product.price)}</div>
                    <div className="text-[11px] text-neutral-500">
                      {product.stock > 0 ? t('inStock') : t('outOfStock')}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Category icon row */}
          <h3 className="mt-8 text-lg font-bold text-navy-900">{t('nyCategoryTitle')}</h3>
          <div className="mt-3 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className="flex w-[96px] shrink-0 flex-col items-center gap-2 rounded-2xl border border-[#E3E8EF] bg-white p-3 transition-all hover:border-[#B8CEF5] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
              >
                <img src={cat.image} alt={cat.name} loading="lazy" decoding="async" width="56" height="56" className="h-14 w-14 object-contain" />
                <span className="text-center text-xs font-medium leading-tight text-navy-900">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
