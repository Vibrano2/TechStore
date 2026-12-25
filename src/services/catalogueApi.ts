import { useEffect, useState } from 'react';
import type { Product } from '../types';
import { API_BASE, apiFetch} from './apiConfig';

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
  return {
    id: String(raw.id),
    slug: String(raw.slug ?? raw.id),
    name: String(raw.name ?? ''),
    brand: String(raw.brand ?? ''),
    category: String(raw.category ?? ''),
    shortDescription: String(raw.short_description ?? ''),
    description: String(raw.description ?? raw.short_description ?? ''),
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

async function loadCatalogue(): Promise<void> {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const products: Product[] = [];
      let url: string | null = `${API_BASE}/products/`;
      while (url) {
        const res = await apiFetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const results = Array.isArray(data) ? data : data.results;
        if (!Array.isArray(results)) throw new Error('Unexpected catalogue payload');
        results.forEach((raw) => products.push(mapProduct(raw)));
        url = !Array.isArray(data) && typeof data.next === 'string' ? data.next : null;
      }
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

export function useProducts(): CatalogueState {
  const [state, setState] = useState<CatalogueState>(cache);
  useEffect(() => {
    listeners.add(setState);
    if (cache.status === 'loading') void loadCatalogue();
    else setState(cache);
    return () => {
      listeners.delete(setState);
    };
  }, []);
  return state;
}

export async function fetchProductDetail(slugOrId: string): Promise<Product | null> {
  try {
    const res = await apiFetch(`${API_BASE}/products/${encodeURIComponent(slugOrId)}/`);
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
  try {
    const products: Product[] = [];
    let url: string | null = `${API_BASE}/products/?${params}`;
    while (url) {
      const res = await apiFetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      const results = Array.isArray(data) ? data : data.results;
      if (!Array.isArray(results)) return null;
      results.forEach((raw: Record<string, unknown>) => products.push(mapProduct(raw)));
      url = !Array.isArray(data) && typeof data.next === 'string' ? data.next : null;
    }
    return products;
  } catch { return null; }
}
