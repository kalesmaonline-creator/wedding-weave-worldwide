/**
 * Price a new plan order would be locked at. Mirrors create_plan_order in the database, which stays the
 * only place that locks a price: this is used to SHOW the buyer the same amount before they pay.
 * Browser-safe: plain data and a pure function.
 */
export type PlanPricing = {
  early_bird_limit: number;
  standard_early: number;
  standard_regular: number;
  premium_early: number;
  premium_regular: number;
  offer_mode: string;
};

export function lockedPlanPrice(cfg: PlanPricing, earlyBirdTaken: number, plan: "standard" | "premium"): number {
  const early = cfg.offer_mode === "force_early" ? true : cfg.offer_mode === "force_regular" ? false : earlyBirdTaken < cfg.early_bird_limit;
  if (plan === "premium") return Number(early ? cfg.premium_early : cfg.premium_regular);
  return Number(early ? cfg.standard_early : cfg.standard_regular);
}

export type PlanQuote = {
  /** Total the buyer has to pay: plan (after its discount) plus the optional add-on. */
  amount: number;
  /** Discount percent applied by the typed code, or null. */
  percent: number | null;
  /** True when a pending order already locked the plan price, so a typed code is not applied. */
  locked: boolean;
  /** True when a typed code is neither a valid coupon nor an approved partner code. */
  codeInvalid: boolean;
};
