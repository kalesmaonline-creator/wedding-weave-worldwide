import { describe, expect, it } from "vitest";
import { COMMISSION_RATE, EARLY_BIRD_LIMIT, PRICES, commissionFor, currentPrices } from "@/lib/commission";
import { dictionaries } from "@/lib/i18n";

describe("commission and early-bird rules", () => {
  it("takes 5% of every confirmed booking", () => {
    expect(COMMISSION_RATE).toBe(0.05);
    expect(commissionFor(1200)).toBe(60);
    expect(commissionFor(1)).toBe(0.05);
    expect(commissionFor(0)).toBe(0);
  });

  it("switches to regular prices automatically after the first 50 couples", () => {
    expect(EARLY_BIRD_LIMIT).toBe(50);
    expect(currentPrices(1)).toEqual({ standard: 59, premium: 119 });
    expect(currentPrices(0)).toEqual({ standard: 119, premium: 239 });
  });

  it("shows remaining-spots badge copy and Basic/Premium 59/119 early and 119/239 regular prices in all three languages", () => {
    for (const lang of ["en", "el", "it"] as const) {
      const p = dictionaries[lang].pricing;
      expect(p.spotsLeft).toContain("{n}");
      expect(p.regularPrices).toEqual(["119€", "239€"]);
      expect(p.plans.map((x) => x.price)).toEqual(["59€", "119€"]);
      expect(p.vendorsFree).toContain("5%");
      expect(p.regularNote.length).toBeGreaterThan(10);
      expect(p.earlyOver.length).toBeGreaterThan(10);
    }
  });

  it("ships admin and vendor application copy in all three languages", () => {
    for (const lang of ["en", "el", "it"] as const) {
      expect(dictionaries[lang].admin.approve.trim().length).toBeGreaterThan(1);
      expect(dictionaries[lang].admin.commission).toContain("5%");
      expect(dictionaries[lang].admin.sub.trim().length).toBeGreaterThan(10);
      expect(dictionaries[lang].vendorApply.submit.trim().length).toBeGreaterThan(1);
    }
  });
});
