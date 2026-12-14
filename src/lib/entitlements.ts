/** Plan entitlements: what each package unlocks. Server functions enforce; UI mirrors. */
export type Plan = "free" | "standard" | "premium";

export const PLAN_RANK: Record<Plan, number> = { free: 0, standard: 1, premium: 2 };

/** Guest-list limits per package (pricing page: Free 20, Standard 150, Premium unlimited). */
export const GUEST_CAPS: Record<Plan, number> = { free: 20, standard: 150, premium: Number.POSITIVE_INFINITY };

export function planAllows(plan: Plan, required: Exclude<Plan, "free">): boolean {
  return PLAN_RANK[plan] >= PLAN_RANK[required];
}

export function guestCap(plan: Plan): number {
  return GUEST_CAPS[plan];
}

export function invitationHasWatermark(plan: Plan): boolean {
  return plan !== "premium";
}

/** Seating chart is a Standard+ tool; admins bypass the gate. */
export function seatingAllowed(plan: Plan, isAdmin: boolean): boolean {
  return isAdmin || plan !== "free";
}

/** Highest paid plan wins; only confirmed (paid) purchases count. */
export function planFromPurchases(rows: Array<{ plan: string; status: string }>): Plan {
  const paid = rows.filter((r) => r.status === "paid");
  if (paid.some((r) => r.plan === "premium")) return "premium";
  // The "Basic + Live Photo Stream" bundle unlocks Basic as well.
  if (paid.some((r) => r.plan === "standard" || r.plan === "basic_lps")) return "standard";
  return "free";
}

/** Live Photo Stream: included in Premium, or bought as the add-on / bundle. Only paid rows count. */
export function hasLivePhotoStream(rows: Array<{ plan: string; status: string }>): boolean {
  return rows.some((r) => r.status === "paid" && (r.plan === "premium" || r.plan === "live_photo_stream" || r.plan === "basic_lps"));
}
