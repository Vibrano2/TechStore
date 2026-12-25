// E-mobility compliance presentation logic (M7).
// Rule (PRD/AGENTS.md): every e-mobility product shows its German
// compliance status, and an unverified product is never presented as
// road legal. Missing backend data renders as "not verified /
// unknown", never as yes/no.
import type { Product } from '../types';

export type ComplianceValue = boolean | 'unknown';

export interface ComplianceRows {
  roadLegal: ComplianceValue;
  abeAvailable: ComplianceValue;
  insuranceRequired: ComplianceValue;
  registrationRequired: ComplianceValue;
  intendedUse: string | 'unknown';
  /** True only when the backend supplied a compliance block. */
  verified: boolean;
}

const E_MOBILITY_CATEGORY =
  /(e[-\s]?mobilit|e[-\s]?scooter|e[-\s]?bike|pedelec|elektroroller|elektrofahrrad|elektromoped|elektro[-\s]?roller)/i;

export function isEMobilityCategory(category: string | undefined | null): boolean {
  return !!category && E_MOBILITY_CATEGORY.test(category);
}

/** Show the compliance section for e-mobility categories, and whenever
 *  the backend supplied a compliance block regardless of category. */
export function shouldShowCompliance(
  product: Pick<Product, 'category' | 'eMobilityCompliance'>,
): boolean {
  return isEMobilityCategory(product.category) || !!product.eMobilityCompliance;
}

export function complianceRows(
  product: Pick<Product, 'category' | 'eMobilityCompliance'>,
): ComplianceRows {
  const c = product.eMobilityCompliance;
  if (!c) {
    return {
      roadLegal: 'unknown',
      abeAvailable: 'unknown',
      insuranceRequired: 'unknown',
      registrationRequired: 'unknown',
      intendedUse: 'unknown',
      verified: false,
    };
  }
  return {
    roadLegal: c.roadLegal,
    abeAvailable: c.abeAvailable,
    insuranceRequired: c.insuranceRequired,
    registrationRequired: c.registrationRequired,
    intendedUse: c.intendedUse || 'unknown',
    verified: true,
  };
}

// Spec text asserting German road legality / approval. Such a claim is
// only shown when the backend compliance block verifies roadLegal;
// otherwise it is replaced with an honest not-verified marker so the
// PDP never repeats an unverified claim (audit M7).
const ROAD_LEGAL_CLAIM =
  /(stvzo|straßenzulassung|strassenzulassung|road[-\s]?legal|k[-\s]?nummer|\babe\b|allgemeine betriebserlaubnis)/i;

export function sanitizeSpecValue(
  value: string,
  product: Pick<Product, 'category' | 'eMobilityCompliance'>,
  notVerifiedLabel: string,
): string {
  if (!isEMobilityCategory(product.category) && !product.eMobilityCompliance) {
    return value;
  }
  if (product.eMobilityCompliance?.roadLegal === true) return value;
  return ROAD_LEGAL_CLAIM.test(value) ? notVerifiedLabel : value;
}
