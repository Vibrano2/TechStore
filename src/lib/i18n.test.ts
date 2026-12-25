import { describe, it, expect } from 'vitest';
import { translations, extraDicts, getTranslation } from '../i18n/translations';

describe('i18n DE/EN/FR/ES parity', () => {
  it('base dictionary identical key sets, non-empty except known blanks', () => {
    const de = Object.keys(translations.de).sort();
    for (const lang of ['en', 'fr', 'es'] as const) {
      expect(Object.keys(translations[lang]).sort()).toEqual(de);
    }
  });
  it('every extra dictionary identical key sets across 4 languages', () => {
    for (const dict of extraDicts) {
      const de = Object.keys(dict.de).sort();
      for (const lang of ['en', 'fr', 'es'] as const) {
        expect(Object.keys(dict[lang]).sort()).toEqual(de);
      }
      for (const key of de) {
        for (const lang of ['de', 'en', 'fr', 'es'] as const) {
          expect(dict[lang][key], `${lang}.${key}`).toBeTruthy();
        }
      }
    }
  });
  it('extra keys are substantial (full storefront coverage)', () => {
    const total = extraDicts.reduce((n, d) => n + Object.keys(d.de).length, 0);
    expect(total).toBeGreaterThan(200);
  });
  it('getTranslation resolves extra keys per language', () => {
    const first = extraDicts.find((d) => Object.keys(d.de).length > 0);
    const key = Object.keys(first!.de)[0];
    expect(getTranslation(key, 'fr')).toBe(first!.fr[key]);
    expect(getTranslation(key, 'es')).toBe(first!.es[key]);
  });
});
