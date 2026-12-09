import { FREE_SHIPPING_THRESHOLD, PROMOS, SHIPPING_FLAT, TAX_RATE, promoRate, round2 } from './pricing';

describe('pricing', () => {
  it('rounds to two decimals without float drift', () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(27.919999999999998)).toBe(27.92);
    expect(round2(0)).toBe(0);
  });

  it('reads promo codes regardless of case and surrounding spaces', () => {
    expect(promoRate('welcome10')).toBe(0.1);
    expect(promoRate('  NORTHWAVE15 ')).toBe(0.15);
  });

  it('gives no discount for missing, empty or unknown codes', () => {
    expect(promoRate(null)).toBe(0);
    expect(promoRate(undefined)).toBe(0);
    expect(promoRate('')).toBe(0);
    expect(promoRate('FREESHIP')).toBe(0);
  });

  it('keeps the shipping and tax rules the cart and orders share', () => {
    expect(FREE_SHIPPING_THRESHOLD).toBe(100);
    expect(SHIPPING_FLAT).toBe(9.95);
    expect(TAX_RATE).toBe(0.08);
    expect(Object.keys(PROMOS)).toEqual(['WELCOME10', 'NORTHWAVE15']);
  });
});
