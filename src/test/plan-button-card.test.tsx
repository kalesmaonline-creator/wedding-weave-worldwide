import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/lib/i18n";

const { useSession } = vi.hoisted(() => ({ useSession: vi.fn() }));

vi.mock("@/lib/auth", () => ({ useSession }));
vi.mock("@/lib/stripe", () => ({ isCardPaymentAvailable: () => true }));
vi.mock("@/lib/admin.functions", () => ({ requestIrisPayment: vi.fn(), redeemPromoCode: vi.fn(), quotePlanPayment: vi.fn(() => new Promise(() => undefined)) }));
vi.mock("@/components/StripeEmbeddedCheckout", () => ({
  StripeEmbeddedCheckout: () => <div>Secure card checkout</div>,
}));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({ children, to, search, className }: { children: React.ReactNode; to: string; search?: Record<string, string>; className?: string }) => (
      <a href={`${to}${search ? `?${new URLSearchParams(search).toString()}` : ""}`} className={className}>{children}</a>
    ),
  };
});

import { PlanButton } from "@/components/PlanButton";

function renderPlan() {
  return render(
    <I18nProvider>
      <PlanButton plan="standard" early label="Choose Basic" className="choose-plan" amount={59} />
    </I18nProvider>,
  );
}

describe("package payment methods", () => {
  beforeEach(() => {
    localStorage.setItem("kalesma-lang", "en");
    useSession.mockReset();
  });

  afterEach(cleanup);

  it("accepts a new full-length giveaway code without truncation", () => {
    useSession.mockReturnValue({ session: { user: { id: "customer-1", email: "customer@example.com" } }, ready: true });
    renderPlan();
    fireEvent.click(screen.getByRole("button", { name: "Choose Basic" }));
    const input = screen.getByLabelText("Coupon or partner code (optional)");
    const code = `VIP30-${"A".repeat(32)}`;
    expect(input).toHaveAttribute("maxlength", "64");
    fireEvent.change(input, { target: { value: code } });
    expect(input).toHaveValue(code);
    expect(screen.getByLabelText("Your feedback on the platform (required for the VIP30 giveaway)")).toBeInTheDocument();
  });

  it("does not offer gift redemption for a retired short code", () => {
    useSession.mockReturnValue({ session: { user: { id: "customer-1", email: "customer@example.com" } }, ready: true });
    renderPlan();
    fireEvent.click(screen.getByRole("button", { name: "Choose Basic" }));
    fireEvent.change(screen.getByLabelText("Coupon or partner code (optional)"), { target: { value: "VIP30-ABCDEF" } });
    expect(screen.queryByLabelText("Your feedback on the platform (required for the VIP30 giveaway)")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "VIP30 ✓" })).not.toBeInTheDocument();
  });

  it.each([false, true])("offers PayPal and not Stripe when signed in = %s, even with Stripe configured", (signedIn) => {
    useSession.mockReturnValue({ session: signedIn ? { user: { id: "customer-1", email: "customer@example.com" } } : null, ready: true });
    renderPlan();
    fireEvent.click(screen.getByRole("button", { name: "Choose Basic" }));

    expect(screen.getByRole("link", { name: "Pay with PayPal · 59€" })).toHaveAttribute("href", "https://www.paypal.com/ncp/payment/Z58R4KBFYLUB4");
    expect(screen.queryByRole("button", { name: "Pay by card" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sign in to pay by card" })).not.toBeInTheDocument();
    expect(screen.queryByText("Secure card checkout")).not.toBeInTheDocument();
  });
});
