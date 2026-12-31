import { describe, it, expect } from 'vitest';
import type { Product } from '../types';
import {
  buildCategoryTiles,
  buildHeroProducts,
  buildHomeSections,
  buildTechSection,
  isPromoEligible,
} from './homeCatalogue';

function product(partial: Partial<Product> & Pick<Product, 'id' | 'slug' | 'category'>): Product {
  return {
    name: partial.slug,
    brand: 'BEAUMONT',
    shortDescription: '',
    description: '',
    price: 10,
    currency: 'EUR',
    rating: 0,
    reviewCount: 0,
    stock: 0,
    images: [`/products/${partial.slug}-1.jpg`],
    badges: [],
    specifications: {},
    warranty: '',
    delivery: '',
    featured: false,
    isNew: false,
    ...partial,
  };
}

const catalogue: Product[] = [
  product({ id: '1', slug: 'phone', category: 'Smartphones' }),
  product({ id: '2', slug: 'beaumont-moon-sun-bracelets', category: 'Geschenke für Paare' }),
  product({ id: '3', slug: 'beaumont-shiatsu-neck-massage-pillow', category: 'Wellness', featured: true }),
  product({ id: '4', slug: 'beaumont-led-mask', category: 'Beauty' }),
  product({ id: '5', slug: 'beaumont-aurora-crystal-solitaire-necklace', category: 'Schmuck' }),
  product({ id: '6', slug: 'beaumont-spin-scrubber', category: 'Haushalt' }),
  product({ id: '7', slug: 'tv', category: 'TV & Projektoren' }),
];

describe('home catalogue ordering', () => {
  it('tiles lead with wellness, couples, beauty, jewellery, home, then tech', () => {
    const tiles = buildCategoryTiles(catalogue);
    expect(tiles.map((t) => t.category)).toEqual([
      'Wellness', 'Geschenke für Paare', 'Beauty', 'Schmuck', 'Haushalt',
      'Smartphones', 'TV & Projektoren',
    ]);
    expect(tiles[0].count).toBe(1);
    expect(tiles[0].image).toContain('shiatsu');
    expect(tiles[1].image).toContain('moon-sun');
  });

  it('sections lead with wellness and couples, tech is separate and later', () => {
    const sections = buildHomeSections(catalogue);
    expect(sections.map((s) => s.category)).toEqual([
      'Wellness', 'Geschenke für Paare', 'Beauty', 'Schmuck', 'Haushalt',
    ]);
    expect(sections[0].products[0].slug).toBe('beaumont-shiatsu-neck-massage-pillow');
    expect(sections[1].products[0].slug).toBe('beaumont-moon-sun-bracelets');
    expect(buildTechSection(catalogue).map((p) => p.slug)).toEqual(['phone', 'tv']);
  });

  it('hero picks wellness and couples first', () => {
    expect(buildHeroProducts(catalogue).map((p) => p.slug)).toEqual([
      'beaumont-shiatsu-neck-massage-pillow',
      'beaumont-moon-sun-bracelets',
      'beaumont-aurora-crystal-solitaire-necklace',
    ]);
  });

  it('promo badge only for in-stock discounted products', () => {
    expect(isPromoEligible(product({ id: 'a', slug: 'a', category: 'Wellness', stock: 0, discountPercentage: 20 }))).toBe(false);
    expect(isPromoEligible(product({ id: 'b', slug: 'b', category: 'Wellness', stock: 3 }))).toBe(false);
    expect(isPromoEligible(product({ id: 'c', slug: 'c', category: 'Wellness', stock: 3, discountPercentage: 20 }))).toBe(true);
  });
});
