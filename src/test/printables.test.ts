import { describe, expect, it } from "vitest";
import { canDownload, canSell, filesFor, PRINTABLE_PRICES } from "@/lib/printables";

describe("printable downloads", () => {
  it("prices: planner 7€, guest book 6€, bundle 11€", () => {
    expect(PRINTABLE_PRICES).toEqual({ planner: 7, guestbook: 6, bundle: 11 });
  });
  it("bundle includes both files", () => {
    expect(filesFor("bundle")).toEqual(["planner", "guestbook"]);
  });
  it("buy is disabled while a needed file is missing", () => {
    expect(canSell("planner", { planner: true })).toBe(true);
    expect(canSell("bundle", { planner: true, guestbook: false })).toBe(false);
    expect(canSell("guestbook", {})).toBe(false);
  });
  it("only paid orders that include the file can download", () => {
    expect(canDownload({ status: "pending", product: "planner" }, "planner")).toBe(false);
    expect(canDownload({ status: "paid", product: "planner" }, "guestbook")).toBe(false);
    expect(canDownload({ status: "paid", product: "bundle" }, "guestbook")).toBe(true);
    expect(canDownload({ status: "refunded", product: "bundle" }, "planner")).toBe(false);
  });
});
