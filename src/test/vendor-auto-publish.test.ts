import { describe, expect, it } from "vitest";
import { isTestApplicationEmail } from "@/lib/vendor-onboarding.server";

describe("vendor auto-publish", () => {
  it("never publishes test submissions", () => {
    expect(isTestApplicationEmail("kalesma-test@example.com")).toBe(true);
    expect(isTestApplicationEmail("")).toBe(true);
  });
  it("publishes real professionals", () => {
    expect(isTestApplicationEmail("djstarwalk@gmail.com")).toBe(false);
    expect(isTestApplicationEmail("info@capobarservices.gr")).toBe(false);
  });
});
