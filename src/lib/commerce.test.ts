import { describe, expect, it } from 'vitest';
import { computeTotals, toggleCompareId, trackingLabel, cartLineTotal } from './commerce';

describe('computeTotals (coupon + shipping single source)', () => {
  it('free shipping at threshold after discount', () => {
    expect(computeTotals(60, 10, 'standard')).toMatchObject({ shipping: 0, total: 50 });
  });
  it('charges standard shipping below threshold after discount', () => {
    expect(computeTotals(55, 10, 'standard')).toMatchObject({ shipping: 4.9, total: 49.9 });
  });
  it('discount never exceeds subtotal; express always charged', () => {
    expect(computeTotals(20, 99, 'express')).toMatchObject({ discount: 20, shipping: 9.99, total: 9.99 });
  });
  it('empty cart ships free and totals zero', () => {
    expect(computeTotals(0, 0, 'standard').total).toBe(0);
  });
});

describe('compare selection', () => {
  it('toggles and caps at 4', () => {
    expect(toggleCompareId(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleCompareId(['a', 'b'], 'a')).toEqual(['b']);
    expect(toggleCompareId(['a', 'b', 'c', 'd'], 'e')).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('tracking honesty', () => {
  it('never invents carrier/tracking', () => {
    expect(trackingLabel({ status: 'confirmed', carrier: null, tracking_number: null }))
      .toBe('Noch nicht versendet');
    expect(trackingLabel({ status: 'shipped', carrier: 'dhl', tracking_number: '123' }))
      .toBe('DHL · 123');
    expect(trackingLabel({ status: 'cancelled', carrier: null, tracking_number: null }))
      .toBe('Storniert');
  });
});

describe('cart line total', () => {
  it('rounds and guards negatives', () => {
    expect(cartLineTotal(19.99, 3)).toBe(59.97);
    expect(cartLineTotal(-5, 2)).toBe(0);
  });
});
