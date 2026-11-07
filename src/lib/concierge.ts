/**
 * VIP Concierge ("Done-For-You" setup) — launch pricing.
 * Early price applies to the first `limit` couples. When those are taken, set
 * `earlyActive` to false and the page shows the regular price automatically.
 */
export const CONCIERGE = {
  early: 199,
  regular: 299,
  limit: 50,
  earlyActive: true,
} as const;

export const checklistCoupon = "KALESMA15";

export function waLink(text: string): string {
  return `https://wa.me/306934489451?text=${encodeURIComponent(text)}`;
}
