import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { API_BASE, apiFetch } from '../services/apiConfig';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../utils/formatPrice';

interface SpecRow { group: string; name: string; values: Record<string, string | null> }
interface CompareData { products: any[]; spec_rows: SpecRow[] }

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


export const Compare = () => {
  const [params] = useSearchParams();
  const { compareIds, toggleCompare, clearCompare, addToCart, t, language } = useShop();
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
        if (!res.ok) { setError(body?.error || t('compareUnavailable')); setData(null); }
        else setData(body);
      })
      .catch(() => { if (alive) setError(t('compareUnreachable')); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (ids.length < 2) {
    return (
      <div className="container-custom py-16 text-center">
        <Scale className="mx-auto mb-4 text-neutral-400" size={40} />
        <h1 className="text-2xl font-bold text-navy-900 mb-2">{t('compareTitle')}</h1>
        <p className="text-neutral-500 mb-6">{t('compareChooseHint')}</p>
        <Link to="/" className="btn-primary px-6 py-3">{t('exploreProducts')}</Link>
      </div>
    );
  }

  return (
    <div className="container-custom py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-navy-900">{t('compareTitle')}</h1>
        <button onClick={clearCompare} className="text-sm text-neutral-500 hover:text-electric-600">{t('compareClearSelection')}</button>
      </div>
      {loading && <p className="text-neutral-500">{t('compareLoading')}</p>}
      {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">{error}</p>}
      {data && (
        <div className="overflow-x-auto bg-white border border-neutral-200 rounded-xl">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-neutral-200">
                <th className="text-left p-4 w-48 text-neutral-500 font-medium">{t('compareFeature')}</th>
                {data.products.map((p) => (
                  <th key={p.id} className="text-left p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <Link to={`/product/${p.slug}`} className="font-bold text-navy-900 hover:text-electric-600">{p.name}</Link>
                      <button aria-label={t('removeLabel')} onClick={() => toggleCompare(p.id)} className="text-neutral-400 hover:text-red-500"><X size={16} /></button>
                    </div>
                    <div className="text-neutral-500 font-normal">{p.brand}</div>
                    <div className="text-lg font-bold text-navy-900 mt-1">{formatPrice(Number(p.price), language)}</div>
                    <div className="font-normal text-xs mt-1">{Number(p.stock) > 0 ? t('inStock') : t('pdpSoldOut')}</div>
                    <button disabled={Number(p.stock) <= 0}
                      onClick={() => addToCart({ ...p, price: Number(p.price), images: p.images || [], specifications: {}, badges: [] } as any, 1)}
                      className="btn-primary px-4 py-2 mt-3 text-xs disabled:opacity-50">{t('addToCart')}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.spec_rows.length === 0 && (
                <tr><td colSpan={data.products.length + 1} className="p-4 text-neutral-500">
                  {t('compareNoSpecs')}
                </td></tr>
              )}
              {data.spec_rows.map((row) => (
                <tr key={`${row.group}-${row.name}`} className="border-b border-neutral-100">
                  <td className="p-4 text-neutral-500">{SPEC_LABEL_KEYS[row.name] ? t(SPEC_LABEL_KEYS[row.name]) : row.name}</td>
                  {data.products.map((p) => (
                    <td key={p.id} className="p-4">
                      {row.values[p.id] ?? <span className="text-neutral-400">{t('compareNotSpecified')}</span>}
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
