import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  complianceRows,
  isEMobilityCategory,
  sanitizeSpecValue,
  shouldShowCompliance,
} from './compliance';
import { translations } from '../i18n/translations';
import { shouldSwallowDomMismatch } from './translateGuard';

const verified = {
  roadLegal: true,
  abeAvailable: true,
  insuranceRequired: true,
  registrationRequired: false,
  intendedUse: 'Public roads (DE)',
};

describe('e-mobility compliance (M7)', () => {
  it('detects e-mobility categories in DE/EN spellings', () => {
    expect(isEMobilityCategory('E-Mobilität')).toBe(true);
    expect(isEMobilityCategory('e-mobility')).toBe(true);
    expect(isEMobilityCategory('E-Scooter')).toBe(true);
    expect(isEMobilityCategory('Smartphones')).toBe(false);
    expect(isEMobilityCategory('')).toBe(false);
    expect(isEMobilityCategory(undefined)).toBe(false);
  });

  it('always shows the section for e-mobility, even without backend data', () => {
    expect(shouldShowCompliance({ category: 'E-Mobilität' })).toBe(true);
    expect(shouldShowCompliance({ category: 'Audio' })).toBe(false);
    expect(
      shouldShowCompliance({ category: 'Audio', eMobilityCompliance: verified }),
    ).toBe(true);
  });

  it('missing compliance data is unknown, never yes/no', () => {
    const rows = complianceRows({ category: 'E-Mobilität' });
    expect(rows.verified).toBe(false);
    expect(rows.roadLegal).toBe('unknown');
    expect(rows.abeAvailable).toBe('unknown');
    expect(rows.insuranceRequired).toBe('unknown');
    expect(rows.registrationRequired).toBe('unknown');
    expect(rows.intendedUse).toBe('unknown');
  });

  it('verified compliance data passes through unchanged', () => {
    const rows = complianceRows({
      category: 'E-Mobilität',
      eMobilityCompliance: verified,
    });
    expect(rows).toMatchObject({ verified: true, roadLegal: true, abeAvailable: true });
  });

  it('unverified road-legal spec claims are not repeated on the PDP', () => {
    const p = { category: 'E-Mobilität' };
    expect(sanitizeSpecValue('StVZO zugelassen mit K-Nummer', p, 'NV')).toBe('NV');
    expect(sanitizeSpecValue('Motor: 350 W', p, 'NV')).toBe('Motor: 350 W');
    expect(
      sanitizeSpecValue('StVZO zugelassen', { ...p, eMobilityCompliance: verified }, 'NV'),
    ).toBe('StVZO zugelassen');
    // Non-e-mobility products are untouched.
    expect(sanitizeSpecValue('ABE', { category: 'Audio' }, 'NV')).toBe('ABE');
  });
});

describe('i18n parity incl. legal/compliance chrome (M8)', () => {
  it('all four languages carry identical key sets', () => {
    const de = Object.keys(translations.de).sort();
    for (const lang of ['en', 'fr', 'es'] as const) {
      expect(Object.keys(translations[lang]).sort()).toEqual(de);
    }
    for (const key of [
      'complianceUnknown',
      'complianceNotVerified',
      'registrationRequired',
      'legalGermanNotice',
      'shippingPageTitle',
      'cookieSettings',
    ] as const) {
      expect(translations.de[key]).toBeTruthy();
    }
  });
});

describe('demo mode cannot self-activate (M9 regression)', () => {
  it('authApi has no localStorage/window-global demo switch', () => {
    const src = readFileSync('src/services/authApi.ts', 'utf8');
    expect(src).not.toMatch(/window\.[A-Za-z_]*[Dd]emo/);
    expect(src).not.toMatch(/localStorage\.getItem\([^)]*demo/);
    expect(src).not.toMatch(/VITE_[A-Z_]*DEMO/);
  });
});

describe('sitemap honesty (L4)', () => {
  it('lists only real static routes, no invented product URLs', () => {
    const xml = readFileSync('public/sitemap.xml', 'utf8');
    expect(xml).not.toContain('/product/');
    expect(xml).toContain('https://technikwelt.shop/shipping');
    expect((xml.match(/<url>/g) || []).length).toBeLessThanOrEqual(25);
  });
});

describe('Google Translate DOM guard scoping (L5)', () => {
  it('only swallows mismatches inside the app root', () => {
    expect(shouldSwallowDomMismatch(true, true)).toBe(true);
    expect(shouldSwallowDomMismatch(true, false)).toBe(false);
    expect(shouldSwallowDomMismatch(false, true)).toBe(false);
  });
});
