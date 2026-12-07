export const CURRENCY = 'USD';
export const FREE_SHIPPING_THRESHOLD = 100;
export const SHIPPING_FLAT = 9.95;
export const TAX_RATE = 0.08;

export const PROMOS: Record<string, number> = {
  WELCOME10: 0.1,
  NORTHWAVE15: 0.15,
};

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function promoRate(code: string | null | undefined): number {
  if (!code) {
    return 0;
  }
  return PROMOS[code.trim().toUpperCase()] ?? 0;
}
