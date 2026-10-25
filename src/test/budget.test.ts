import { describe, it, expect } from "vitest";
import { splitBudget, BUDGET_SPLIT } from "@/components/HomeExtras";
describe("budget split", () => {
  it("percentages sum to 100", () => expect(BUDGET_SPLIT.reduce((a, b) => a + b.pct, 0)).toBe(100));
  it("10000€ gives 4500€ venue/catering", () => expect(splitBudget(10000)[0]?.amount).toBe(4500));
});
