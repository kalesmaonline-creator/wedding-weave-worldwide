import { beforeEach, describe, expect, it, vi } from "vitest";

const { loadStripe } = vi.hoisted(() => ({ loadStripe: vi.fn() }));
vi.mock("@stripe/stripe-js/pure", () => ({ loadStripe }));

describe("on-demand card script loading", () => {
  beforeEach(() => {
    vi.resetModules();
    loadStripe.mockReset();
    vi.stubEnv("VITE_PAYMENTS_CLIENT_TOKEN", "pk_test_loading_check");
  });

  it("does not load Stripe when checking payment availability", async () => {
    const { isCardPaymentAvailable } = await import("@/lib/stripe");
    expect(isCardPaymentAvailable()).toBe(true);
    expect(loadStripe).not.toHaveBeenCalled();
  });

  it("loads once and reuses the promise when card checkout opens", async () => {
    loadStripe.mockResolvedValue(null);
    const { getStripe } = await import("@/lib/stripe");
    const first = getStripe();
    expect(getStripe()).toBe(first);
    await first;
    expect(loadStripe).toHaveBeenCalledTimes(1);
    expect(loadStripe).toHaveBeenCalledWith("pk_test_loading_check");
  });

  it("does not load the script without a configured card token", async () => {
    vi.stubEnv("VITE_PAYMENTS_CLIENT_TOKEN", "");
    const { getStripe, isCardPaymentAvailable } = await import("@/lib/stripe");
    expect(isCardPaymentAvailable()).toBe(false);
    expect(() => getStripe()).toThrow("Card payments are not configured");
    expect(loadStripe).not.toHaveBeenCalled();
  });
});