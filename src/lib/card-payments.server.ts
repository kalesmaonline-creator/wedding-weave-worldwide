import type { StripeEnv } from "@/lib/stripe.server";

/**
 * Marks a pending purchase paid from a completed card checkout session.
 * Shared by the signature-verified webhook and the signed-in return check.
 * Returns true only when this call changed the row (idempotent).
 */
export async function markPurchasePaid(session: any, env: StripeEnv): Promise<boolean> {
  const purchaseId = session?.metadata?.purchaseId;
  const userId = session?.metadata?.userId;
  if (!purchaseId || !userId) {
    console.error("[card-payments] missing metadata", { purchaseId, userId });
    return false;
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
    console.error("[card-payments] purchase update failed", error);
    throw error;
  }
  if (!updated?.length) return false;
  try {
    const { notifyAdmins } = await import("@/lib/email/send.server");
    const total = typeof session.amount_total === "number" ? `${(session.amount_total / 100).toFixed(2)}€` : "-";
    await notifyAdmins(
      `Νέα πληρωμή με κάρτα — ${total}`,
      `Ολοκληρώθηκε πληρωμή με κάρτα.\n\nΠοσό: ${total}\nΠαραγγελία: ${purchaseId}\nΣυναλλαγή: ${session.id}\nΠεριβάλλον: ${env === "live" ? "πραγματική" : "δοκιμαστική"}`,
    );
  } catch (e) {
    console.error("[card-payments] admin notify failed", e);
  }
  return true;
}
