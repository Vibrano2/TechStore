// Pure commerce logic shared by checkout/compare/tracking (tested).
export interface ShippingConfig {
  freeShippingThreshold: number;
  standardShipping: number;
  expressShipping: number;
}

export const DEFAULT_SHIPPING: ShippingConfig = {
  freeShippingThreshold: 50,
  standardShipping: 4.9,
  expressShipping: 9.99,
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function computeTotals(
  subtotal: number,
  discount: number,
  shippingMethod: 'standard' | 'express',
  config: ShippingConfig = DEFAULT_SHIPPING,
) {
  const safeDiscount = Math.max(0, Math.min(round2(discount), round2(subtotal)));
  const afterDiscount = round2(subtotal - safeDiscount);
  const shipping =
    subtotal === 0
      ? 0
      : shippingMethod === 'express'
        ? config.expressShipping
        : afterDiscount >= config.freeShippingThreshold
          ? 0
          : config.standardShipping;
  const total = round2(afterDiscount + shipping);
  const vat = round2(total - total / 1.19);
  return { subtotal: round2(subtotal), discount: safeDiscount, shipping, total, vat };
}

export const MAX_COMPARE = 4;

export function toggleCompareId(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter((x) => x !== id);
  if (ids.length >= MAX_COMPARE) return ids;
  return [...ids, id];
}

export function trackingLabel(info: {
  status: string;
  carrier: string | null;
  tracking_number: string | null;
}): string {
  // Honest states only: no carrier/tracking is invented client-side.
  if (info.tracking_number && info.carrier) {
    return `${info.carrier.toUpperCase()} · ${info.tracking_number}`;
  }
  if (info.status === 'shipped') return 'Versendet – Sendungsnummer folgt';
  if (info.status === 'cancelled') return 'Storniert';
  if (info.status === 'delivered') return 'Zugestellt';
  return 'Noch nicht versendet';
}

export function cartLineTotal(price: number, quantity: number): number {
  return round2(Math.max(0, price) * Math.max(0, Math.floor(quantity)));
}
