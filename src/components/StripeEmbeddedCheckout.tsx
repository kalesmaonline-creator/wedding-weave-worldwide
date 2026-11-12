import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { createCardCheckout } from "@/utils/payments.functions";

export function StripeEmbeddedCheckout({ plan }: { plan: "standard" | "premium" }) {
  const fetchClientSecret = async (): Promise<string> => {
    const result = await createCardCheckout({
      data: {
        plan,
        returnUrl: `${window.location.origin}/?paid=card&session_id={CHECKOUT_SESSION_ID}`,
        environment: getStripeEnvironment(),
      },
    });
    if ("error" in result) throw new Error(result.error);
    if (!result.clientSecret) throw new Error("Missing client secret");
    return result.clientSecret;
  };

  return (
    <div id="checkout">
      <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
