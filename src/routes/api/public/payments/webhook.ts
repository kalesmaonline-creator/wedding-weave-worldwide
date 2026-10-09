import { createFileRoute } from "@tanstack/react-router";
import { verifyWebhook, EventName, type PaddleEnv } from "@/lib/paddle.server";

const PLAN_BY_PRICE: Record<string, "standard" | "premium"> = {
  standard_early: "standard",
  standard_regular: "standard",
  premium_early: "premium",
  premium_regular: "premium",
};

async function handleTransactionCompleted(data: any, env: PaddleEnv) {
  const userId = data.customData?.userId;
  const item = data.items?.[0];
  const priceId: string | undefined = item?.price?.importMeta?.externalId;
  if (!userId || !priceId || !PLAN_BY_PRICE[priceId]) {
    console.warn("Skipping transaction: missing userId or known price", { id: data.id, priceId });
    return;
  }
  const total = Number(data.details?.totals?.total ?? item?.price?.unitPrice?.amount ?? 0) / 100;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("event_purchases").upsert(
    {
      user_id: userId,
      plan: PLAN_BY_PRICE[priceId],
      price_id: priceId,
      amount: total,
      currency: data.currencyCode ?? "EUR",
      status: "paid",
      paid_at: new Date().toISOString(),
      environment: env,
      paddle_transaction_id: data.id,
    },
    { onConflict: "paddle_transaction_id" },
  );
  if (error) throw new Error(error.message);
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const env = (new URL(request.url).searchParams.get("env") === "live" ? "live" : "sandbox") as PaddleEnv;
        try {
          const event = await verifyWebhook(request, env);
          if (event.eventType === EventName.TransactionCompleted) await handleTransactionCompleted(event.data, env);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
