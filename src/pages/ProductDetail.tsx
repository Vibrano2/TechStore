import { formatPrice } from '../utils/formatPrice';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Shield, Truck, AlertCircle } from 'lucide-react';
import { useProducts, fetchProductDetail } from '../services/catalogueApi';
import type { Product } from '../types';
import { useShop } from '../context/ShopContext';
import { LOCALES } from '../i18n/translations';
import { ProductReviews } from '../components/reviews/ProductReviews';
import { useSEO } from '../utils/useSEO';
import { complianceRows, sanitizeSpecValue, shouldShowCompliance } from '../lib/compliance';
import { productImageAlt } from '../lib/productImages';

const SPEC_LABEL_KEYS: Record<string, string> = {
  "Produktart": "specProductType",
  "Marke": "brand",
  "Modell": "specModel",
  "Kategorie": "specCategory",
  "Modellreihe": "specModelSeries",
  "Hersteller": "specManufacturer",
  "Artikelnummer": "specArticleNumber",
  "Herstellerartikelnummer": "specManufacturerPartNumber",
  "EAN": "specEan",
  "Zustand": "specCondition",
  "Farbe": "specColor",
  "Material": "specMaterial",
  "Gewicht": "specWeight",
  "Abmessungen": "specDimensions",
  "Maße": "specDimensions",
  "Größe": "specSize",
  "Länge": "specLength",
  "Breite": "specWidth",
  "Höhe": "specHeight",
  "Tiefe": "specDepth",
  "Durchmesser": "specDiameter",
  "Kabellänge": "specCableLength",
  "Display": "specDisplay",
  "Displaygröße": "specDisplaySize",
  "Bildschirmdiagonale": "specScreenDiagonal",
  "Auflösung": "specResolution",
  "Paneltyp": "specPanelType",
  "Bildwiederholrate": "specRefreshRate",
  "Helligkeit": "specBrightness",
  "Kontrast": "specContrast",
  "Prozessor": "specProcessor",
  "Grafikkarte": "specGraphicsCard",
  "Arbeitsspeicher": "specRam",
  "RAM": "specRam",
  "Speicher": "specStorage",
  "Speicherkapazität": "specStorageCapacity",
  "Festplatte": "specHardDrive",
  "SSD": "specSsd",
  "Betriebssystem": "specOperatingSystem",
  "Akku": "specBattery",
  "Akkukapazität": "specBatteryCapacity",
  "Akkulaufzeit": "specBatteryLife",
  "Betriebsdauer": "specOperatingTime",
  "Ladezeit": "specChargingTime",
  "Ladeanschluss": "specChargingPort",
  "Schnellladen": "specFastCharging",
  "Leistung": "specPower",
  "Motorleistung": "specMotorPower",
  "Spannung": "specVoltage",
  "Stromversorgung": "specPowerSupply",
  "Netzteil": "specPowerAdapter",
  "Anschlüsse": "specPorts",
  "Schnittstellen": "specInterfaces",
  "Konnektivität": "specConnectivity",
  "Kamera": "specCamera",
  "Hauptkamera": "specMainCamera",
  "Frontkamera": "specFrontCamera",
  "Sensoren": "specSensors",
  "Wasserschutz": "specWaterResistance",
  "Schutzart": "specProtectionRating",
  "Garantie": "warranty",
  "Lieferumfang": "specScopeOfDelivery",
  "Lieferzeit": "deliveryTime",
  "Kompatibilität": "specCompatibility",
  "Funktionen": "specFeatures",
  "Besonderheiten": "specSpecialFeatures",
  "Energieeffizienzklasse": "specEnergyClass",
  "Lautsprecher": "specSpeaker",
  "Mikrofon": "specMicrophone",
  "Bluetooth": "specBluetooth",
  "WLAN": "specWifi",
  "Frequenz": "specFrequency",
  "Kapazität": "specCapacity",
  "Volumen": "specVolume",
  "Füllmenge": "specFillQuantity",
  "Behältervolumen": "specContainerVolume",
  "Drehzahl": "specSpeedRpm",
  "Geschwindigkeit": "specSpeed",
  "Reichweite": "specRange",
  "Reifengröße": "specTyreSize",
  "Tragkraft": "specLoadCapacity",
  "Mobilfunk": "specMobileNetwork",
  "SIM": "specSim",
  "GPS": "specGps",
  "NFC": "specNfc",
  "Fingerabdrucksensor": "specFingerprintSensor",
  "Gesichtserkennung": "specFaceRecognition",
  "Lautstärke": "specVolumeLevel",
  "Impedanz": "specImpedance",
  "Treiber": "specDriver",
  "Bauform": "specDesign",
  "Passform": "specFit",
  "Temperaturbereich": "specTemperatureRange",
  "Druck": "specPressure",
  "Saugleistung": "specSuctionPower",
  "Filter": "specFilter",
  "Eingang": "specInput",
  "Ausgang": "specOutput",
  "Preis": "specPrice",
  "Verfügbarkeit": "specAvailability",
};

