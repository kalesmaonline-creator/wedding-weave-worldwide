/** Discount a buyer gets when they type a valid approved partner/creator code at checkout. */
export const CREATOR_DISCOUNT_RATE = 0.15;

/** Price after the creator discount, rounded to cents. */
export function applyCreatorDiscount(amount: number): number {
  return Math.round(amount * (1 - CREATOR_DISCOUNT_RATE) * 100) / 100;
}
