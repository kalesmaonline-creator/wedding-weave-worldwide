import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { gatewayFetch, type PaddleEnv } from "@/lib/paddle.server";
import { asAdminDb, type PlanName } from "@/lib/admin-db";

/** Resolves a human-readable price ID (e.g. "premium_early") to the Paddle internal ID. */
export const resolvePaddlePrice = createServerFn({ method: "GET" })
  .inputValidator((data: { priceId: string; environment: PaddleEnv }) => data)
  .handler(async ({ data }) => {
    const response = await gatewayFetch(data.environment, `/prices?external_id=${encodeURIComponent(data.priceId)}`);
    const result = await response.json();
    if (!result.data?.length) throw new Error("Price not found");
    return result.data[0].id as string;
  });

/**
 * Card checkout: reserves the early-bird spot and locks the price server-side
 * (same atomic RPC as the IRIS flow), then returns the Paddle price ID to open.
 * The webhook marks the purchase paid once the card payment completes.
 */
export const prepareCardPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { plan: PlanName }) => ({
    plan: v.plan === "premium" ? "premium" : "standard",
  }) as { plan: PlanName })
  .handler(async ({ data, context }) => {
    const db = asAdminDb(context.supabase);
    // Reuse an existing, unexpired pending request for the same plan.
    const { data: existing } = await db
      .from("event_purchases")
      .select("id, amount, is_early_bird, reserved_until")
      .eq("user_id", context.userId)
      .eq("plan", data.plan)
      .eq("status", "pending")
      .maybeSingle();
    if (existing && (!existing.reserved_until || new Date(existing.reserved_until) > new Date())) {
      return {
        purchaseId: existing.id as string,
        priceId: `${data.plan}_${existing.is_early_bird ? "early" : "regular"}`,
        environment: (process.env["VITE_PAYMENTS_CLIENT_TOKEN"] ?? "").startsWith("test_") ? "sandbox" : "live",
      };
    }
    const { data: order, error } = await db.rpc("create_plan_order", { _user_id: context.userId, _plan: data.plan });
    if (error) throw new Error(error.message);
    return {
      purchaseId: order.id as string,
      priceId: `${data.plan}_${order.is_early_bird ? "early" : "regular"}`,
      environment: (process.env["VITE_PAYMENTS_CLIENT_TOKEN"] ?? "").startsWith("test_") ? "sandbox" : "live",
    };
  });
