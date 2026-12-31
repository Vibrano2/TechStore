import { formatPrice } from '../utils/formatPrice';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../services/catalogueApi';
import { ShoppingCart, Star, Heart, ArrowRight, ShieldCheck, Truck, RefreshCw, Zap } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useSEO } from '../utils/useSEO';
import { NewYearPromo } from '../components/home/NewYearPromo';
import type { Product } from '../types';
import {
  buildCategoryTiles,
  buildHeroProducts,
  buildHomeSections,
  buildTechSection,
  isPromoEligible,
} from '../lib/homeCatalogue';

export const Home = () => {
  const { addToCart, addToWishlist, removeFromWishlist, wishlist, t } = useShop();
  const { products, status: catalogueStatus } = useProducts();

  useSEO({
    title: t('homeSeoTitle'),
    description: t('homeSeoDescription'),
    canonical: '/',
  });

  // Mixed catalogue order: Wellness, gifts for couples, beauty,
  // jewellery and home lead. Electric/tech follows, it no longer
  // fills the hero, tiles and first shelves on its own.
  const categoryTiles = useMemo(() => buildCategoryTiles(products), [products]);
  const sections = useMemo(() => buildHomeSections(products, 8), [products]);
  const techProducts = useMemo(() => buildTechSection(products, 8), [products]);
  const heroProducts = useMemo(() => buildHeroProducts(products), [products]);
  const heroLead = heroProducts[0];

  // Deals only where a real discount exists on a buyable product.
  const deals = useMemo(
    () => products.filter(isPromoEligible)
      .sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0))
      .slice(0, 8),
    [products],
  );
  const newArrivals = useMemo(() => products.filter((p) => p.isNew).slice(0, 8), [products]);

  const renderCard = (product: Product) => {
    const wishlisted = wishlist.some((w) => w.id === product.id);
    return (
      <div
        key={product.id}
        className="border border-[#E3E8EF] rounded-2xl p-3.5 sm:p-5 flex flex-col hover:border-electric-500 hover:shadow-[0_10px_30px_rgba(15,91,216,0.08)] transition-all duration-300 bg-white relative group h-full"
      >
        {isPromoEligible(product) && (
          <span className="absolute top-4 left-4 z-10 bg-status-error text-white text-[11px] font-bold px-2.5 py-0.5 rounded shadow-xs">
            -{product.discountPercentage}%
          </span>
        )}
        <button
          className="absolute top-4 right-4 z-10 text-neutral-400 hover:text-status-error transition-colors p-1 rounded-full hover:bg-neutral-50 cursor-pointer"
          onClick={(e) => {
            e.preventDefault();
            if (wishlisted) removeFromWishlist(product.id);
            else addToWishlist(product);
          }}
          aria-label={wishlisted ? t('removeFromWishlist') : t('addToWishlist')}
        >
          <Heart size={20} className={wishlisted ? 'fill-status-error text-status-error' : ''} />
        </button>
        <Link to={`/product/${product.slug}`} className="mb-4 h-[160px] sm:h-[200px] w-full flex items-center justify-center overflow-hidden bg-neutral-50/50 rounded-xl p-3">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width="200"
            height="180"
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        <Link to={`/product/${product.slug}`} className="flex flex-col flex-1">
          <div className="text-xs text-neutral-500 mb-1 font-medium">{product.brand}</div>
          <h3 className="font-semibold text-navy-900 mb-2 line-clamp-2 min-h-[44px] leading-snug text-sm group-hover:text-electric-500 transition-colors">
            {product.name}
          </h3>
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-1.5 mb-3">
              <div className="flex text-yellow-400">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} size={13} className={i <= Math.round(product.rating) ? 'fill-current' : 'text-neutral-200 fill-current'} />
                ))}
              </div>
              <span className="text-xs text-neutral-500 font-medium">({product.reviewCount})</span>
            </div>
          )}
          <div className="mt-auto flex flex-col items-start gap-1">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-navy-900">{formatPrice(product.price)}</span>
              {isPromoEligible(product) && product.originalPrice && (
                <span className="text-xs text-neutral-400 line-through">{formatPrice(product.originalPrice)}</span>
              )}
            </div>
            <span className={`text-xs font-medium flex items-center gap-1.5 mt-0.5 ${product.stock > 0 ? 'text-status-success' : 'text-neutral-500'}`}>
              <span className={`w-2 h-2 rounded-full inline-block ${product.stock > 0 ? 'bg-status-success' : 'bg-neutral-300'}`}></span>
              {product.stock > 0 ? t('inStock') : t('outOfStock')}
            </span>
          </div>
        </Link>
        <div className="mt-4 pt-3 border-t border-neutral-100">
          <button
            onClick={(e) => {
              e.preventDefault();
              addToCart(product, 1);
            }}
            disabled={product.stock <= 0}
            className="w-full bg-electric-500 hover:bg-electric-600 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
          >
            <ShoppingCart size={16} />
            <span>{product.stock > 0 ? t('addToCart') : t('outOfStock')}</span>
          </button>
        </div>
      </div>
    );
  };

  const renderSection = (
    title: string,
    subtitle: string,
    slug: string,
    items: Product[],
    tinted = false,
  ) => items.length === 0 ? null : (
    <section key={slug} className={`py-10 sm:py-12 border-t border-neutral-100 ${tinted ? 'bg-[#F8FAFC]' : 'bg-white'}`}>
      <div className="container-custom">
        <div className="flex justify-between items-end gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-navy-900">{title}</h2>
            <p className="text-sm text-neutral-500 mt-1">{subtitle}</p>
          </div>
          <Link to={`/category/${slug}`} className="text-electric-500 font-medium hover:underline flex items-center gap-1 text-sm shrink-0">
            {t('viewAll')} <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
          {items.map(renderCard)}
        </div>
      </div>
    </section>
  );

  return (
    <div className="flex-1 bg-white">
      {catalogueStatus === 'loading' && products.length === 0 && (
        <div className="container-custom py-10 text-center" role="status">
          <p className="text-neutral-600 font-medium">{t('catalogueLoading')}</p>
        </div>
      )}
      {catalogueStatus !== 'loading' && products.length === 0 && (
        <div className="container-custom py-10 text-center">
          <p className="text-neutral-600 font-medium">
            {catalogueStatus === 'error' ? t('catalogueError') : t('catalogueEmpty')}
          </p>
        </div>
      )}

      {/* Hero: wellness and gifts lead, not only electric products */}
      <section className="bg-[#F6F8FB] relative overflow-hidden">
        <div className="container-custom py-8 md:py-14 grid md:grid-cols-2 gap-6 md:gap-8 items-center relative z-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 bg-amber-500/15 text-amber-900 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-4 border border-amber-500/30">
              <span className="flex h-2.5 w-3.5 rounded-xs overflow-hidden border border-neutral-300">
                <span className="h-full w-1/3 bg-[#111827]"></span>
                <span className="h-full w-1/3 bg-[#DC2626]"></span>
                <span className="h-full w-1/3 bg-[#F59E0B]"></span>
              </span>
              <span>{t('heroMixedBadge')}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-bold text-navy-900 leading-[1.15] mb-4 md:mb-6 tracking-tight">
              {t('heroMixedTitle')}
            </h1>
            <p className="text-base md:text-lg text-neutral-600 mb-6 md:mb-8 max-w-md leading-relaxed">
              {t('heroMixedSubtitle')}
            </p>
            <div className="flex flex-wrap gap-3 md:gap-4 items-center">
              <Link to="/category/wellness" className="bg-electric-500 text-white px-6 md:px-8 py-3.5 rounded-xl font-semibold hover:bg-electric-600 transition-colors shadow-sm">
                {t('shopWellness')}
              </Link>
              <Link to="/category/geschenke-fuer-paare" className="bg-white text-navy-900 border border-neutral-300 px-6 md:px-8 py-3.5 rounded-xl font-semibold hover:bg-neutral-50 transition-colors shadow-sm">
                {t('shopCouples')}
              </Link>
            </div>
            <div className="mt-6 md:mt-8 pt-5 md:pt-6 border-t border-neutral-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-neutral-600 font-medium">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-status-success flex-shrink-0" />
                <span>{t('trustWarranty24')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck size={16} className="text-status-success flex-shrink-0" />
                <span>{t('trustFreeShipping50')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-status-success flex-shrink-0" />
                <span>{t('trustDeliveryTime')}</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw size={16} className="text-status-success flex-shrink-0" />
                <span>{t('returnPolicy')}</span>
              </div>
            </div>
          </div>

          {heroProducts.length > 0 && (
            <div className="relative w-full">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-[520px] mx-auto">
                {heroProducts.map((product, index) => (
                  <Link
                    key={product.id}
                    to={`/product/${product.slug}`}
                    className={`group overflow-hidden rounded-2xl border border-[#E3E8EF] bg-white shadow-sm hover:border-electric-500 transition-colors ${index === 0 ? 'row-span-2' : ''}`}
                  >
                    <div className={`flex items-center justify-center bg-neutral-50 p-3 ${index === 0 ? 'h-[240px] sm:h-[330px]' : 'h-[112px] sm:h-[156px]'}`}>
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        fetchPriority={index === 0 ? 'high' : undefined}
                        decoding="async"
                        width="260"
                        height="260"
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3">
                      <div className="line-clamp-1 text-[13px] font-semibold text-navy-900">{product.name}</div>
                      <div className="text-sm font-bold text-electric-600">{formatPrice(product.price)}</div>
                    </div>
                  </Link>
                ))}
              </div>
              {heroLead && (
                <Link
                  to={`/product/${heroLead.slug}`}
                  className="mt-3 bg-white border border-[#E3E8EF] px-3.5 py-2 rounded-xl shadow-sm hover:border-electric-500 transition-all flex items-center gap-2.5 text-xs text-navy-900 font-semibold group max-w-[520px] mx-auto"
                >
                  <span className="w-2 h-2 rounded-full bg-status-success"></span>
                  <span>{t('highlightPill').replace('{product}', heroLead.name).replace('{price}', formatPrice(heroLead.price))}</span>
                  <ArrowRight size={13} className="text-electric-500 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Category tiles from the real catalogue, wellness first */}
      {categoryTiles.length > 0 && (
        <section className="py-10 sm:py-12 border-t border-neutral-100">
          <div className="container-custom">
            <div className="flex justify-between items-end gap-4 mb-6 sm:mb-8">
              <div>
                <h2 className="text-2xl font-bold text-navy-900">{t('mixedCategoriesTitle')}</h2>
                <p className="text-sm text-neutral-500 mt-1">{t('mixedCategoriesSubtitle')}</p>
              </div>
              <Link to="/category/all" className="text-electric-500 font-medium hover:underline flex items-center gap-1 text-sm shrink-0">
                {t('viewAll')} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-5">
              {categoryTiles.slice(0, 12).map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="flex flex-col bg-white border border-[#E3E8EF] rounded-[20px] hover:border-[#B8CEF5] hover:-translate-y-[3px] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all duration-200 group overflow-hidden"
                >
                  <div className="h-[120px] sm:h-[140px] w-full flex items-center justify-center bg-neutral-50 p-4">
                    <img
                      src={cat.image}
                      alt={cat.imageAlt}
                      loading="lazy"
                      decoding="async"
                      width="140"
                      height="120"
                      className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-col items-center justify-center px-3 py-3.5 text-center">
                    <span className="text-[#0B1F33] text-[15px] sm:text-[17px] font-medium leading-[1.25]">{t(cat.labelKey)}</span>
                    <span className="text-xs text-neutral-500 mt-1">{t('productsCount').replace('{count}', String(cat.count))}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Wellness, couples, beauty, jewellery, home shelves */}
      {sections.map((section, index) => renderSection(
        t(section.labelKey),
        t(section.subtitleKey),
        section.slug,
        section.products,
        index % 2 === 1,
      ))}

      {/* Electric/tech shelf after the mixed shelves */}
      {renderSection(t('techSectionTitle'), t('techSectionSubtitle'), 'all', techProducts, sections.length % 2 === 1)}

      {/* New Year promo below the product shelves, honest badges only */}
      <NewYearPromo
        products={products}
        categories={categoryTiles.slice(0, 8).map((cat) => ({ id: cat.slug, name: t(cat.labelKey), image: cat.image }))}
        t={t}
      />

      {deals.length > 0 && renderSection(t('topDeals'), t('topDealsSubtitle'), 'all', deals, true)}
      {newArrivals.length > 0 && renderSection(t('newArrivalsTitle'), t('newArrivalsSubtitle'), 'all', newArrivals)}
    </div>
  );
};
