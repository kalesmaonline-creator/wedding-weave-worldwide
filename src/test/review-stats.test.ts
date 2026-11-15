import { describe, expect, it } from "vitest";
import { reviewTrustItem, summarizeRatings } from "@/lib/review-stats";

describe("homepage review trust item", () => {
  it("rounds the average to one decimal", () => {
    expect(summarizeRatings([5, 4, 4])).toEqual({ count: 3, average: 4.3 });
  });
  it("never shows more than 5", () => {
    expect(summarizeRatings([5, 5, 9]).average).toBe(5);
  });
  it("uses singular wording for one review", () => {
    expect(reviewTrustItem({ count: 1, average: 5 }, "en")?.[1]).toBe("From 1 real review");
    expect(reviewTrustItem({ count: 1, average: 5 }, "el")?.[1]).toBe("Από 1 πραγματική κριτική");
  });
  it("shows the real count and average", () => {
    expect(reviewTrustItem({ count: 2, average: 5 }, "en")).toEqual(["★★★★★ 5/5", "From 2 real reviews"]);
  });
  it("hides the item when there are no approved reviews", () => {
    expect(reviewTrustItem({ count: 0, average: 0 }, "el")).toBeNull();
  });
});
