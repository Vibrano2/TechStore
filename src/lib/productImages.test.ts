import { describe, expect, it } from 'vitest';
import { productImageAlt } from './productImages';

describe('productImageAlt', () => {
  it('labels the four wired views from the filename', () => {
    expect(productImageAlt('Acer Aspire 5', '/products/acer-aspire-5-main.webp', 0))
      .toBe('Acer Aspire 5 – Hauptansicht');
    expect(productImageAlt('Acer Aspire 5', '/products/acer-aspire-5-infographic.webp', 1))
      .toBe('Acer Aspire 5 – Produktmerkmale');
    expect(productImageAlt('Acer Aspire 5', '/products/acer-aspire-5-lifestyle.webp', 2))
      .toBe('Acer Aspire 5 – Anwendungsansicht');
    expect(productImageAlt('Acer Aspire 5', '/products/acer-aspire-5-angle.webp', 3))
      .toBe('Acer Aspire 5 – Seitenansicht');
  });

  it('falls back to a numbered label for unknown images', () => {
    expect(productImageAlt('Produkt', '/media/other.png', 1))
      .toBe('Produkt – Detailansicht 2');
    expect(productImageAlt('Produkt', '', 0)).toBe('Produkt – Detailansicht 1');
  });
});
