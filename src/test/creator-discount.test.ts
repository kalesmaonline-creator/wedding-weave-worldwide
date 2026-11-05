import { describe, expect, it } from "vitest";
import { applyCreatorDiscount } from "@/lib/creator-discount";

describe("creator code discount", () => {
  it("takes 15% off the 119€ Premium price", () => {
    expect(applyCreatorDiscount(119)).toBe(101.15);
  });
});

import { isGeneralDiscountCode } from "@/lib/creator-discount";
describe("general discount code", () => {
  it("accepts KALESMA15 in any case", () => {
    expect(isGeneralDiscountCode("kalesma15")).toBe(true);
    expect(isGeneralDiscountCode("VIP30")).toBe(false);
  });
});
