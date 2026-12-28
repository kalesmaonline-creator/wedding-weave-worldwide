/**
 * Public discount codes, validated on the server when a buyer requests a payment.
 * Browser-safe: plain data and pure functions. The price itself is always computed on the server
 * (see requestIrisPayment); the browser only displays what the server returns.
 *
 * Rules: one code per order (it replaces a partner code, they never stack) and a hard cap of 20%.
 * Dates use the Athens offset (UTC+02:00 in winter, UTC+03:00 in summer).
 */
export type PaidPlan = "standard" | "premium";

export type Coupon = {
  code: string;
  /** Fraction taken off, e.g. 0.2 for 20%. */
  rate: number;
  plans: readonly PaidPlan[];
  /** Inclusive start, exclusive end (ISO with offset). Omit for no limit. */
  from?: string;
  until?: string;
};

export const MAX_COUPON_RATE = 0.2;

export const COUPONS: readonly Coupon[] = [
  // Promised by the checklist email and the on-site popup; before this they were only applied by hand.
  { code: "KALESMA15", rate: 0.15, plans: ["premium"] },
  { code: "KALESMA20", rate: 0.2, plans: ["premium"] },
  // Black Friday 27-30 November 2026 (Athens time). 20% of 119 EUR is exactly 95.20 EUR.
  { code: "BF2027", rate: 0.2, plans: ["premium"], from: "2026-11-27T00:00:00+02:00", until: "2026-12-01T00:00:00+02:00" },
  // Shown at the 40-guest free limit: 20% off Basic (standard, 59 EUR) and Premium (119 EUR).
  { code: "LIMIT40", rate: 0.2, plans: ["standard", "premium"] },
];

export const BLACK_FRIDAY = { code: "BF2027", from: "2026-11-27T00:00:00+02:00", until: "2026-12-01T00:00:00+02:00" } as const;
/** Real dated offer for the 2027 season launch (inclusive through 31 January 2027, Athens time). */
export const SEASON_OFFER = { code: "KALESMA20", from: "2026-12-28T00:00:00+02:00", until: "2027-02-01T00:00:00+02:00" } as const;

export function couponActive(c: Coupon, now: Date = new Date()): boolean {
  const t = now.getTime();
  if (c.from && t < new Date(c.from).getTime()) return false;
  if (c.until && t >= new Date(c.until).getTime()) return false;
  return true;
}

/** Returns the coupon for a typed code, plan and moment, or null when it is unknown, expired or for another plan. */
export function findCoupon(code: string, plan: PaidPlan, now: Date = new Date()): Coupon | null {
  const wanted = code.trim().toUpperCase();
  if (!wanted) return null;
  const c = COUPONS.find((x) => x.code === wanted);
  if (!c || !c.plans.includes(plan) || !couponActive(c, now)) return null;
  return c.rate > MAX_COUPON_RATE ? null : c;
}

/** Price after the coupon, rounded to cents. */
export function applyCoupon(amount: number, c: Coupon): number {
  return Math.round(amount * (1 - c.rate) * 100) / 100;
}
