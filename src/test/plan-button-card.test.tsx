import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/lib/i18n";

const { useSession } = vi.hoisted(() => ({ useSession: vi.fn() }));

vi.mock("@/lib/auth", () => ({ useSession }));
vi.mock("@/lib/stripe", () => ({ isCardPaymentAvailable: () => true }));
vi.mock("@/lib/admin.functions", () => ({ requestIrisPayment: vi.fn(), redeemPromoCode: vi.fn() }));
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

describe("card checkout authentication", () => {
  beforeEach(() => {
    localStorage.setItem("kalesma-lang", "en");
    useSession.mockReset();
  });

  afterEach(cleanup);

  it("sends a signed-out visitor to sign in and back to pricing instead of opening card checkout", () => {
    useSession.mockReturnValue({ session: null, ready: true });
    renderPlan();
    fireEvent.click(screen.getByRole("button", { name: "Choose Basic" }));

    const signIn = screen.getByRole("link", { name: "Sign in to pay by card" });
    expect(signIn).toHaveAttribute("href", "/auth?plan=standard&next=%2F%23pricing");
    expect(screen.queryByRole("button", { name: "Pay by card" })).not.toBeInTheDocument();
    expect(screen.queryByText("Secure card checkout")).not.toBeInTheDocument();
  });

  it("still opens card checkout for a signed-in customer", () => {
    useSession.mockReturnValue({ session: { user: { id: "customer-1", email: "customer@example.com" } }, ready: true });
    renderPlan();
    fireEvent.click(screen.getByRole("button", { name: "Choose Basic" }));
    fireEvent.click(screen.getByRole("button", { name: "Pay by card" }));

    expect(screen.getByText("Secure card checkout")).toBeInTheDocument();
  });
});
