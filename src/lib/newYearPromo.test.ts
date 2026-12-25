import { describe, it, expect } from 'vitest';
import { NEW_YEAR_PROMO_END } from '../components/home/NewYearPromo';
import { getTranslation } from '../i18n/translations';

describe('New Year promo', () => {
  it('ends 1 Jan 2027 23:59 Europe/Berlin', () => {
    expect(NEW_YEAR_PROMO_END.toISOString()).toBe('2027-01-01T22:59:59.000Z');
  });
  it('has promo strings in all 4 languages, no em dash', () => {
    for (const lang of ['de', 'en', 'fr', 'es'] as const) {
      for (const key of ['nyTitle', 'nyRailTitle', 'nyDealBadge', 'nyEnds', 'nyCta']) {
        const value = getTranslation(key, lang);
        expect(value, `${lang}.${key}`).toBeTruthy();
        expect(value).not.toContain('—');
      }
    }
  });
});
