import { createFileRoute } from "@tanstack/react-router";
import { verifyWebhook, EventName, type PaddleEnv } from "@/lib/paddle.server";

/**
 * Paddle webhook: a completed card payment activates the couple's plan.
 * Security comes from verifying the Paddle signature on every request —
 * this route is intentionally public (Paddle never sends a session token).
 */
async function handleTransactionCompleted(data: any, env: PaddleEnv) {
  const purchaseId = data.customData?.purchaseId;
  const userId = data.customData?.userId;
  if (!purchaseId || !userId) {
    console.error("[payments-webhook] missing customData", { purchaseId, userId });
    return;
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const priceExternalId = data.items?.[0]?.price?.importMeta?.externalId ?? null;
  const { error } = await supabaseAdmin
    .from("event_purchases")
    .update({
      status: "paid",
      paid_at: new Date().toISOString(),
      paddle_transaction_id: data.id,
      price_id: priceExternalId,
      environment: env,
    })
    .eq("id", purchaseId)
    .eq("user_id", userId)
    .eq("status", "pending");
  if (error) {
    console.error("[payments-webhook] purchase update failed", error);
    throw error;
  }
  // Best-effort: notify the admin team about the new paid order.
  try {
    const { notifyAdmins } = await import("@/lib/email/send.server");
    await notifyAdmins(
      `Νέα πληρωμή με κάρτα — ${data.id}`,
      `Ολοκληρώθηκε πληρωμή με κάρτα.\n\nΣυναλλαγή: ${data.id}\nΠαραγγελία: ${purchaseId}\nΠεριβάλλον: ${env}`,
    );
  } catch (e) {
    console.error("[payments-webhook] admin notify failed", e);
  }
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const url = new URL(request.url);
        const env = (url.searchParams.get("env") || "sandbox") as PaddleEnv;
        try {
          const event = await verifyWebhook(request, env);
          switch (event.eventType) {
            case EventName.TransactionCompleted:
              await handleTransactionCompleted(event.data, env);
              break;
            default:
              // Unhandled events (subscriptions, failures) — log and return 200.
              console.log("[payments-webhook] unhandled event:", event.eventType);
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