const CATEGORY_LABEL_KEYS: Record<string, string> = {
  'Smartphones': 'smartphones',
  'Computer & Laptops': 'computers',
  'Computer': 'computers',
  'TV & Projektoren': 'tvVideo',
  'TV': 'tvVideo',
  'Audio': 'audio',
  'E-Mobilität': 'eMobility',
  'Smart Home': 'smartHome',
  'Haushalt': 'household',
  'Haushaltsgeräte': 'household',
  'Zubehör': 'accessories',
  'Angebote': 'deals',
  'Gaming & Konsolen': 'gaming',
  'Gaming': 'gaming',
  'Sport & Recovery': 'recovery',
  'Beauty & Pflege-Technik': 'beauty',
  'Beauty': 'beauty',
  'Wellness & Entspannung': 'wellness',
  'Wellness': 'wellness',
  'Profi-Equipment & 3D-Druck': 'proEquipment',
  'Alle Kategorien': 'allCategories',
  'Alle Produkte': 'allProductsTitle',
};

export const ProductDetail = () => {
  const { slug } = useParams();
  const { addToCart, addToWishlist, removeFromWishlist, wishlist, compareIds, toggleCompare, t, language } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  const { products, status: catalogueStatus } = useProducts();
  const [detail, setDetail] = useState<Product | null>(null);
  useEffect(() => {
    let mounted = true;
    if (slug) {
      fetchProductDetail(slug).then((p) => { if (mounted) setDetail(p); });
    }
    return () => { mounted = false; };
  }, [slug]);
  const product = detail || products.find(p => p.slug === slug || p.id === slug);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useSEO({
    title: product ? `${product.name} | TechnikWelt` : `${t('pdpProduct')} | TechnikWelt`,
    description: product ? product.shortDescription : undefined,
    canonical: product ? `/product/${product.slug}` : undefined,
    ogType: 'product',
    ogImage: product?.images[0],
    schema: product ? {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: product.images,
      description: product.description,
      brand: {
        '@type': 'Brand',
        name: product.brand
      },
      sku: product.id,
      offers: {
        '@type': 'Offer',
        url: `https://technikwelt.shop/product/${product.slug}`,
        priceCurrency: 'EUR',
        price: product.price,
        availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition'
      },
      ...(product.reviewCount > 0 ? {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating,
          reviewCount: product.reviewCount
        }
      } : {})
    } : undefined
  });

  if (!product && catalogueStatus === 'loading') {
    return (
      <div className="container-custom py-24 text-center">
        <p className="text-neutral-500">{t('pdpLoading')}</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="text-4xl font-bold text-navy-900 mb-4">{t('pdpNotFoundTitle')}</h1>
        <p className="text-neutral-500 mb-8">{t('pdpNotFoundSub')}</p>
        <Link to="/" className="btn-primary inline-flex">{t('backToHome')}</Link>
      </div>
    );
  }

  const isFavorite = wishlist.some(p => p.id === product.id);
  const categoryLabel = CATEGORY_LABEL_KEYS[product.category] ? t(CATEGORY_LABEL_KEYS[product.category]) : product.category;
  const isOutOfStock = product.stock <= 0;
  const activeImage = selectedImage && product.images.includes(selectedImage)
    ? selectedImage
    : (product.images[0] || '');

  return (
    <div className="container-custom py-8">
      <div className="text-sm text-neutral-500 mb-8">
        <Link to="/" className="hover:text-electric-500">{t('pdpHome')}</Link>
        <span className="mx-2">/</span>
        <Link to={`/category/${product.category.toLowerCase().replace(/ /g, '-')}`} className="hover:text-electric-500">{categoryLabel}</Link>
        <span className="mx-2">/</span>
        <span className="text-navy-900">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        <div className="flex flex-col gap-4">
          <div className="aspect-square bg-white rounded-2xl border border-neutral-200 p-8 flex items-center justify-center relative shadow-xs">
             {product.discountPercentage && (
                <span className="absolute top-4 left-4 bg-status-error text-white text-xs font-bold px-3 py-1 rounded shadow-sm z-10">
                  -{product.discountPercentage}%
                </span>
             )}
             {product.isNew && !product.discountPercentage && (
                <span className="absolute top-4 left-4 bg-electric-500 text-white text-xs font-bold px-3 py-1 rounded shadow-sm z-10">
                  {t('newBadge')}
                </span>
             )}
            <img
              src={activeImage}
              alt={productImageAlt(product.name, activeImage, product.images.indexOf(activeImage))}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              width="600"
              height="600"
              className="w-full h-full object-contain transition-all duration-300"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
               {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    aria-label={t('pdpSelectImage').replace('{name}', productImageAlt(product.name, img, idx))}
                    aria-pressed={activeImage === img}
                    className={`w-20 h-20 bg-white border rounded-xl p-2 cursor-pointer transition-all flex items-center justify-center ${
                      activeImage === img ? 'border-electric-500 ring-2 ring-electric-500/20 shadow-sm' : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                     <img src={img} alt={productImageAlt(product.name, img, idx)} loading="lazy" decoding="async" width="80" height="80" className="max-w-full max-h-full object-contain" />
                  </button>
               ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="mb-6">
            <span className="text-sm font-medium text-neutral-500 mb-2 block">{product.brand}</span>
            <h1 className="text-3xl font-bold text-navy-900 mb-4">{product.name}</h1>
            <div className="flex items-center gap-4">
              {product.reviewCount > 0 ? (
              <>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reviews');
                  document.getElementById('product-tabs')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex items-center text-status-warning cursor-pointer hover:opacity-85 transition-opacity"
              >
                {'★'.repeat(Math.floor(product.rating))}
                <span className="text-neutral-300">{'★'.repeat(5 - Math.floor(product.rating))}</span>
                <span className="text-sm text-navy-900 ml-2 font-medium">{product.rating.toLocaleString(LOCALES[language])}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reviews');
                  document.getElementById('product-tabs')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-sm text-neutral-500 underline cursor-pointer hover:text-electric-500 transition-colors"
              >
                {product.reviewCount} {t('reviews')}
              </button>
              </>
              ) : (
                <span className="text-sm text-neutral-500">{t('pdpNoReviews')}</span>
              )}
            </div>
          </div>

          <div className="mb-6 pb-6 border-b border-neutral-200">
            <div className="flex items-end gap-4 mb-2">
              <span className="text-4xl font-bold text-navy-900">{formatPrice(product.price, language)}</span>
              {product.originalPrice && (
                <span className="text-lg text-neutral-500 line-through mb-1">{formatPrice(product.originalPrice, language)}</span>
              )}
            </div>
            <p className="text-xs text-neutral-500 mb-6">{t('pdpVatPlusShipping')} <Link to="/shipping" className="underline">{t('pdpShippingCosts')}</Link></p>
          </div>

          {shouldShowCompliance(product) && (() => {
            const rows = complianceRows(product);
            const yn = (v: boolean | 'unknown') =>
              v === 'unknown' ? t('complianceUnknown') : v ? t('yes') : t('no');
            return (
            <div className="mb-6 bg-neutral-50 border border-neutral-200 rounded-xl p-4">
              <h4 className="font-bold text-navy-900 mb-3 text-sm flex items-center gap-2">
                <Shield size={16} className="text-electric-500" /> {t('eMobilityComplianceTitle')}
              </h4>
              <ul className="text-sm space-y-2 text-neutral-600">
                <li className="flex justify-between gap-4">
                  <span>{t('roadLegal')}:</span>
                  <span className="font-medium text-right">{yn(rows.roadLegal)}</span>
                </li>
                <li className="flex justify-between gap-4">
                  <span>{t('abeAvailable')}:</span>
                  <span className="font-medium text-right">{yn(rows.abeAvailable)}</span>
                </li>
                <li className="flex justify-between gap-4">
                  <span>{t('insuranceRequired')}:</span>
                  <span className="font-medium text-right">{yn(rows.insuranceRequired)}</span>
                </li>
                <li className="flex justify-between gap-4">
                  <span>{t('registrationRequired')}:</span>
                  <span className="font-medium text-right">{yn(rows.registrationRequired)}</span>
                </li>
                <li className="flex justify-between gap-4">
                  <span>{t('intendedUse')}:</span>
                  <span className="font-medium text-right">{rows.intendedUse === 'unknown' ? t('complianceUnknown') : rows.intendedUse}</span>
                </li>
              </ul>
              {!rows.verified && (
                <p className="mt-3 text-xs leading-relaxed text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  {t('complianceNotVerified')}
                </p>
              )}
            </div>
            );
          })()}

          <div className="mb-8 space-y-4">
            {isOutOfStock ? (
              <div className="flex items-center gap-2 text-sm text-status-error font-semibold bg-red-50 p-3 rounded-xl border border-red-200">
                <AlertCircle size={18} className="shrink-0" />
                <span>{t('pdpUnavailableSoldOut')}</span>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-sm text-status-success font-medium">
                <span className="w-2 h-2 rounded-full bg-status-success"></span>
                {t('inStock')} ({product.stock} {t('piecesAvailable')})
              </div>
            )}
            <div className="flex items-center gap-3 text-sm text-neutral-600">
              <Truck size={20} className="text-neutral-400" />
              {product.delivery}
            </div>
            <div className="flex items-center gap-3 text-sm text-neutral-600">
              <Shield size={20} className="text-neutral-400" />
              {product.warranty}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className={`flex items-center border border-neutral-200 rounded-xl bg-white ${isOutOfStock ? 'opacity-50 pointer-events-none' : ''}`}>
              <button
                type="button"
                className="px-4 py-3 text-neutral-500 hover:text-electric-500 cursor-pointer disabled:opacity-40"
                aria-label={t('quantityDecrease')}
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={isOutOfStock || quantity <= 1}
              >
                -
              </button>
              <span className="w-12 text-center font-medium text-navy-900">{isOutOfStock ? 0 : quantity}</span>
              <button
                type="button"
                className="px-4 py-3 text-neutral-500 hover:text-electric-500 cursor-pointer disabled:opacity-40"
                aria-label={t('quantityIncrease')}
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={isOutOfStock || quantity >= product.stock}
              >
                +
              </button>
            </div>
            <button
              type="button"
              disabled={isOutOfStock}
              className="flex-1 btn-primary text-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              onClick={() => addToCart(product, quantity)}
            >
              {isOutOfStock ? t('pdpSoldOut') : t('addToCart')}
            </button>
            <button
              type="button"
              aria-label={isFavorite ? t('removeFromWishlist') : t('addToWishlist')}
              className={`p-3 border rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                isFavorite
                  ? 'border-status-error text-status-error bg-red-50'
                  : 'border-neutral-200 text-neutral-500 hover:border-electric-500 hover:text-electric-500 bg-white'
              }`}
              onClick={() => {
                if (isFavorite) {
                  removeFromWishlist(product.id);
                } else {
                  addToWishlist(product);
                }
              }}
            >
              <Heart size={24} className={isFavorite ? 'fill-current' : ''} />
            </button>
            <button
              type="button"
              aria-pressed={compareIds.includes(product.id)}
              className={`px-4 border rounded-xl text-sm font-bold cursor-pointer ${compareIds.includes(product.id) ? 'bg-navy-900 text-white border-navy-900' : 'border-neutral-200 text-neutral-600 hover:border-electric-500 bg-white'}`}
              onClick={() => toggleCompare(product.id)}
            >
              {t('pdpCompare')}
            </button>
          </div>
        </div>
      </div>

      <div id="product-tabs" className="border-b border-neutral-200 mb-8 scroll-mt-24">
        <div className="flex gap-8 overflow-x-auto">
          {['description', 'specs', 'reviews', 'delivery', 'warranty'].map(tab => (
            <button
              key={tab}
              className={`py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === tab ? 'border-electric-500 text-electric-500 font-bold' : 'border-transparent text-neutral-500 hover:text-navy-900'}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'description' && t('description')}
              {tab === 'specs' && t('specifications')}
              {tab === 'reviews' && `${t('reviews')} (${product.reviewCount})`}
              {tab === 'delivery' && t('deliveryTime')}
              {tab === 'warranty' && t('warranty')}
            </button>
          ))}
        </div>
      </div>

      <div className={`mb-16 ${activeTab === 'reviews' ? 'max-w-4xl' : 'max-w-3xl'}`}>
        {activeTab === 'description' && (
          <div className="text-neutral-600 leading-relaxed">
            <p className="mb-4">{product.shortDescription}</p>
            <p>{product.description}</p>
          </div>
        )}
        {activeTab === 'specs' && (
          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            {Object.entries(product.specifications).map(([key, value], idx) => (
              <div key={key} className={`flex px-4 py-3 text-sm ${idx % 2 === 0 ? 'bg-neutral-50' : 'bg-white'}`}>
                <div className="w-1/3 font-medium text-navy-900">{SPEC_LABEL_KEYS[key] ? t(SPEC_LABEL_KEYS[key]) : key}</div>
                <div className="w-2/3 text-neutral-600">{sanitizeSpecValue(value, product, t('complianceUnknown'))}</div>
              </div>
            ))}
          </div>
        )}
        {activeTab === 'reviews' && (
          <ProductReviews
            productId={product.id}
            productName={product.name}
            t={t}
          />
        )}
        {activeTab === 'delivery' && (
          <div className="text-neutral-600 text-sm">
            <p className="mb-2"><strong>{t('shippingMethodTitle')}:</strong> {product.delivery}</p>
            <p>{t('pdpDeliveryCostsNote')} <Link to="/shipping" className="underline">{t('shippingPageTitle')}</Link>.</p>
          </div>
        )}
        {activeTab === 'warranty' && (
          <div className="text-neutral-600 text-sm">
            <p className="mb-2"><strong>{t('warranty')}:</strong> {product.warranty}</p>
            <p>{t('pdpStatutoryWarranty')}</p>
          </div>
        )}
      </div>

      {(() => {
        const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
        if (related.length === 0) return null;
        return (
          <div className="pt-8 border-t border-neutral-200 mb-16">
            <h2 className="text-2xl font-bold text-navy-900 mb-6">{t('similarProducts')} ({categoryLabel})</h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4 md:gap-5">
              {related.map(rel => (
                <Link to={`/product/${rel.slug}`} key={rel.id} className="bg-white rounded-xl border border-neutral-200/90 p-3 sm:p-3.5 hover:shadow-md hover:border-electric-300 transition-all duration-200 group flex flex-col">
                  <div className="h-36 sm:h-44 w-full bg-[#F8FAFC] rounded-lg mb-3 p-2.5 sm:p-3 flex items-center justify-center overflow-hidden shrink-0">
                    <img src={rel.images[0]} alt={rel.name} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300 mix-blend-multiply" />
                  </div>
                  <span className="text-[11px] text-neutral-400 font-medium uppercase tracking-wider mb-1 truncate">{rel.brand}</span>
                  <h4 className="font-semibold text-navy-900 text-xs sm:text-sm line-clamp-2 min-h-[2.4rem] mb-2 leading-snug group-hover:text-electric-500 transition-colors flex-1">{rel.name}</h4>
                  <div className="mt-auto pt-2 border-t border-neutral-100 flex items-baseline justify-between">
                    <div className="text-sm sm:text-base font-extrabold text-navy-900">{formatPrice(rel.price, language)}</div>
                    <span className="text-[10px] text-neutral-400">{t('pdpVatIncludedShort')}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
