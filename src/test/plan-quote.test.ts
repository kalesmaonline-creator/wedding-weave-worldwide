import { describe, expect, it } from "vitest";
import { lockedPlanPrice, type PlanPricing } from "@/lib/plan-quote";
import { applyCoupon, findCoupon } from "@/lib/coupons";
import { orderTotal } from "@/lib/addons";
import { PARTNER_PACKAGES, PARTNER_PAYMENT_METHODS } from "@/lib/partner-b2b";

const cfg: PlanPricing = { early_bird_limit: 50, standard_early: 59, standard_regular: 99, premium_early: 119, premium_regular: 199, offer_mode: "auto" };

describe("payment quote", () => {
  it("quotes the early-bird price for the first 50 couples and the regular price after", () => {
    expect(lockedPlanPrice(cfg, 49, "standard")).toBe(59);
    expect(lockedPlanPrice(cfg, 49, "premium")).toBe(119);
    expect(lockedPlanPrice(cfg, 50, "standard")).toBe(99);
    expect(lockedPlanPrice(cfg, 50, "premium")).toBe(199);
  });

  it("follows a manually closed or extended offer", () => {
    expect(lockedPlanPrice({ ...cfg, offer_mode: "force_regular" }, 0, "premium")).toBe(199);
    expect(lockedPlanPrice({ ...cfg, offer_mode: "force_early" }, 80, "premium")).toBe(119);
  });

  it("quotes 95.20 for Premium with KALESMA20 and never discounts the add-on", () => {
    const coupon = findCoupon("KALESMA20", "premium", new Date("2027-01-10T12:00:00+02:00"));
    expect(coupon).not.toBeNull();
    expect(applyCoupon(lockedPlanPrice(cfg, 0, "premium"), coupon!)).toBe(95.2);
    expect(orderTotal(lockedPlanPrice(cfg, 0, "standard"), 19)).toBe(78);
  });
});

describe("B2B packages", () => {
  it("keeps the agreed package prices and credits", () => {
    expect(PARTNER_PACKAGES.map((p) => [p.credits, p.price, p.perEvent])).toEqual([[5, 395, 79], [15, 990, 66], [30, 1770, 59]]);
    for (const p of PARTNER_PACKAGES) expect(p.credits * p.perEvent).toBe(p.price);
  });

  it("accepts PayPal, IRIS and bank transfer only", () => {
    expect([...PARTNER_PAYMENT_METHODS].sort()).toEqual(["Bank Transfer", "IRIS", "PayPal"]);
  });
});
