/** Every confirmed booking through the platform carries a 5% service commission. */
export const COMMISSION_RATE = 0.05;
export const COMMISSION_LABEL = "5%";
export const FOUNDING_PARTNER_LIMIT = 30;

/** Date-only expiry is exclusive, matching PostgreSQL booking event_date comparison. */
export function foundingPartnerActive(until: string | null | undefined, date = new Date().toISOString().slice(0, 10)): boolean {
  return Boolean(until && /^\d{4}-\d{2}-\d{2}$/.test(until) && date.slice(0, 10) < until);
}

/**
 * Fallback pricing used only when the pricing_config table cannot be read
 * (e.g. before the migration is applied). The database row is the source of truth.
 */
export const EARLY_BIRD_LIMIT = 50;

export const PRICES = {
  earlyBird: { standard: 59, premium: 119 },
  regular: { standard: 99, premium: 199 },
} as const;

export type PriceSet = { standard: number; premium: number };
export type PlanPrices = { early: number; regular: number };

/** The spot counter appears only once at least this many spots are redeemed. */
export const SPOT_COUNTER_MIN_TAKEN = 10;

/** Commission on a booking, rounded to cents. */
export function commissionFor(gross: number, foundingPartnerUntil?: string | null, bookingDate?: string) {
  if (foundingPartnerActive(foundingPartnerUntil, bookingDate)) return 0;
  return Math.round(gross * COMMISSION_RATE * 100) / 100;
}

/** Prices in effect for the given number of early-bird places left (fallback helper). */
export function currentPrices(remaining: number): PriceSet {
  return remaining > 0 ? PRICES.earlyBird : PRICES.regular;
}

/** Whether the public "spots left" counter may be shown yet. */
export function showSpotCounter(taken: number): boolean {
  return taken >= SPOT_COUNTER_MIN_TAKEN;
}

/** The price a visitor sees for a paid plan, given the early-bird state. */
export function displayPrice(
  prices: { standard: PlanPrices; premium: PlanPrices },
  plan: "standard" | "premium",
  earlyActive: boolean,
): number {
  const p = prices[plan];
  return earlyActive ? p.early : p.regular;
}

/** 1200 -> "1200€", 60.5 -> "60.50€" */
export function money(value: number) {
  return `${Number.isInteger(value) ? value : value.toFixed(2)}€`;
}
