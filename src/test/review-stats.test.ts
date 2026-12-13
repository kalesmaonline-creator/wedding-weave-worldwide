import { describe, expect, it } from "vitest";
import { reviewTrustItem, summarizeRatings } from "@/lib/review-stats";

describe("homepage review trust item", () => {
  it("rounds the average to one decimal", () => {
    expect(summarizeRatings([5, 4, 4])).toEqual({ count: 3, average: 4.3 });
  });
  it("never shows more than 5", () => {
    expect(summarizeRatings([5, 5, 9]).average).toBe(5);
  });
  it.each([0, 1, 2, 14])("hides the rating below 15 approved reviews (count %s)", (count) => {
    expect(reviewTrustItem({ count, average: 5 }, "el")).toBeNull();
  });
  it("shows the real count and average from 15 approved reviews", () => {
    expect(reviewTrustItem({ count: 15, average: 5 }, "en")).toEqual(["★★★★★ 5/5", "From 15 real reviews"]);
    expect(reviewTrustItem({ count: 15, average: 4.8 }, "el")?.[1]).toBe("Από 15 πραγματικές κριτικές");
  });
  it("hides the item when there are no approved reviews", () => {
    expect(reviewTrustItem({ count: 0, average: 0 }, "el")).toBeNull();
  });
});
