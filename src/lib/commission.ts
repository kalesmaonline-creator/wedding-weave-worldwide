/** Every confirmed booking through the platform carries a 5% service commission. */
export const COMMISSION_RATE = 0.05;
export const COMMISSION_LABEL = "5%";
export const FOUNDING_PARTNER_LIMIT = 30;

/** Date-only expiry is exclusive, matching PostgreSQL booking event_date comparison. */
export function foundingPartnerActive(until: string | null | undefined, date = new Date().toISOString().slice(0, 10)): boolean {
  return Boolean(until && /^\d{4}-\d{2}-\d{2}$/.test(until) && date.slice(0, 10) < until);
}

/** Early-bird pricing applies to the first 50 couples, then switches automatically. */
export const EARLY_BIRD_LIMIT = 50;

export const PRICES = {
  earlyBird: { standard: 59, premium: 119 },
  regular: { standard: 119, premium: 239 },
} as const;

export type PriceSet = { standard: number; premium: number };

/** Commission on a booking, rounded to cents. */
export function commissionFor(gross: number, foundingPartnerUntil?: string | null, bookingDate?: string) {
  if (foundingPartnerActive(foundingPartnerUntil, bookingDate)) return 0;
  return Math.round(gross * COMMISSION_RATE * 100) / 100;
}

/** Prices in effect for the given number of early-bird places left. */
export function currentPrices(remaining: number): PriceSet {
  return remaining > 0 ? PRICES.earlyBird : PRICES.regular;
}

/** 1200 -> "1200€", 60.5 -> "60.50€" */
export function money(value: number) {
  return `${Number.isInteger(value) ? value : value.toFixed(2)}€`;
}
