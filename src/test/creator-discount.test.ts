import { describe, expect, it } from "vitest";
import { applyCreatorDiscount } from "@/lib/creator-discount";

describe("creator code discount", () => {
  it("takes 15% off the 119€ Premium price", () => {
    expect(applyCreatorDiscount(119)).toBe(101.15);
  });
});
