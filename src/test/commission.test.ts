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
    expect(currentPrices(1)).toEqual({ standard: 79, premium: 149 });
    expect(currentPrices(0)).toEqual({ standard: 149, premium: 299 });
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
