import { describe, expect, it } from "vitest";
import { guestCap, planAllows, planFromPurchases, PLAN_RANK, seatingAllowed } from "@/lib/entitlements";

// Package rules from the pricing page: Free up to 20 guests, Standard 150, Premium unlimited.
describe("plan entitlements", () => {
  it("ranks free < standard < premium", () => {
    expect(PLAN_RANK.free).toBeLessThan(PLAN_RANK.standard);
    expect(PLAN_RANK.standard).toBeLessThan(PLAN_RANK.premium);
  });

  it("standard unlocks Standard features, but not Premium ones", () => {
    expect(planAllows("standard", "standard")).toBe(true);
    expect(planAllows("standard", "premium")).toBe(false);
  });

  it("premium unlocks everything; free unlocks nothing paid", () => {
    expect(planAllows("premium", "premium")).toBe(true);
    expect(planAllows("premium", "standard")).toBe(true);
    expect(planAllows("free", "standard")).toBe(false);
    expect(planAllows("free", "premium")).toBe(false);
  });

  it("caps guests at 20 / 150 / unlimited", () => {
    expect(guestCap("free")).toBe(20);
    expect(guestCap("standard")).toBe(150);
    expect(guestCap("premium")).toBe(Number.POSITIVE_INFINITY);
  });

  it("locks the seating chart for free plans, opens it for paid plans and admins", () => {
    expect(seatingAllowed("free", false)).toBe(false);
    expect(seatingAllowed("standard", false)).toBe(true);
    expect(seatingAllowed("premium", false)).toBe(true);
    expect(seatingAllowed("free", true)).toBe(true);
  });

  it("derives the plan from the highest confirmed purchase only", () => {
    expect(planFromPurchases([])).toBe("free");
    expect(planFromPurchases([{ plan: "standard", status: "pending" }])).toBe("free");
    expect(planFromPurchases([{ plan: "standard", status: "paid" }])).toBe("standard");
    expect(planFromPurchases([
      { plan: "standard", status: "paid" },
      { plan: "premium", status: "paid" },
    ])).toBe("premium");
    // A refunded/failed premium request must not unlock Premium.
    expect(planFromPurchases([
      { plan: "standard", status: "paid" },
      { plan: "premium", status: "refunded" },
    ])).toBe("standard");
  });
});
