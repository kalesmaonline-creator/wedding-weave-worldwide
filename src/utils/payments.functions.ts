import { getRequest } from "@tanstack/react-start/server";
import { safeCheckoutReturnUrl } from "@/lib/security-input";
import { createServerFn } from "@tanstack/react-start";
import type Stripe from "stripe";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";
import { asAdminDb, type PlanName } from "@/lib/admin-db";

type CheckoutSessionResult = { clientSecret: string } | { error: string };

async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string | undefined; userId?: string | undefined },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    const hit = found.data[0];
    if (hit) return hit.id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    const customer = existing.data[0];
    if (customer) {
      if (options.userId && customer.metadata?.["userId"] !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

/**
 * Card checkout: reserves the early-bird spot and locks the price server-side
 * (same atomic RPC as the IRIS flow), then opens an embedded card checkout for
 * exactly that locked amount. The webhook marks the purchase paid afterwards.
 */
export const createCardCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { plan: PlanName; returnUrl: string; environment: StripeEnv }) => {
    if (v.environment !== "sandbox" && v.environment !== "live") throw new Error("Invalid environment");
    if (typeof v.returnUrl !== "string" || !/^https?:\/\//.test(v.returnUrl)) throw new Error("Invalid returnUrl");
    return {
      plan: (v.plan === "premium" ? "premium" : "standard") as PlanName,
      returnUrl: v.returnUrl,
      environment: v.environment,
    };
  })
  .handler(async ({ data, context }): Promise<CheckoutSessionResult> => {
    const returnUrl = safeCheckoutReturnUrl(data.returnUrl, new URL(getRequest().url).origin);
    const db = asAdminDb(context.supabase);
    // Reuse an existing, unexpired pending request for the same plan.
    const { data: existing } = await db
      .from("event_purchases")
      .select("id, amount, is_early_bird, reserved_until")
      .eq("user_id", context.userId)
      .eq("plan", data.plan)
      .eq("status", "pending")
      .maybeSingle();
    let order: { id: string; amount: number; is_early_bird: boolean };
    if (existing && (!existing.reserved_until || new Date(existing.reserved_until) > new Date())) {
      order = { id: existing.id, amount: Number(existing.amount), is_early_bird: !!existing.is_early_bird };
    } else {
      const { data: created, error } = await db.rpc("create_plan_order", { _user_id: context.userId, _plan: data.plan });
      if (error) return { error: error.message };
      order = { id: created.id, amount: Number(created.amount), is_early_bird: !!created.is_early_bird };
    }

    try {
      const stripe = createStripeClient(data.environment);
      const priceId = `${data.plan}_${order.is_early_bird ? "early" : "regular"}`;
      const prices = await stripe.prices.list({ lookup_keys: [priceId] });
      const stripePrice = prices.data[0];
      if (!stripePrice) throw new Error("Price not found");
      const productId = typeof stripePrice.product === "string" ? stripePrice.product : stripePrice.product.id;
      const product = await stripe.products.retrieve(productId);
      const amountCents = Math.round(order.amount * 100);
      // Charge exactly the amount locked on the order (prices are admin-editable)
      // and treat it as VAT-inclusive, since Greek consumer prices include VAT.
      const lineItem: NonNullable<Stripe.Checkout.SessionCreateParams["line_items"]>[number] = {
        price_data: { currency: "eur", product: productId, unit_amount: amountCents, tax_behavior: "inclusive" },
        quantity: 1,
      };

      const email = (context.claims as { email?: string } | undefined)?.email;
      const customerId = await resolveOrCreateCustomer(stripe, { email, userId: context.userId });

      const session = await stripe.checkout.sessions.create({
        line_items: [lineItem],
        mode: "payment",
        ui_mode: "embedded_page",
        return_url: returnUrl,
        customer: customerId,
        payment_intent_data: { description: product.name },
        managed_payments: { enabled: true },
        metadata: { userId: context.userId, purchaseId: order.id, priceId, managed_payments: "true" },
      } as Stripe.Checkout.SessionCreateParams);

      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

/**
 * Return-page check: after the embedded checkout, the signed-in couple's page
 * asks the provider for the session status and reads webhook-confirmed payment.
 * Only sessions created for this same user are honoured.
 */
export const confirmCardPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { sessionId: string; environment: StripeEnv }) => {
    if (typeof v.sessionId !== "string" || !/^cs_[A-Za-z0-9_]+$/.test(v.sessionId)) throw new Error("Invalid session");
    if (v.environment !== "sandbox" && v.environment !== "live") throw new Error("Invalid environment");
    return v;
  })
  .handler(async ({ data, context }): Promise<{ status: "paid" | "pending" } | { error: string }> => {
    try {
      // Only an account that has an order of its own may ask the payment provider about a session.
      const { data: own } = await asAdminDb(context.supabase).from("event_purchases")
        .select("id").eq("user_id", context.userId).limit(1).maybeSingle();
      if (!own) return { error: "purchase_not_found" };
      const stripe = createStripeClient(data.environment);
      const session = await stripe.checkout.sessions.retrieve(data.sessionId);
      if (session.metadata?.["userId"] !== context.userId) return { error: "not_your_session" };
      if (session.status !== "complete" || session.payment_status === "unpaid") return { status: "pending" };
      // The signed return page is read-only: only the verified webhook settles the purchase.
      const purchaseId = session.metadata?.["purchaseId"];
      if (!purchaseId) return { error: "invalid_session" };
      const { data: order, error } = await asAdminDb(context.supabase).from("event_purchases")
        .select("status").eq("id", purchaseId).eq("user_id", context.userId).maybeSingle();
      if (error || !order) return { error: "purchase_not_found" };
      return { status: order.status === "paid" ? "paid" : "pending" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });
