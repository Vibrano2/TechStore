import { useEffect, useState } from 'react';
import type { Product } from '../types';
import { API_BASE, apiFetch} from './apiConfig';
type DescMap = Record<string, { en: string; fr?: string; es?: string }>;
let descShort: DescMap | null = null;
let descFull: DescMap | null = null;
// Lazy-load the ~155KB description translations only for non-German UI,
// keeping the initial bundle (and first paint) lean.
async function ensureDescriptions(): Promise<void> {
  if (!activeDescriptionLanguage() || descShort) return;
  const mod = await import('../i18n/productDescriptions');
  descShort = mod.productShortDescriptions;
  descFull = mod.productDescriptions;
}

// The backend serves German descriptions. For a non-German UI
// language, swap in the translated short/full description for the
// product id when one exists; otherwise keep the German text.
function activeDescriptionLanguage(): 'en' | 'fr' | 'es' | null {
  try {
    const saved = localStorage.getItem('technikwelt_lang') || localStorage.getItem('techstore_lang');
    if (saved === 'en' || saved === 'fr' || saved === 'es') return saved;
  } catch { /* ignore */ }
  return null;
}

// Storefront catalogue comes from the backend API only (C6). There is
// no mock fallback: on failure or an empty catalogue the UI shows an
// honest empty/unavailable state instead of invented products.
export type CatalogueStatus = 'loading' | 'ready' | 'error';

interface CatalogueState {
  products: Product[];
  status: CatalogueStatus;
}

let cache: CatalogueState = { products: [], status: 'loading' };
let inflight: Promise<void> | null = null;
const listeners = new Set<(s: CatalogueState) => void>();

function emit() {
  listeners.forEach((fn) => fn(cache));
}

function mapProduct(raw: Record<string, unknown>): Product {
  const price = Number(raw.price ?? 0);
  const originalRaw = raw.original_price != null ? Number(raw.original_price) : undefined;
  const originalPrice = originalRaw && originalRaw > price ? originalRaw : undefined;
  const reviewCount = Number(raw.review_count ?? 0);
  const rating = reviewCount > 0 && raw.rating != null ? Number(raw.rating) : 0;
  const compliance = raw.emobility_compliance as Record<string, unknown> | null | undefined;
  const id = String(raw.id);
  const lang = activeDescriptionLanguage();
  const translatedShort = lang ? (descShort?.[id]?.[lang] ?? descShort?.[id]?.en) : undefined;
  const translatedFull = lang ? (descFull?.[id]?.[lang] ?? descFull?.[id]?.en) : undefined;
  return {
    id,
    slug: String(raw.slug ?? raw.id),
    name: String(raw.name ?? ''),
    brand: String(raw.brand ?? ''),
    category: String(raw.category ?? ''),
    shortDescription: translatedShort ?? String(raw.short_description ?? ''),
    description: translatedFull ?? String(raw.description ?? raw.short_description ?? ''),
    price,
    originalPrice,
    discountPercentage: originalPrice
      ? Math.round((1 - price / originalPrice) * 100)
      : undefined,
    currency: String(raw.currency ?? 'EUR'),
    rating,
    reviewCount,
    stock: Number(raw.stock ?? 0),
    images: Array.isArray(raw.images) ? (raw.images as string[]) : [],
    badges: Array.isArray(raw.badges) ? (raw.badges as string[]) : [],
    specifications:
      raw.specifications && typeof raw.specifications === 'object'
        ? (raw.specifications as Record<string, string>)
        : {},
    warranty: String(raw.warranty ?? ''),
    delivery: String(raw.delivery ?? ''),
    variants: Array.isArray(raw.variants)
      ? (raw.variants as Record<string, unknown>[]).map((v) => ({
          id: String(v.id),
          name: String(v.name ?? ''),
          price: v.price != null ? Number(v.price) : undefined,
          stock: Number(v.stock ?? 0),
        }))
      : undefined,
    featured: Boolean(raw.featured),
    isNew: Boolean(raw.is_new),
    eMobilityCompliance: compliance
      ? {
          roadLegal: Boolean(compliance.road_legal),
          abeAvailable: Boolean(compliance.abe_available),
          insuranceRequired: Boolean(compliance.insurance_required),
          registrationRequired: Boolean(compliance.registration_required),
          intendedUse: String(compliance.intended_use ?? ''),
        }
      : undefined,
  };
}

