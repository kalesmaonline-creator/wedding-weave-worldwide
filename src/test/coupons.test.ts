import { describe, expect, it } from "vitest";
import { applyCoupon, findCoupon, MAX_COUPON_RATE, COUPONS, SEASON_OFFER } from "@/lib/coupons";

describe("coupons", () => {
  it("never exceeds the 20% cap", () => {
    expect(COUPONS.every((c) => c.rate <= MAX_COUPON_RATE)).toBe(true);
  });

  it("accepts a code case-insensitively and only for its plan", () => {
    expect(findCoupon(" kalesma15 ", "premium")?.rate).toBe(0.15);
    expect(findCoupon("KALESMA15", "standard")).toBeNull();
    expect(findCoupon("NOPE", "premium")).toBeNull();
    expect(findCoupon("", "premium")).toBeNull();
  });

  it("limits Black Friday to 27-30 November 2026 (Athens)", () => {
    expect(findCoupon("BF2027", "premium", new Date("2026-11-26T21:59:59Z"))).toBeNull();
    expect(findCoupon("BF2027", "premium", new Date("2026-11-26T22:00:00Z"))?.rate).toBe(0.2);
    expect(findCoupon("BF2027", "premium", new Date("2026-11-30T21:59:59Z"))?.rate).toBe(0.2);
    expect(findCoupon("BF2027", "premium", new Date("2026-11-30T22:00:00Z"))).toBeNull();
  });

  it("20% off 119 EUR is exactly 95.20 EUR", () => {
    const c = findCoupon("BF2027", "premium", new Date("2026-11-28T12:00:00Z"));
    expect(c && applyCoupon(119, c)).toBe(95.2);
  });

  it("LIMIT40 gives 20% on Basic and Premium only", () => {
    expect(findCoupon("limit40", "standard")?.rate).toBe(0.2);
    expect(findCoupon("LIMIT40", "premium")?.rate).toBe(0.2);
    const b = findCoupon("LIMIT40", "standard");
    const p = findCoupon("LIMIT40", "premium");
    expect(b && applyCoupon(59, b)).toBe(47.2);
    expect(p && applyCoupon(119, p)).toBe(95.2);
  });

  it("KALESMA20 (Season 2027 offer) gives 95.20 EUR on Premium and ends after 31 January 2027", () => {
    const c = findCoupon(SEASON_OFFER.code, "premium");
    expect(c && applyCoupon(119, c)).toBe(95.2);
    expect(findCoupon(SEASON_OFFER.code, "standard")).toBeNull();
    expect(new Date(SEASON_OFFER.until).toISOString()).toBe("2027-01-31T22:00:00.000Z");
  });
});
