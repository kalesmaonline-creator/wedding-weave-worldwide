import { beforeEach, describe, expect, it } from "vitest";
import { FUNNEL_EVENTS, loadPosthog, posthogConfigured, sanitizeProps, trackFunnel } from "@/lib/posthog";
import { CONSENT_KEY } from "@/lib/meta-pixel";

describe("posthog funnel helper", () => {
  beforeEach(() => {
    window.localStorage.clear();
    (window as unknown as { dataLayer?: unknown[]; posthog?: unknown }).dataLayer = [];
    delete (window as unknown as { posthog?: unknown }).posthog;
    document.head.querySelectorAll("script[src*='array.js']").forEach((n) => n.remove());
  });

  it("defines the nine funnel events", () => {
    expect(FUNNEL_EVENTS).toHaveLength(9);
    expect(FUNNEL_EVENTS).toContain("funnel_checkout_started");
    expect(FUNNEL_EVENTS).toContain("funnel_payment_confirmed");
  });

  it("drops emails, long strings and empty values from event props", () => {
    expect(sanitizeProps({ plan: "basic", price: 59, email: "a@b.gr", note: "x".repeat(81), none: null, off: undefined, ok: true }))
      .toEqual({ plan: "basic", price: 59, ok: true });
  });

  it("loads nothing without a key, and nothing without consent", () => {
    window.localStorage.setItem(CONSENT_KEY, "granted");
    if (!posthogConfigured()) {
      loadPosthog();
      expect(document.querySelector("script[src*='array.js']")).toBeNull();
    }
    window.localStorage.setItem(CONSENT_KEY, "denied");
    loadPosthog();
    expect(document.querySelector("script[src*='array.js']")).toBeNull();
  });

  it("trackFunnel never throws and mirrors the event in dataLayer with clean props", () => {
    expect(() => trackFunnel("funnel_plan_clicked", { plan: "premium", price: 119, email: "x@y.gr" })).not.toThrow();
    const dl = (window as unknown as { dataLayer: { event: string; email?: string; plan?: string }[] }).dataLayer;
    expect(dl[0]?.event).toBe("funnel_plan_clicked");
    expect(dl[0]?.plan).toBe("premium");
    expect(dl[0]?.email).toBeUndefined();
  });
});
