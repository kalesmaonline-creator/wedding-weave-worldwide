import { describe, expect, it } from "vitest";
import { QUICK_FILL_MAX, cleanQuickFillPrompt, sanitizeQuickFill } from "@/lib/quick-fill";

describe("AI quick fill", () => {
  it("accepts one sentence and collapses whitespace", () => {
    expect(cleanQuickFillPrompt("  Wedding of Nikos\n and Maria on July 15 in Patras ")).toBe("Wedding of Nikos and Maria on July 15 in Patras");
  });
  it("rejects input that is too short, too long or not text", () => {
    expect(() => cleanQuickFillPrompt("Γάμος")).toThrow("QUICK_FILL_TOO_SHORT");
    expect(() => cleanQuickFillPrompt("a".repeat(QUICK_FILL_MAX + 1))).toThrow("QUICK_FILL_TOO_LONG");
    expect(() => cleanQuickFillPrompt(42)).toThrow("QUICK_FILL_INVALID");
  });
  it("keeps only a look the editor offers for that event type", () => {
    expect(sanitizeQuickFill({ kind: "wedding", theme: "party-balloons" }).theme).toBe("photo-santorini");
    expect(sanitizeQuickFill({ kind: "christening", theme: "christening-sky" }).theme).toBe("christening-sky");
    expect(sanitizeQuickFill({ kind: "nonsense", theme: "#ff0000" })).toMatchObject({ kind: "wedding", theme: "photo-santorini" });
  });
  it("drops invalid dates and times and caps text to the editor limits", () => {
    const r = sanitizeQuickFill({ kind: "wedding", names: "N".repeat(300), event_date: "2027-02-31", event_time: "25:00", message: "m".repeat(2000), ceremony: 5 });
    expect(r).toMatchObject({ event_date: "", event_time: "", ceremony: "" });
    expect(r.names).toHaveLength(120);
    expect(r.message).toHaveLength(800);
    expect(sanitizeQuickFill({ event_date: "2027-07-15", event_time: "19:30" })).toMatchObject({ event_date: "2027-07-15", event_time: "19:30" });
  });
});
