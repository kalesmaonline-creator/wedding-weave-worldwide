import { describe, it, expect } from "vitest";
import { originalText, starValue } from "@/lib/google-reviews";
describe("google reviews", () => {
  it("drops Google translation", () => expect(originalText("Τέλειο!\n\n(Translated by Google)\nPerfect!")).toBe("Τέλειο!"));
  it("maps stars", () => { expect(starValue("FIVE")).toBe(5); expect(starValue(undefined)).toBe(0); });
});
