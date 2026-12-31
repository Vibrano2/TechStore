import type { Product } from '../types';

// Landing order for the mixed catalogue. Wellness and gifts lead,
// beauty, jewellery and home follow, electric/tech stays available
// after them instead of filling the whole first screen.
export interface HomeCategory {
  /** Category value as stored by the backend (German). */
  category: string;
  slug: string;
  labelKey: string;
  /** Product shown first in the tile and section when present. */
  preferredSlug?: string;
}

export const HOME_CATEGORIES: HomeCategory[] = [
  { category: 'Wellness', slug: 'wellness', labelKey: 'wellness', preferredSlug: 'beaumont-shiatsu-neck-massage-pillow' },
  { category: 'Geschenke für Paare', slug: 'geschenke-fuer-paare', labelKey: 'couplesGifts', preferredSlug: 'beaumont-moon-sun-bracelets' },
  { category: 'Beauty', slug: 'beauty', labelKey: 'beauty', preferredSlug: 'beaumont-led-mask' },
  { category: 'Schmuck', slug: 'schmuck', labelKey: 'jewellery', preferredSlug: 'beaumont-aurora-crystal-solitaire-necklace' },
  { category: 'Haushalt', slug: 'haushalt', labelKey: 'household', preferredSlug: 'beaumont-spin-scrubber' },
  { category: 'Küche', slug: 'kueche', labelKey: 'kitchen' },
  { category: 'Schlaf', slug: 'schlaf', labelKey: 'sleep' },
  { category: 'Reisen', slug: 'reisen', labelKey: 'travel' },
  { category: 'Smartphones', slug: 'smartphones', labelKey: 'smartphones' },
  { category: 'Computer & Laptops', slug: 'computer', labelKey: 'computers' },
  { category: 'TV & Projektoren', slug: 'tv-video', labelKey: 'tvVideo' },
  { category: 'Audio', slug: 'audio', labelKey: 'audio' },
  { category: 'E-Mobilität', slug: 'e-mobility', labelKey: 'eMobility' },
  { category: 'Smart Home', slug: 'smart-home', labelKey: 'smartHome' },
  { category: 'Technik', slug: 'technik', labelKey: 'techCategory' },
  { category: 'Zubehör', slug: 'zubehor', labelKey: 'accessories' },
  { category: 'Auto', slug: 'auto', labelKey: 'car' },
  { category: 'Haustiere', slug: 'haustiere', labelKey: 'pets' },
];

// Older category names that mean the same shelf as a current one.
const CATEGORY_ALIASES: Record<string, string> = {
  'Beauty & Pflege-Technik': 'Beauty',
  'Wellness & Entspannung': 'Wellness',
};

export function canonicalCategory(category: string): string {
  return CATEGORY_ALIASES[category] ?? category;
}

export function productsInCategory(products: Product[], category: string): Product[] {
  return products.filter((p) => canonicalCategory(p.category) === category);
}

function preferredFirst(products: Product[], preferredSlug?: string): Product[] {
  if (!preferredSlug) return products;
  const index = products.findIndex((p) => p.slug === preferredSlug);
  if (index <= 0) return products;
  return [products[index], ...products.slice(0, index), ...products.slice(index + 1)];
}

export interface CategoryTile extends HomeCategory {
  count: number;
  image: string;
  imageAlt: string;
}

/** Tiles come from the real catalogue: real counts, real product photos. */
export function buildCategoryTiles(products: Product[]): CategoryTile[] {
  const tiles: CategoryTile[] = [];
  for (const cat of HOME_CATEGORIES) {
    const items = preferredFirst(productsInCategory(products, cat.category), cat.preferredSlug);
    if (items.length === 0) continue;
    const lead = items.find((p) => p.images.length > 0) ?? items[0];
    tiles.push({
      ...cat,
      count: items.length,
      image: lead.images[0] ?? '',
      imageAlt: lead.name,
    });
  }
  return tiles;
}

export interface HomeSection {
  category: string;
  slug: string;
  labelKey: string;
  subtitleKey: string;
  products: Product[];
}

const SECTION_SUBTITLES: Record<string, string> = {
  Wellness: 'wellnessSectionSubtitle',
  'Geschenke für Paare': 'couplesSectionSubtitle',
  Beauty: 'beautySectionSubtitle',
  Schmuck: 'jewellerySectionSubtitle',
  Haushalt: 'homeSectionSubtitle',
};

/** First shelves on the landing page, in owner order. */
export const HOME_SECTION_CATEGORIES = ['Wellness', 'Geschenke für Paare', 'Beauty', 'Schmuck', 'Haushalt'];

export function buildHomeSections(products: Product[], perSection = 8): HomeSection[] {
  const sections: HomeSection[] = [];
  for (const category of HOME_SECTION_CATEGORIES) {
    const config = HOME_CATEGORIES.find((c) => c.category === category);
    if (!config) continue;
    const items = preferredFirst(productsInCategory(products, category), config.preferredSlug);
    if (items.length === 0) continue;
    sections.push({
      category,
      slug: config.slug,
      labelKey: config.labelKey,
      subtitleKey: SECTION_SUBTITLES[category] ?? 'mixedSectionSubtitle',
      products: items.slice(0, perSection),
    });
  }
  return sections;
}

const TECH_CATEGORIES = [
  'Smartphones', 'Computer & Laptops', 'TV & Projektoren', 'Audio',
  'E-Mobilität', 'Smart Home', 'Technik', 'Zubehör',
];

/** Electric/tech shelf, shown after wellness, gifts, beauty and home. */
export function buildTechSection(products: Product[], perSection = 8): Product[] {
  const picked: Product[] = [];
  const seen = new Set<string>();
  // One product per tech category first so the shelf stays varied.
  for (const category of TECH_CATEGORIES) {
    const first = productsInCategory(products, category)[0];
    if (first && !seen.has(first.id)) {
      seen.add(first.id);
      picked.push(first);
    }
  }
  for (const product of products) {
    if (picked.length >= perSection) break;
    if (TECH_CATEGORIES.includes(canonicalCategory(product.category)) && !seen.has(product.id)) {
      seen.add(product.id);
      picked.push(product);
    }
  }
  return picked.slice(0, perSection);
}

/** Hero picks: wellness, couples gift, beauty, jewellery. */
export const HERO_PRODUCT_SLUGS = [
  'beaumont-shiatsu-neck-massage-pillow',
  'beaumont-moon-sun-bracelets',
  'beaumont-crystal-hair-remover',
  'beaumont-aurora-crystal-solitaire-necklace',
];

export function buildHeroProducts(products: Product[]): Product[] {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const picks = HERO_PRODUCT_SLUGS
    .map((slug) => bySlug.get(slug))
    .filter((p): p is Product => Boolean(p));
  if (picks.length > 0) return picks;
  return products.slice(0, 4);
}

/**
 * A promo/deal badge is only honest on a product that can actually be
 * bought at a reduced price. Stock 0 or no real discount: no badge.
 */
export function isPromoEligible(product: Product): boolean {
  return product.stock > 0 && Boolean(product.discountPercentage && product.discountPercentage > 0);
}