const RETRY_DELAYS_MS = [400, 1200];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Catalogue reads bypass HTTP cache entirely: the host was serving
// /api/v1/products/ as 'public, max-age=2592000', so a pre-activation
// empty response could stick in a browser for 30 days
// (2026-12-25 empty-catalogue report). Transient failures retry
// twice with backoff before surfacing an error state.
async function fetchCataloguePage(url: string): Promise<{ results: unknown[]; next: string | null }> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
    try {
      const res = await apiFetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const results = Array.isArray(data) ? data : data.results;
      if (!Array.isArray(results)) throw new Error('Unexpected catalogue payload');
      return {
        results,
        next: !Array.isArray(data) && typeof data.next === 'string' ? data.next : null,
      };
    } catch (err) {
      lastError = err;
      if (attempt < RETRY_DELAYS_MS.length) await sleep(RETRY_DELAYS_MS[attempt]);
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Catalogue request failed');
}

async function fetchAllProducts(firstUrl: string): Promise<Product[]> {
  await ensureDescriptions();
  const products: Product[] = [];
  let url: string | null = firstUrl;
  while (url) {
    const page = await fetchCataloguePage(url);
    page.results.forEach((raw) => products.push(mapProduct(raw as Record<string, unknown>)));
    url = page.next;
  }
  return products;
}

async function loadCatalogue(): Promise<void> {
  if (inflight) return inflight;
  // Refetching an empty/error cache: show loading, never a stale
  // "0 Produkte" while the retry is in flight.
  if (cache.products.length === 0 && cache.status !== 'loading') {
    cache = { products: [], status: 'loading' };
    emit();
  }
  inflight = (async () => {
    try {
      // page_size=100: whole catalogue in one request (backend cap),
      // following `next` only if it ever grows past that.
      const products = await fetchAllProducts(`${API_BASE}/products/?page_size=100`);
      cache = { products, status: 'ready' };
    } catch {
      cache = { products: [], status: 'error' };
    } finally {
      inflight = null;
      emit();
    }
  })();
  return inflight;
}

let cacheLanguage = '';
export function resetCatalogueForLanguage(lang: string): void {
  if (cacheLanguage === lang) return;
  const first = cacheLanguage === '';
  cacheLanguage = lang;
  if (first) return;
  cache = { products: [], status: 'loading' };
  emit();
  void loadCatalogue();
}

export function useProducts(): CatalogueState {
  const [state, setState] = useState<CatalogueState>(cache);
  useEffect(() => {
    listeners.add(setState);
    // Never cache empty/error for the session: a fresh mount (route
    // change, navigation back) refetches if we have no products.
    if (cache.status !== 'ready' || cache.products.length === 0) {
      void loadCatalogue();
    } else {
      setState(cache);
    }
    return () => {
      listeners.delete(setState);
    };
  }, []);
  return state;
}

export async function fetchProductDetail(slugOrId: string): Promise<Product | null> {
  try {
    await ensureDescriptions();
    const res = await apiFetch(`${API_BASE}/products/${encodeURIComponent(slugOrId)}/`, { cache: 'no-store' });
    if (!res.ok) return null;
    return mapProduct(await res.json());
  } catch {
    return null;
  }
}

// Backend search/filter/sort (feature 2): server is source of truth.
export interface CatalogueQuery {
  q?: string; category?: string; brand?: string; minPrice?: string;
  maxPrice?: string; inStock?: boolean; sort?: string; onSale?: boolean;
}
export async function searchProducts(query: CatalogueQuery): Promise<Product[] | null> {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  if (query.brand) params.set('brand', query.brand);
  if (query.minPrice) params.set('min_price', query.minPrice);
  if (query.maxPrice) params.set('max_price', query.maxPrice);
  if (query.inStock) params.set('in_stock', 'true');
  if (query.onSale) params.set('on_sale', 'true');
  if (query.sort) params.set('sort', query.sort);
  params.set('page_size', '100');
  try {
    return await fetchAllProducts(`${API_BASE}/products/?${params}`);
  } catch { return null; }
}
