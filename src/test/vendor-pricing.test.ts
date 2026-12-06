import { describe, expect, it } from "vitest";
import { LANGS } from "@/lib/i18n";
import { VENDOR_COMMISSION_PCT, VENDOR_PRICING, VENDOR_PRO_MONTH, VENDOR_PRO_YEAR, WHOLE_WEDDING } from "@/lib/vendor-pricing";

const pct = (s: string) => Number(s.replace("%", ""));

describe("vendor pricing", () => {
  it("keeps the agreed numbers", () => {
    expect(VENDOR_PRO_MONTH).toBe(19);
    expect(VENDOR_PRO_YEAR).toBe(190);
    expect(VENDOR_COMMISSION_PCT).toBe(5);
  });

  it("offers a free tier with no recurring fee and a 5% commission on both tiers", () => {
    for (const lang of LANGS) {
      const c = VENDOR_PRICING[lang.code];
      const [free, pro] = c.tiers;
      expect(free.price).toBe("0€");
      expect(free.period).not.toMatch(/19/);
      const commission = c.rows.find((r) => r[1] === "5%" || r[2] === "5%");
      expect(commission, `missing 5% row in ${lang.code}`).toBeDefined();
      expect(pct(String(commission![1]))).toBe(VENDOR_COMMISSION_PCT);
      expect(pct(String(commission![2]))).toBe(VENDOR_COMMISSION_PCT);
      expect(String(pro.price).replace("€", "")).toBe(String(VENDOR_PRO_MONTH));
    }
  });

  it("keeps every language on the same rows and tiers", () => {
    const sizes = LANGS.map((l) => [VENDOR_PRICING[l.code].rows.length, VENDOR_PRICING[l.code].tiers.length]);
    for (const s of sizes) expect(s).toEqual(sizes[0]);
    expect(sizes[0]).toEqual([9, 2]);
  });

  it("shows the whole wedding journey in every language", () => {
    for (const lang of LANGS) {
      const w = WHOLE_WEDDING[lang.code];
      expect(w.steps.length).toBe(7);
      for (const s of w.steps) {
        expect(s.t.trim().length).toBeGreaterThan(0);
        expect(s.d.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
