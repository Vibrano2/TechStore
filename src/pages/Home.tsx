import { formatPrice } from '../utils/formatPrice';
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../services/catalogueApi';
import { ShoppingCart, Star, Heart, ArrowRight, ShieldCheck, Truck, RefreshCw, Zap } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useSEO } from '../utils/useSEO';
import { NewYearPromo } from '../components/home/NewYearPromo';

export const Home = () => {
  const { addToCart, addToWishlist, removeFromWishlist, wishlist, t } = useShop();
  const { products, status: catalogueStatus } = useProducts();

  useSEO({
    title: t('homeSeoTitle'),
    description: t('homeSeoDescription'),
    canonical: '/'
  });

  const [activeFilter, setActiveFilter] = useState('Alle');
  const [highlightCategory, setHighlightCategory] = useState('Alle');

  const flagshipHighlights = useMemo(() => {
    const featured = products.filter(p => p.featured);
    return (featured.length > 0 ? featured : products).slice(0, 8);
  }, [products]);

  const filteredHighlights = useMemo(() => {
    if (highlightCategory === 'Alle') return flagshipHighlights;
    if (highlightCategory === 'Smartphones & Laptops') {
      return flagshipHighlights.filter(p => ['Smartphones', 'Computer & Laptops'].includes(p.category));
    }
    if (highlightCategory === 'E-Mobilität & Outdoor') {
      return flagshipHighlights.filter(p => p.category === 'E-Mobilität');
    }
    if (highlightCategory === 'TV & Audio') {
      return flagshipHighlights.filter(p => ['TV & Projektoren', 'Audio'].includes(p.category));
    }
    if (highlightCategory === 'Smart Home & Haushalt') {
      return flagshipHighlights.filter(p => ['Smart Home', 'Haushalt'].includes(p.category));
    }
    return flagshipHighlights;
  }, [highlightCategory, flagshipHighlights]);

  // Curate top discounted deals ordered by discount percentage & rating
  const dealsPool = useMemo(() => {
    return [...products]
      .filter(p => p.discountPercentage && p.discountPercentage >= 10)
      .sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
  }, [products]);

  const filteredDeals = useMemo(() => {
    if (activeFilter === 'Alle') {
      return dealsPool.slice(0, 8);
    }
    const catDeals = dealsPool.filter(p => p.category === activeFilter);
    return catDeals.slice(0, 8);
  }, [activeFilter, dealsPool]);

  const newArrivals = useMemo(() => {
    return products.filter(p => p.isNew).slice(0, 4);
  }, [products]);

  const popularCategories = useMemo(() => [
    { id: 'smartphones', name: t('smartphones'), image: new URL('../assets/icons/smartphones.webp', import.meta.url).href, imgClasses: 'max-w-[135px] max-h-[125px] w-auto h-auto' },
    { id: 'computer', name: t('computers'), image: new URL('../assets/icons/laptop.webp', import.meta.url).href, imgClasses: 'max-w-[135px] max-h-[125px] w-auto h-auto' },
    { id: 'tv-video', name: t('tvVideo'), image: new URL('../assets/icons/Computer & Laptops.webp', import.meta.url).href, imgClasses: 'max-w-[150px] max-h-[120px] w-auto h-auto' },
    { id: 'e-mobility', name: t('eMobility'), image: new URL('../assets/icons/e-mobility.webp', import.meta.url).href, imgClasses: 'max-w-[135px] max-h-[130px] w-auto h-auto' },
    { id: 'audio', name: t('audio'), image: new URL('../assets/icons/audio.webp', import.meta.url).href, imgClasses: 'max-w-[135px] max-h-[125px] w-auto h-auto' },
    { id: 'smart-home', name: t('smartHome'), image: new URL('../assets/icons/cctv camera.webp', import.meta.url).href, imgClasses: 'max-w-[135px] max-h-[125px] w-auto h-auto' },
    { id: 'haushalt', name: t('household'), image: new URL('../assets/icons/Haushalt.webp', import.meta.url).href, imgClasses: 'max-w-[135px] max-h-[125px] w-auto h-auto' },
    { id: 'zubehor', name: t('accessories'), image: new URL('../assets/icons/zubehor.webp', import.meta.url).href, imgClasses: 'max-w-[135px] max-h-[125px] w-auto h-auto' }
  ], [t]);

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
      {/* New Year promo (auto-hides after 1 Jan 2027 23:59 Berlin) */}
      <NewYearPromo products={products} categories={popularCategories} t={t} />

      {/* Hero Section with Trust Guarantees */}
      <section className="bg-[#F6F8FB] relative overflow-hidden">
        <div className="container-custom py-10 md:py-16 grid md:grid-cols-2 gap-8 items-center relative z-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 bg-amber-500/15 text-amber-900 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-4 border border-amber-500/30">
              <span className="flex h-2.5 w-3.5 rounded-xs overflow-hidden border border-neutral-300">
                <span className="h-full w-1/3 bg-[#111827]"></span>
                <span className="h-full w-1/3 bg-[#DC2626]"></span>
                <span className="h-full w-1/3 bg-[#F59E0B]"></span>
              </span>
              <span>{t('heroBadge')}</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-[56px] font-bold text-navy-900 leading-[1.15] mb-6 tracking-tight">
              {t('heroTitle')}
            </h1>
            <p className="text-lg text-neutral-600 mb-8 max-w-md leading-relaxed">
              {t('heroSubtitle')}
            </p>

            <div className="flex flex-wrap gap-4 items-center">
              <Link to="/category/all" className="bg-electric-500 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-electric-600 transition-colors shadow-sm">
                {t('exploreNow')}
              </Link>
              <Link to="/angebote" className="bg-white text-navy-900 border border-neutral-300 px-8 py-3.5 rounded-xl font-semibold hover:bg-neutral-50 transition-colors shadow-sm">
                {t('ourDeals')}
              </Link>
            </div>

            {/* Trust Pillars */}
            <div className="mt-8 pt-6 border-t border-neutral-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-neutral-600 font-medium">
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

          <div className="relative h-[350px] md:h-[450px] w-full flex items-center justify-center">
             <div className="relative w-full h-full max-w-[500px] mx-auto rounded-2xl flex items-center justify-center">
               <img
                 src={new URL('../assets/icons/products/apple-iphone-17-pro.webp', import.meta.url).href}
                 className="absolute left-0 bottom-10 w-[35%] object-contain z-30 drop-shadow-2xl"
                 alt={t('heroIphoneAlt')}
                 width="175"
                 height="175"
                 loading="eager"
                 decoding="async"
               />
               <img
                 src={new URL('../assets/icons/products/sony-bravia-4k-tv.webp', import.meta.url).href}
                 className="absolute right-0 top-[20%] w-[75%] object-contain z-10 drop-shadow-xl"
                 alt={t('heroTvAlt')}
                 width="375"
                 height="250"
                 loading="eager"
                 fetchPriority="high"
                 decoding="async"
               />
               <img
                 src={new URL('../assets/icons/products/navee-xt5-ultra-electric-scooter.webp', import.meta.url).href}
                 className="absolute right-4 bottom-4 w-[45%] object-contain z-20 drop-shadow-2xl"
                 alt={t('heroScooterAlt')}
                 width="225"
                 height="180"
                 loading="eager"
                 decoding="async"
               />
               <img
                 src={new URL('../assets/icons/products/sony-wh-1000xm-headphones.webp', import.meta.url).href}
                 className="absolute left-[20%] top-[10%] w-[30%] object-contain z-20 drop-shadow-2xl"
                 alt={t('heroHeadphonesAlt')}
                 width="150"
                 height="150"
                 loading="eager"
                 decoding="async"
               />

               {/* Spotlight Floating Pill */}
               <Link
                 to="/product/sony-bravia-4k-tv"
                 className="absolute bottom-2 left-6 z-40 bg-white/95 backdrop-blur-md border border-[#E3E8EF] px-3.5 py-2 rounded-xl shadow-lg hover:border-electric-500 transition-all flex items-center gap-2.5 text-xs text-navy-900 font-semibold group"
               >
                 <span className="w-2 h-2 rounded-full bg-status-success animate-pulse"></span>
                 <span>{t('highlightPill').replace('{product}', 'BRAVIA XR OLED').replace('{price}', '3.299 €')}</span>
                 <ArrowRight size={13} className="text-electric-500 group-hover:translate-x-0.5 transition-transform" />
               </Link>
             </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-12 border-t border-neutral-100">
        <div className="container-custom">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-navy-900">{t('popularCategories')}</h2>
            <Link to="/category/all" className="text-electric-500 font-medium hover:underline flex items-center gap-1">{t('viewAll')} <ArrowRight size={16}/></Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-6">
            {popularCategories.map(cat => (
              <Link key={cat.id} to={`/category/${cat.id}`} className="flex flex-col bg-white border border-[#E3E8EF] rounded-[20px] hover:border-[#B8CEF5] hover:-translate-y-[3px] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-all duration-200 group h-[270px] w-full overflow-hidden">
                <div className="h-[165px] w-full flex items-center justify-center p-[20px_20px_8px]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    width="135"
                    height="125"
                    className={`object-contain transition-transform duration-200 group-hover:scale-[1.03] ${cat.imgClasses}`}
                  />
                </div>
                <div className="flex-1 flex items-center justify-center px-4 pb-4">
                  <span className="text-center text-[#0B1F33] text-[17px] font-medium leading-[1.25]">{cat.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION: Top Attractive Products & Flagship Highlights */}
      <section className="py-12 bg-white border-t border-neutral-100">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-900 bg-amber-100/90 px-3.5 py-1 rounded-full mb-2 border border-amber-300/80">
                <span className="flex h-2 w-3 rounded-xs overflow-hidden border border-neutral-300/80">
                  <span className="h-full w-1/3 bg-[#111827]"></span>
                  <span className="h-full w-1/3 bg-[#DC2626]"></span>
                  <span className="h-full w-1/3 bg-[#F59E0B]"></span>
                </span>
                <span>{t('highlightsBadge')}</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-navy-900">
                {t('highlightsTitle')}
              </h2>
              <p className="text-sm text-neutral-500 mt-1">
                {t('highlightsSubtitle')}
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {[
                { id: 'Alle', label: t('allFilter') },
                { id: 'Smartphones & Laptops', label: t('highlightTabSmartphonesLaptops') },
                { id: 'E-Mobilität & Outdoor', label: t('highlightTabEMobilityOutdoor') },
                { id: 'TV & Audio', label: t('highlightTabTvAudio') },
                { id: 'Smart Home & Haushalt', label: t('highlightTabSmartHomeHousehold') },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setHighlightCategory(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    highlightCategory === tab.id
                      ? 'bg-navy-900 text-white shadow-xs'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredHighlights.map((product) => (
              <div
                key={product.id}
                className="border border-[#E3E8EF] rounded-2xl p-4 sm:p-5 flex flex-col hover:border-electric-500 hover:shadow-[0_10px_30px_rgba(15,91,216,0.08)] transition-all duration-300 bg-white relative group h-full"
              >
                {/* Badges */}
                <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
                  {product.discountPercentage ? (
                    <span className="bg-status-error text-white text-[11px] font-bold px-2.5 py-0.5 rounded shadow-xs">
                      -{product.discountPercentage}%
                    </span>
                  ) : (
                    <span className="bg-navy-900 text-white text-[11px] font-bold px-2.5 py-0.5 rounded shadow-xs">
                      {t('bestsellerBadge')}
                    </span>
                  )}
                  {product.category === 'E-Mobilität' && (
                    <span className="bg-status-success text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow-xs">
                      StVZO / eKFV
                    </span>
                  )}
                </div>

                {/* Wishlist */}
                <button
                  className="absolute top-4 right-4 z-10 text-neutral-400 hover:text-status-error transition-colors p-1 rounded-full hover:bg-neutral-50 cursor-pointer"
                  onClick={(e) => {
                    e.preventDefault();
                    if (wishlist.some(w => w.id === product.id)) {
                      removeFromWishlist(product.id);
                    } else {
                      addToWishlist(product);
                    }
                  }}
                  aria-label={wishlist.some(w => w.id === product.id) ? t('removeFromWishlist') : t('addToWishlist')}
                >
                  <Heart size={20} className={wishlist.some(w => w.id === product.id) ? "fill-status-error text-status-error" : ""} />
                </button>

                {/* Product Image */}
                <Link to={`/product/${product.slug}`} className="mb-4 h-[200px] w-full flex items-center justify-center overflow-hidden bg-neutral-50/50 rounded-xl p-3">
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

                {/* Info */}
                <Link to={`/product/${product.slug}`} className="flex flex-col flex-1">
                  <div className="text-xs text-neutral-500 mb-1 font-medium">{product.brand}</div>
                  <h3 className="font-semibold text-navy-900 mb-2 line-clamp-2 min-h-[44px] leading-snug text-sm group-hover:text-electric-500 transition-colors">
                    {product.name}
                  </h3>

                  {product.reviewCount > 0 && (<div className="flex items-center gap-1.5 mb-3">
                    <div className="flex text-yellow-400">
                      {[1,2,3,4,5].map(i => (
                        <Star
                          key={i}
                          size={13}
                          className={i <= Math.round(product.rating) ? "fill-current" : "text-neutral-200 fill-current"}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-neutral-500 font-medium">({product.reviewCount})</span>
                  </div>)}

                  <div className="mt-auto flex flex-col items-start gap-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold text-navy-900">{formatPrice(product.price)}</span>
                      {product.originalPrice && (
                        <span className="text-xs text-neutral-400 line-through">{formatPrice(product.originalPrice)}</span>
                      )}
                    </div>
                    <span className="text-xs text-status-success font-medium flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-status-success inline-block"></span>
                      {product.stock > 0 ? t('inStock') : t('outOfStock')}
                    </span>
                  </div>
                </Link>

                {/* Add to Cart CTA */}
                <div className="mt-4 pt-3 border-t border-neutral-100">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      addToCart(product, 1);
                    }}
                    className="w-full bg-electric-500 hover:bg-electric-600 text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                  >
                    <ShoppingCart size={16} />
                    <span>{t('addToCart')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Deals Section */}
      <section className="py-12 bg-[#F8FAFC] border-t border-neutral-100">
        <div className="container-custom">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl font-bold text-navy-900">{t('topDeals')}</h2>
              <p className="text-xs text-neutral-500 mt-1">{t('topDealsSubtitle')}</p>
            </div>
            <Link to="/angebote" className="text-electric-500 font-medium hover:underline flex items-center gap-1 text-sm">{t('viewAll')} <ArrowRight size={16}/></Link>
          </div>

          <div className="flex items-center gap-2.5 mb-8 overflow-x-auto pb-2 scrollbar-hide">
             {[
               { id: 'Alle', label: t('allFilter') },
               { id: 'Smartphones', label: t('smartphones') },
               { id: 'Computer & Laptops', label: t('computers') },
               { id: 'E-Mobilität', label: t('eMobility') },
               { id: 'TV & Projektoren', label: t('tvVideo') },
               { id: 'Audio', label: t('audio') },
               { id: 'Smart Home', label: t('smartHome') },
               { id: 'Haushalt', label: t('household') },
               { id: 'Zubehör', label: t('accessories') }
             ].map(filter => (
               <button
                 key={filter.id}
                 onClick={() => setActiveFilter(filter.id)}
                 className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                   activeFilter === filter.id
                     ? 'bg-navy-900 text-white shadow-xs'
                     : 'bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200'
                 }`}
               >
                 {filter.label}
               </button>
             ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {filteredDeals.map((product) => (
              <div key={product.id} className="border border-[#E3E8EF] rounded-2xl p-3.5 sm:p-5 flex flex-col hover:border-[#B8CEF5] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-300 bg-white relative group h-full">
                {product.discountPercentage && (
                  <div className="absolute top-4 left-4 z-10">
                     <span className="bg-status-error text-white text-xs font-bold px-2.5 py-1 rounded">
                       -{product.discountPercentage}%
                     </span>
                  </div>
                )}
                <button
                  className="absolute top-4 right-4 z-10 text-neutral-400 hover:text-status-error transition-colors cursor-pointer p-1"
                  onClick={(e) => {
                    e.preventDefault();
                    if (wishlist.some(w => w.id === product.id)) {
                      removeFromWishlist(product.id);
                    } else {
                      addToWishlist(product);
                    }
                  }}
                  aria-label={wishlist.some(w => w.id === product.id) ? t('removeFromWishlist') : t('addToWishlist')}
                >
                  <Heart size={20} className={wishlist.some(w => w.id === product.id) ? "fill-status-error text-status-error" : ""} />
                </button>
                <Link to={`/product/${product.slug}`} className="mb-4 h-[180px] w-full flex items-center justify-center overflow-hidden">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    width="180"
                    height="180"
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300 mix-blend-multiply"
                  />
                </Link>
                <Link to={`/product/${product.slug}`} className="flex flex-col flex-1">
                  <div className="text-xs text-neutral-500 mb-1 font-medium">{product.brand}</div>
                  <h3 className="font-semibold text-navy-900 mb-2 line-clamp-2 min-h-[44px] leading-snug text-sm">{product.name}</h3>
                  {product.reviewCount > 0 && (<div className="flex items-center gap-1 mb-3">
                    <div className="flex text-yellow-400">
                      {[1,2,3,4,5].map(i => <Star key={i} size={13} className={i <= Math.round(product.rating) ? "fill-current" : "text-neutral-200 fill-current"} />)}
                    </div>
                    <span className="text-xs text-neutral-500 font-medium">({product.reviewCount})</span>
                  </div>)}
                  <div className="mt-auto flex flex-col items-start gap-1">
                    <div className="flex items-baseline gap-2">
                       <span className="text-xl font-bold text-navy-900">{formatPrice(product.price)}</span>
                       {product.originalPrice && (
                         <span className="text-xs text-neutral-400 line-through">{formatPrice(product.originalPrice)}</span>
                       )}
                    </div>
                    <span className="text-xs text-status-success font-medium flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-status-success inline-block"></span> {product.stock > 0 ? t('inStock') : t('outOfStock')}
                    </span>
                  </div>
                </Link>

                <div className="mt-4">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      addToCart(product, 1);
                    }}
                    className="w-full bg-white border-2 border-electric-500 text-electric-500 hover:bg-electric-500 hover:text-white py-2 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer text-sm"
                  >
                    <ShoppingCart size={16} /> {t('addToCart')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals & Trends */}
      <section className="py-12 bg-white border-t border-neutral-100">
        <div className="container-custom">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl font-bold text-navy-900">{t('newArrivalsTitle')}</h2>
              <p className="text-xs text-neutral-500 mt-1">{t('newArrivalsSubtitle')}</p>
            </div>
            <Link to="/category/all?sort=Neueste" className="text-electric-500 font-medium hover:underline flex items-center gap-1 text-sm">
              {t('allNewArrivals')} <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {newArrivals.map((product) => (
              <div key={product.id} className="border border-[#E3E8EF] rounded-2xl p-3.5 sm:p-5 flex flex-col hover:border-[#B8CEF5] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-300 bg-white relative group h-full">
                <div className="absolute top-4 left-4 z-10">
                  <span className="bg-electric-500 text-white text-xs font-bold px-2.5 py-1 rounded shadow-xs">
                    {t('newBadge')}
                  </span>
                </div>
                <button
                  className="absolute top-4 right-4 z-10 text-neutral-400 hover:text-status-error transition-colors cursor-pointer p-1"
                  onClick={(e) => {
                    e.preventDefault();
                    if (wishlist.some(w => w.id === product.id)) {
                      removeFromWishlist(product.id);
                    } else {
                      addToWishlist(product);
                    }
                  }}
                  aria-label={wishlist.some(w => w.id === product.id) ? t('removeFromWishlist') : t('addToWishlist')}
                >
                  <Heart size={20} className={wishlist.some(w => w.id === product.id) ? "fill-status-error text-status-error" : ""} />
                </button>
                <Link to={`/product/${product.slug}`} className="mb-4 h-[180px] w-full flex items-center justify-center overflow-hidden">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    width="180"
                    height="180"
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300 mix-blend-multiply"
                  />
                </Link>
                <Link to={`/product/${product.slug}`} className="flex flex-col flex-1">
                  <div className="text-xs text-neutral-500 mb-1 font-medium">{product.brand}</div>
                  <h3 className="font-semibold text-navy-900 mb-2 line-clamp-2 min-h-[44px] leading-snug text-sm">{product.name}</h3>
                  {product.reviewCount > 0 && (<div className="flex items-center gap-1 mb-3">
                    <div className="flex text-yellow-400">
                      {[1,2,3,4,5].map(i => <Star key={i} size={13} className={i <= Math.round(product.rating) ? "fill-current" : "text-neutral-200 fill-current"} />)}
                    </div>
                    <span className="text-xs text-neutral-500 font-medium">({product.reviewCount})</span>
                  </div>)}
                  <div className="mt-auto flex flex-col items-start gap-1">
                    <span className="text-xl font-bold text-navy-900">{formatPrice(product.price)}</span>
                    <span className="text-xs text-status-success font-medium flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-status-success inline-block"></span> {product.stock > 0 ? t('inStock') : t('outOfStock')}
                    </span>
                  </div>
                </Link>
                <div className="mt-4">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      addToCart(product, 1);
                    }}
                    className="w-full bg-white border-2 border-electric-500 text-electric-500 hover:bg-electric-500 hover:text-white py-2 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer text-sm"
                  >
                    <ShoppingCart size={16} /> {t('addToCart')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Category Promo Banners */}
      <section className="py-12 pb-20 bg-white">
        <div className="container-custom grid md:grid-cols-3 gap-6">
           <Link to="/category/e-mobility" className="bg-[#F6F8FB] rounded-[24px] p-8 relative overflow-hidden flex flex-col md:flex-row items-center min-h-[220px] group cursor-pointer border border-[#E3E8EF] hover:border-[#B8CEF5] transition-colors">
              <div className="relative z-20 w-full md:w-1/2 flex flex-col items-start">
                <span className="text-xs font-bold text-electric-600 bg-electric-50 px-2.5 py-1 rounded-md mb-2">{t('promoEMobilityBadge')}</span>
                <h3 className="text-navy-900 text-2xl font-bold mb-1">{t('eMobility')}</h3>
                <p className="text-neutral-600 text-sm mb-4 font-medium leading-snug">{t('promoEMobilityText')}</p>
                <span className="bg-white text-navy-900 px-4 py-2 rounded-xl font-semibold text-xs hover:bg-electric-500 hover:text-white transition-colors border border-neutral-200 group-hover:border-transparent">{t('exploreNow')}</span>
              </div>
              <div className="absolute right-[-10%] md:right-[-5%] top-1/2 -translate-y-1/2 w-[60%] h-full flex items-center justify-center p-4">
                <img
                  src={new URL('../assets/icons/products/navee-xt5-ultra-electric-scooter.webp', import.meta.url).href}
                  className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                  alt={t('promoScooterAlt')}
                  loading="lazy"
                  width="220"
                  height="180"
                />
              </div>
           </Link>

           <Link to="/category/tv-video" className="bg-[#F6F8FB] rounded-[24px] p-8 relative overflow-hidden flex flex-col md:flex-row items-center min-h-[220px] group cursor-pointer border border-[#E3E8EF] hover:border-[#B8CEF5] transition-colors">
              <div className="relative z-20 w-full md:w-1/2 flex flex-col items-start">
                <span className="text-xs font-bold text-electric-600 bg-electric-50 px-2.5 py-1 rounded-md mb-2">{t('promoTvBadge')}</span>
                <h3 className="text-navy-900 text-2xl font-bold mb-1">{t('promoTvTitle')}</h3>
                <p className="text-neutral-600 text-sm mb-4 font-medium leading-snug">{t('promoTvText')}</p>
                <span className="bg-white text-navy-900 px-4 py-2 rounded-xl font-semibold text-xs hover:bg-electric-500 hover:text-white transition-colors border border-neutral-200 group-hover:border-transparent">{t('promoTvCta')}</span>
              </div>
              <div className="absolute right-[-10%] md:right-[-10%] top-1/2 -translate-y-1/2 w-[65%] h-full flex items-center justify-center p-4">
                <img
                  src={new URL('../assets/icons/products/lg-oled-55-tv.webp', import.meta.url).href}
                  className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                  alt={t('promoTvAlt')}
                  loading="lazy"
                  width="240"
                  height="180"
                />
              </div>
           </Link>

           <Link to="/category/smartphones" className="bg-[#F6F8FB] rounded-[24px] p-8 relative overflow-hidden flex flex-col md:flex-row items-center min-h-[220px] group cursor-pointer border border-[#E3E8EF] hover:border-[#B8CEF5] transition-colors">
              <div className="relative z-20 w-full md:w-1/2 flex flex-col items-start">
                <span className="text-xs font-bold text-electric-600 bg-electric-50 px-2.5 py-1 rounded-md mb-2">{t('promoSmartphonesBadge')}</span>
                <h3 className="text-navy-900 text-2xl font-bold mb-1">{t('smartphones')}</h3>
                <p className="text-neutral-600 text-sm mb-4 font-medium leading-snug">{t('promoSmartphonesText')}</p>
                <span className="bg-white text-navy-900 px-4 py-2 rounded-xl font-semibold text-xs hover:bg-electric-500 hover:text-white transition-colors border border-neutral-200 group-hover:border-transparent">{t('exploreNow')}</span>
              </div>
              <div className="absolute right-[0%] md:right-[-5%] top-1/2 -translate-y-1/2 w-[55%] h-[80%] flex items-center justify-center p-2">
                <img
                  src={new URL('../assets/icons/products/apple-iphone-17-pro.webp', import.meta.url).href}
                  className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                  alt={t('promoSmartphoneAlt')}
                  loading="lazy"
                  width="180"
                  height="180"
                />
              </div>
           </Link>
        </div>
      </section>
    </div>
  );
};
