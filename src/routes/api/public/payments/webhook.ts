import { createFileRoute } from "@tanstack/react-router";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";
import { markPurchasePaid } from "@/lib/card-payments.server";

/**
 * Card payment webhook: a completed card checkout activates the couple's plan.
 * Security comes from verifying the signature on every request — this route
 * is intentionally public (the payment provider never sends a session token).
 */
export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          console.error("[payments-webhook] invalid env:", rawEnv);
          return Response.json({ received: true, ignored: "invalid env" });
        }
        const env: StripeEnv = rawEnv;
        try {
          const event = await verifyWebhook(request, env);
          switch (event.type) {
            case "checkout.session.completed":
              // Delayed methods stay "unpaid" until settlement → wait for async_payment_succeeded.
              if (event.data.object.payment_status !== "unpaid") await markPurchasePaid(event.data.object, env);
              break;
            case "checkout.session.async_payment_succeeded":
              await markPurchasePaid(event.data.object, env);
              break;
            default:
              console.log("[payments-webhook] unhandled event:", event.type);
          }
          return Response.json({ received: true });
        } catch (e) {
          console.error("[payments-webhook] error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
