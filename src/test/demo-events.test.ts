import { describe, expect, it } from "vitest";
import { demoKindFromToken, DEMO_TOKENS } from "@/lib/demo-events";
import { EVENT_PAGES } from "@/lib/event-pages";

describe("event-specific demo invitations", () => {
  it("maps each demo token to its own event", () => {
    expect(demoKindFromToken("demo-christening")).toBe("christening");
    expect(demoKindFromToken("demo-kids-party")).toBe("kids-party");
    expect(demoKindFromToken("demo-celebration")).toBe("celebration");
    expect(demoKindFromToken("demo-token")).toBe("wedding");
  });
  it("no event card sends visitors to sign-up", () => {
    for (const page of Object.values(EVENT_PAGES)) {
      for (const p of page.points) expect(p.href).not.toBe("/auth");
    }
  });
  it("non-wedding cards never open the wedding demo", () => {
    for (const slug of ["christening", "kids-party", "celebration"] as const) {
      for (const p of EVENT_PAGES[slug].points) {
        if (p.demo) expect(DEMO_TOKENS[p.demo.kind]).not.toBe(DEMO_TOKENS.wedding);
      }
    }
  });
});
