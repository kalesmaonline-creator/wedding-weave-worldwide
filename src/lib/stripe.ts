import type { Stripe } from "@stripe/stripe-js";

// Duplicated with the server utility so this client module has no server imports.
type StripeEnv = "sandbox" | "live";

const clientToken = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] as string | undefined;

/** Card payments are offered only when this build has a payments token. */
export function isCardPaymentAvailable(): boolean {
  return !!clientToken && (clientToken.startsWith("pk_test_") || clientToken.startsWith("pk_live_"));
}

// Derive environment from the token PREFIX; missing/unknown never routes to live.
function paymentsEnvironment(): StripeEnv {
  if (clientToken?.startsWith("pk_test_")) return "sandbox";
  if (clientToken?.startsWith("pk_live_")) return "live";
  throw new Error("Card payments are not configured for this build.");
}

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    paymentsEnvironment();
    // The default entry injects Stripe.js on import, even with checkout closed.
    // Load the side-effect-free entry only when card checkout is actually opened.
    stripePromise = import("@stripe/stripe-js/pure").then(({ loadStripe }) =>
      loadStripe(clientToken as string),
    );
  }
  return stripePromise;
}

export function getStripeEnvironment(): StripeEnv {
  return paymentsEnvironment();
}
