import { createFileRoute } from "@tanstack/react-router";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

/**
 * Card payment webhook: a completed card checkout activates the couple's plan.
 * Security comes from verifying the signature on every request — this route
 * is intentionally public (the payment provider never sends a session token).
 */
async function markPurchasePaid(session: any, env: StripeEnv) {
  const purchaseId = session.metadata?.purchaseId;
  const userId = session.metadata?.userId;
  if (!purchaseId || !userId) {
    console.error("[payments-webhook] missing metadata", { purchaseId, userId });
    return;
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: updated, error } = await supabaseAdmin
    .from("event_purchases")
    .update({
      status: "paid",
      paid_at: new Date().toISOString(),
      // Column name is historical; it stores the card provider's checkout session id.
      paddle_transaction_id: session.id,
      price_id: session.metadata?.priceId ?? null,
      environment: env,
    })
    .eq("id", purchaseId)
    .eq("user_id", userId)
    .eq("status", "pending")
    .select("id");
  if (error) {
    console.error("[payments-webhook] purchase update failed", error);
    throw error;
  }
  if (!updated?.length) return; // already processed (Stripe retries) or not pending
  try {
    const { notifyAdmins } = await import("@/lib/email/send.server");
    const total = typeof session.amount_total === "number" ? `${(session.amount_total / 100).toFixed(2)}€` : "-";
    await notifyAdmins(
      `Νέα πληρωμή με κάρτα — ${total}`,
      `Ολοκληρώθηκε πληρωμή με κάρτα.\n\nΠοσό: ${total}\nΠαραγγελία: ${purchaseId}\nΣυναλλαγή: ${session.id}\nΠεριβάλλον: ${env === "live" ? "πραγματική" : "δοκιμαστική"}`,
    );
  } catch (e) {
    console.error("[payments-webhook] admin notify failed", e);
  }
}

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
