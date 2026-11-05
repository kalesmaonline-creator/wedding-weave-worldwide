/** Discount a buyer gets when they type a valid approved partner/creator code at checkout. */
export const CREATOR_DISCOUNT_RATE = 0.15;

/** General 15% code that works without a linked creator (no commission is credited). */
export const GENERAL_DISCOUNT_CODE = "KALESMA15";

export function isGeneralDiscountCode(code: string): boolean {
  return code.trim().toUpperCase() === GENERAL_DISCOUNT_CODE;
}

/** Price after the creator discount, rounded to cents. */
export function applyCreatorDiscount(amount: number): number {
  return Math.round(amount * (1 - CREATOR_DISCOUNT_RATE) * 100) / 100;
}
