import { describe, expect, it } from "vitest";
import {
  COMMISSION_RATE,
  EARLY_BIRD_LIMIT,
  PRICES,
  SPOT_COUNTER_MIN_TAKEN,
  commissionFor,
  currentPrices,
  displayPrice,
  showSpotCounter,
} from "@/lib/commission";
import { dictionaries } from "@/lib/i18n";

describe("commission and early-bird rules", () => {
  it("takes 5% of every confirmed booking", () => {
    expect(COMMISSION_RATE).toBe(0.05);
    expect(commissionFor(1200)).toBe(60);
    expect(commissionFor(1)).toBe(0.05);
    expect(commissionFor(0)).toBe(0);
  });

  it("keeps the fallback prices at the agreed early-bird and regular amounts", () => {
    expect(EARLY_BIRD_LIMIT).toBe(50);
    expect(PRICES.earlyBird).toEqual({ standard: 59, premium: 119 });
    expect(PRICES.regular).toEqual({ standard: 99, premium: 199 });
    expect(currentPrices(1)).toEqual(PRICES.earlyBird);
    expect(currentPrices(0)).toEqual(PRICES.regular);
  });

  it("shows the spot counter only after the first 10 redemptions", () => {
    expect(SPOT_COUNTER_MIN_TAKEN).toBe(10);
    expect(showSpotCounter(9)).toBe(false);
    expect(showSpotCounter(10)).toBe(true);
    expect(showSpotCounter(50)).toBe(true);
  });

  it("shows the early price while the offer is active and the regular price afterwards", () => {
    const prices = { standard: { early: 59, regular: 99 }, premium: { early: 119, regular: 199 } };
    expect(displayPrice(prices, "standard", true)).toBe(59);
    expect(displayPrice(prices, "premium", true)).toBe(119);
    expect(displayPrice(prices, "standard", false)).toBe(99);
    expect(displayPrice(prices, "premium", false)).toBe(199);
  });

  it("has no hardcoded euro prices in the pricing copy of any language", () => {
    for (const lang of ["en", "el", "it"] as const) {
      const p = dictionaries[lang].pricing;
      for (const key of ["early", "note", "regularNote", "earlyOver", "spotsLeft", "vendorsFree"] as const) {
        expect(p[key], `${lang}.pricing.${key}`).not.toMatch(/\d+\s*€|€\s*\d+/);
      }
      for (const plan of p.plans) {
        expect(plan.price).toBe("");
        expect(plan.f.every((f) => !/\d+\s*€|€\s*\d+/.test(f))).toBe(true);
      }
      expect(p.note).toContain("{limit}");
      expect(p.note).toContain("{standard}");
      expect(p.note).toContain("{premium}");
      expect(p.spotsLeft).toContain("{n}");
      expect(p.vendorsFree).toContain("5%");
      expect(p.earlyOver.length).toBeGreaterThan(10);
    }
  });

  it("ships admin pricing copy with a {limit} counter title in all three languages", () => {
    for (const lang of ["en", "el", "it"] as const) {
      const a = dictionaries[lang].admin;
      expect(a.counterTitle).toContain("{limit}");
      expect(a.pricingTitle.length).toBeGreaterThan(3);
      expect(a.savePricing.length).toBeGreaterThan(3);
      expect(a.approve.trim().length).toBeGreaterThan(1);
      expect(a.commission).toContain("5%");
      expect(a.sub.trim().length).toBeGreaterThan(10);
      expect(dictionaries[lang].vendorApply.submit.trim().length).toBeGreaterThan(1);
    }
  });
});
