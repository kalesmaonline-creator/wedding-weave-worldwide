import { createServerFn } from "@tanstack/react-start";
import { paypalUrl } from "@/lib/payee";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { asAdminDb, type ApplicationStatus, type BookingStatus, type OfferMode, type PlanName } from "@/lib/admin-db";
import { EARLY_BIRD_LIMIT } from "@/lib/commission";

/** Admin rights come from public.user_roles only — never from the browser. */
export async function assertAdmin(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await asAdminDb(supabase).rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new Error("Could not verify access. Please try again.");
  if (!data) throw new Error("Admin access is required for this area.");
}

export const getMyAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "access" }) => v)
  .handler(async ({ context }) => {
    const { data, error } = await asAdminDb(context.supabase).rpc("is_admin");
    if (error) throw new Error("Could not verify access. Please try again.");
    return { isAdmin: Boolean(data) };
  });

export const getAdminOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "overview" }) => v)
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const db = asAdminDb(context.supabase);
    const [applications, bookings, purchases, taken, remaining, pricing] = await Promise.all([
      db.from("vendor_applications").select("*").order("created_at", { ascending: false }),
      db.from("bookings").select("*").order("event_date", { ascending: false }),
      db.from("event_purchases").select("*").order("created_at", { ascending: false }),
      db.rpc("early_bird_taken"),
      db.rpc("early_bird_remaining"),
      db.from("pricing_config").select("*").eq("id", 1).maybeSingle(),
    ]);
    for (const result of [applications, bookings, purchases, taken, remaining]) {
      if (result.error) throw new Error(result.error.message);
    }
    // Buyer emails so the admin knows whose payment each request belongs to.
    const buyerIds = [...new Set((purchases.data ?? []).map((p) => p.user_id))];
    const { data: buyers } = buyerIds.length
      ? await db.from("profiles").select("id, email, full_name").in("id", buyerIds)
      : { data: [] as Array<{ id: string; email: string | null; full_name: string | null }> };
    const purchaseUsers: Record<string, string> = {};
    for (const b of buyers ?? []) {
      purchaseUsers[b.id] = [b.full_name, b.email].filter(Boolean).join(" · ") || b.id;
    }
    const active = (bookings.data ?? []).filter((b) => b.status !== "cancelled");
    const sum = (rows: typeof active) => rows.reduce((total, b) => total + Number(b.commission_amount), 0);
    return {
      applications: applications.data ?? [],
      bookings: bookings.data ?? [],
      purchases: purchases.data ?? [],
      purchaseUsers,
      totals: {
        gross: active.reduce((total, b) => total + Number(b.gross_amount), 0),
        commission: sum(active),
        collected: sum(active.filter((b) => b.status === "paid")),
      },
      earlyBird: {
        limit: pricing.data ? Number(pricing.data.early_bird_limit) : EARLY_BIRD_LIMIT,
        taken: taken.data ?? 0,
        remaining: remaining.data ?? EARLY_BIRD_LIMIT,
      },
      pricing: pricing.data ?? null,
    };
  });

export const reviewVendorApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; status: Exclude<ApplicationStatus, "pending">; note?: string | undefined }) => v)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: before } = await asAdminDb(context.supabase).from("vendor_applications").select("user_id, status").eq("id", data.id).maybeSingle();
    if (!before) throw new Error("Application not found");
    // Nobody reviews their own application, and a repeated approval never re-sends the welcome email.
    if (before.user_id === context.userId) throw new Error("Not allowed");
    const alreadyApproved = before.status === "approved";
    const { error } = await asAdminDb(context.supabase)
      .from("vendor_applications")
      .update({
        status: data.status,
        review_note: data.note?.trim().slice(0, 500) || null,
        reviewed_at: new Date().toISOString(),
        reviewed_by: context.userId,
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const { publishApplicationNow, categoriesFor, sendVendorWelcome } = await import("@/lib/vendor-onboarding.server");
    const { data: app } = await asAdminDb(context.supabase).from("vendor_applications")
      .select("id, user_id, business_name, category, city, description, phone, email, website, price_from")
      .eq("id", data.id).maybeSingle();
    if (!app) throw new Error("Application not found");
    if (data.status === "approved") {
      await publishApplicationNow(app.id);
      if (app.user_id) {
        const { data: existing } = await db.from("vendor_profiles").select("id").eq("user_id", app.user_id).maybeSingle();
        if (!existing) {
          const { data: account } = await db.auth.admin.getUserById(app.user_id);
          if (account?.user?.email_confirmed_at) {
            const { error: profileError } = await db.from("vendor_profiles").insert({
              application_id: app.id, user_id: app.user_id, business_name: app.business_name,
              category: app.category, categories: categoriesFor(app.id, app.category), city: app.city,
              description: app.description, phone: app.phone, email: app.email, website: app.website,
              price_from: app.price_from, approved: true, published_at: new Date().toISOString(),
            });
            if (profileError) throw new Error(profileError.message);
          }
        }
      }
      const { error: reviewError } = await db.from("vendor_profiles").update({ approved: true, published_at: new Date().toISOString() }).eq("application_id", app.id);
      if (reviewError) throw new Error(reviewError.message);
      if (!alreadyApproved) await sendVendorWelcome(app.email, app.business_name);
    } else {
      const { error: hideError } = await db.from("vendor_profiles").update({ approved: false, published_at: null }).eq("application_id", app.id);
      if (hideError) throw new Error(hideError.message);
    }
    return { ok: true };
  });

export const recordBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { coupleLabel: string; vendorName: string; vendorProfileId?: string; category: string; eventDate: string; grossAmount: number; note?: string | undefined; status?: BookingStatus | undefined }) => v)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const coupleLabel = data.coupleLabel.trim().slice(0, 120);
    const vendorName = data.vendorName.trim().slice(0, 120);
    const gross = Number(data.grossAmount);
    if (coupleLabel.length < 2 || vendorName.length < 2) throw new Error("Please enter the couple and the professional.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.eventDate)) throw new Error("Please choose the event date.");
    if (!Number.isFinite(gross) || gross <= 0) throw new Error("Please enter a valid amount.");
    let vendorUserId: string | null = null;
    let verifiedName = vendorName;
    if (data.vendorProfileId) {
      const { data: vendor, error: vendorError } = await context.supabase.from("vendor_profiles").select("user_id,business_name").eq("id", data.vendorProfileId).maybeSingle();
      if (vendorError || !vendor) throw new Error("Invalid professional");
      // A booking for one's own listing is recorded by another administrator.
      if (vendor.user_id && vendor.user_id === context.userId) throw new Error("Not allowed");
      vendorUserId = vendor.user_id;
      verifiedName = vendor.business_name;
    }
    const { error } = await asAdminDb(context.supabase).from("bookings").insert({
      couple_label: coupleLabel,
      vendor_name: verifiedName,
      vendor_user_id: vendorUserId,
      category: data.category,
      event_date: data.eventDate,
      gross_amount: gross,
      status: data.status ?? "confirmed",
      note: data.note?.trim().slice(0, 500) || null,
      created_by: context.userId,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setBookingStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; status: BookingStatus }) => v)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await asAdminDb(context.supabase)
      .from("bookings")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const recordPurchase = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { plan: PlanName; amount: number }) => v)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const amount = Number(data.amount);
    if (!Number.isFinite(amount) || amount < 0) throw new Error("Please enter a valid amount.");
    const { error } = await asAdminDb(context.supabase).from("event_purchases").insert({
      user_id: context.userId,
      plan: data.plan,
      amount,
      status: "paid",
      paid_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getMyApplications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "mine" }) => v)
  .handler(async ({ context }) => {
    const { data, error } = await asAdminDb(context.supabase)
      .from("vendor_applications")
      .select("id, business_name, category, city, status, review_note, created_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const submitVendorApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { businessName: string; category: string; city: string; description: string; phone?: string | undefined; email?: string | undefined; website?: string | undefined; priceFrom?: number | undefined }) => v)
  .handler(async ({ data, context }) => {
    const businessName = data.businessName.trim().slice(0, 120);
    const city = data.city.trim().slice(0, 80);
    const description = data.description.trim().slice(0, 2000);
    if (businessName.length < 2 || city.length < 1) throw new Error("Please complete the required fields.");
    if (description.length < 20) throw new Error("Please describe your work in at least 20 characters.");
    const { error } = await asAdminDb(context.supabase).from("vendor_applications").insert({
      user_id: context.userId,
      business_name: businessName,
      category: data.category,
      city,
      description,
      phone: data.phone?.trim().slice(0, 30) || null,
      email: data.email?.trim().slice(0, 255) || null,
      website: data.website?.trim().slice(0, 200) || null,
      price_from: Number.isFinite(Number(data.priceFrom)) && Number(data.priceFrom) >= 0 ? Number(data.priceFrom) : null,
      status: "pending",
    });
    if (error) throw new Error(error.message);
    // Best-effort email to the admin team about the new application.
    const { notifyAdmins } = await import("@/lib/email/send.server");
    const { tplVendorApplication } = await import("@/lib/email/templates");
    const { data: profile } = await context.supabase.from("profiles").select("full_name,email").eq("id", context.userId).maybeSingle();
    const person = (profile as { full_name: string | null; email: string | null } | null)?.full_name
      || (profile as { email: string | null } | null)?.email || "Επαγγελματίας";
    const rendered = tplVendorApplication({ businessName, category: data.category, city, person, email: data.email ?? null, phone: data.phone ?? null, description });
    await notifyAdmins(`Νέα αίτηση επαγγελματία — ${businessName}`, rendered.text, rendered);
    return { ok: true };
  });

import { orderTotal, LPS_SALES_ENABLED } from "@/lib/addons";

/** Order bump on a pending Basic order. Returns its fixed price, or null when off, not Basic, or sales are switched off. */
async function applyBump(db: ReturnType<typeof asAdminDb>, userId: string, parentId: string, plan: PlanName, want: boolean): Promise<number | null> {
  if (!LPS_SALES_ENABLED || plan !== "standard") return null;
  const { syncBump } = await import("@/lib/addon-orders.server");
  const r = await syncBump(db as never, userId, parentId, want);
  return r ? r.amount : null;
}

/** Live Photo Stream on its own, or the Basic + Live Photo Stream bundle. IRIS/bank only; the admin confirms it. */
export const requestAddonPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { product: "live_photo_stream" | "basic_lps" }) => ({
    product: v.product === "basic_lps" ? "basic_lps" : "live_photo_stream",
  }) as { product: "live_photo_stream" | "basic_lps" })
  .handler(async ({ data, context }) => {
    if (!LPS_SALES_ENABLED) throw new Error("sales_disabled");
    const { getOrCreateAddonOrder } = await import("@/lib/addon-orders.server");
    const order = await getOrCreateAddonOrder(asAdminDb(context.supabase) as never, context.userId, data.product);
    const { productLabel } = await import("@/lib/addons");
    const label = productLabel(data.product);
    const { notifyAdmins, sendTemplate } = await import("@/lib/email/send.server");
    const { tplIrisPaymentRequest, tplPaymentInstructions } = await import("@/lib/email/templates");
    const { data: profile } = await context.supabase.from("profiles").select("full_name,email").eq("id", context.userId).maybeSingle();
    const p = profile as { full_name: string | null; email: string | null } | null;
    const person = p?.full_name || p?.email || "Ζευγάρι";
    const rendered = tplIrisPaymentRequest({ person, plan: label, amount: order.amount });
    await notifyAdmins(`Νέο αίτημα πληρωμής ${order.amount}€ — ${label}`, rendered.text, rendered);
    if (p?.email) {
      const { PAYEE } = await import("@/lib/payee");
      await sendTemplate(p.email, `Οδηγίες πληρωμής ${order.amount}€ — Kalesma`, tplPaymentInstructions({
        plan: label, amount: order.amount, payeeName: PAYEE.name, iban: PAYEE.iban, iris: PAYEE.iris,
        reference: `Kalesma ${label} — ${p.email}`,
      })).catch(() => undefined);
    }
    return { ok: true, amount: order.amount };
  });

/** Couple declares an IRIS/bank payment; the price is locked atomically on the server and stays pending until an admin confirms it. */
export const requestIrisPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { plan: "standard" | "premium"; partnerCode?: string | undefined; bump?: boolean | undefined }) => ({
    plan: v.plan === "premium" ? "premium" : "standard",
    partnerCode: typeof v.partnerCode === "string" ? v.partnerCode.trim().slice(0, 20) : "",
    bump: v.bump === true,
  }) as { plan: PlanName; partnerCode: string; bump: boolean })
  .handler(async ({ data, context }) => {
    const db = asAdminDb(context.supabase);
    // A public coupon (src/lib/coupons.ts) is checked first and replaces a partner code: the two never stack.
    const { findCoupon, applyCoupon } = await import("@/lib/coupons");
    const coupon = data.plan === "free" ? null : findCoupon(data.partnerCode, data.plan);
    // Otherwise only approved creator/partner codes give the 15% discount.
    const referralCode = coupon ? "" : data.partnerCode;
    // A typed partner code is validated BEFORE anything is created, so a typo never silently loses the credit.
    if (referralCode) {
      const { findApprovedPartner } = await import("@/lib/referral.server");
      if (!(await findApprovedPartner(referralCode))) throw new Error("invalid_partner_code");
    }
    // Reuse an existing, unexpired pending request for the same plan.
    const { data: existing } = await db
      .from("event_purchases")
      .select("id, amount, reserved_until")
      .eq("user_id", context.userId)
      .eq("plan", data.plan)
      .eq("status", "pending")
      .maybeSingle();
    if (existing && (!existing.reserved_until || new Date(existing.reserved_until) > new Date())) {
      // Same pending order: still let the couple add or change the partner code on it.
      const { attachPurchaseReferral } = await import("@/lib/referral.server");
      await attachPurchaseReferral(context.userId, existing.id, referralCode).catch(() => undefined);
      const existingBump = await applyBump(db, context.userId, existing.id, data.plan, data.bump);
      // The price of an existing pending order is already locked, so a coupon typed now is not applied (it would risk discounting twice).
      return { ok: true, amount: orderTotal(Number(existing.amount), existingBump), already: true, couponIgnored: Boolean(coupon) };
    }
    // Atomic spot reservation + price lock; also expires stale 72h reservations.
    const { data: order, error } = await db.rpc("create_plan_order", { _user_id: context.userId, _plan: data.plan });
    if (error) throw new Error(error.message);
    let amount = Number(order.amount);
    // A valid coupon, or a valid typed partner/creator code (validated above), takes its discount off the locked price.
    if (coupon || referralCode) {
      const { applyCreatorDiscount } = await import("@/lib/creator-discount");
      const discounted = coupon ? applyCoupon(amount, coupon) : applyCreatorDiscount(amount);
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error: upErr } = await supabaseAdmin.from("event_purchases").update({ amount: discounted }).eq("id", order.id);
      if (!upErr) amount = discounted;
      else console.error("[discount] update failed", upErr);
    }
    // Optional order bump (Basic only): fixed server-side price, never discounted by a coupon or partner code.
    const bumpAmount = await applyBump(db, context.userId, order.id, data.plan, data.bump);
    const total = orderTotal(amount, bumpAmount);
    // Credit the partner for this order (typed code wins, otherwise the stored link). Never blocks the payment request.
    try {
      const { attachPurchaseReferral } = await import("@/lib/referral.server");
      await attachPurchaseReferral(context.userId, order.id, referralCode);
    } catch (e) { console.error("[referral] attach failed", e); }
    // Best-effort email to the admin team so the IRIS payment gets confirmed quickly.
    const { notifyAdmins } = await import("@/lib/email/send.server");
    const { tplIrisPaymentRequest } = await import("@/lib/email/templates");
    const { data: profile } = await context.supabase.from("profiles").select("full_name,email").eq("id", context.userId).maybeSingle();
    const person = (profile as { full_name: string | null; email: string | null } | null)?.full_name
      || (profile as { email: string | null } | null)?.email || "Ζευγάρι";
    const rendered = tplIrisPaymentRequest({ person, plan: bumpAmount ? `${data.plan} + Live Photo Stream` : data.plan, amount: total });
    await notifyAdmins(`Νέο αίτημα πληρωμής ${total}€ — ${data.plan}${bumpAmount ? " + Live Photo Stream" : ""}`, rendered.text, rendered);
    // Best-effort: send the couple their payment instructions too.
    const email = (profile as { email: string | null } | null)?.email;
    if (email) {
      const { sendTemplate } = await import("@/lib/email/send.server");
      const { tplPaymentInstructions } = await import("@/lib/email/templates");
      const { PAYEE } = await import("@/lib/payee");
      await sendTemplate(email, `Οδηγίες πληρωμής ${total}€ — Kalesma`, tplPaymentInstructions({
        plan: bumpAmount ? `${data.plan} + Live Photo Stream` : data.plan, amount: total, paypalUrl: paypalUrl(total), payeeName: PAYEE.name, iban: PAYEE.iban, iris: PAYEE.iris,
        reference: `Kalesma ${data.plan} — ${email}`,
      })).catch(() => undefined);
    }
    return { ok: true, amount: total, earlyBird: Boolean(order.is_early_bird) };
  });

/**
 * Read-only quote of what the buyer has to pay, shown before payment so the PayPal link, the bank QR and
 * the recorded order agree. Creates and changes nothing, and is never proof of payment: requestIrisPayment
 * still locks the order. A pending order keeps its locked price (no repricing).
 */
export const quotePlanPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { plan: "standard" | "premium"; partnerCode?: string | undefined; bump?: boolean | undefined }) => ({
    plan: v.plan === "premium" ? "premium" : "standard",
    partnerCode: typeof v.partnerCode === "string" ? v.partnerCode.trim().slice(0, 20) : "",
    bump: v.bump === true,
  }) as { plan: "standard" | "premium"; partnerCode: string; bump: boolean })
  .handler(async ({ data, context }): Promise<import("@/lib/plan-quote").PlanQuote> => {
    const db = asAdminDb(context.supabase);
    const { findCoupon, applyCoupon } = await import("@/lib/coupons");
    const { lockedPlanPrice } = await import("@/lib/plan-quote");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const coupon = findCoupon(data.partnerCode, data.plan);
    const referralCode = coupon ? "" : data.partnerCode;
    let codeInvalid = false;
    if (referralCode) {
      const { findApprovedPartner } = await import("@/lib/referral.server");
      codeInvalid = !(await findApprovedPartner(referralCode));
    }
    const { data: cfg, error: cfgErr } = await supabaseAdmin.from("pricing_config").select("*").eq("id", 1).single();
    if (cfgErr || !cfg) throw new Error("quote_unavailable");
    const { data: existing } = await db
      .from("event_purchases")
      .select("id, amount, reserved_until")
      .eq("user_id", context.userId)
      .eq("plan", data.plan)
      .eq("status", "pending")
      .maybeSingle();
    const locked = Boolean(existing && (!existing.reserved_until || new Date(existing.reserved_until) > new Date()));
    let base: number;
    let percent: number | null = null;
    if (locked && existing) {
      base = Number(existing.amount);
    } else {
      const { count, error: countErr } = await supabaseAdmin
        .from("event_purchases")
        .select("id", { count: "exact", head: true })
        .eq("is_early_bird", true)
        .eq("environment", "live")
        .or(`status.eq.paid,and(status.eq.pending,reserved_until.gte.${new Date().toISOString()})`);
      if (countErr) throw new Error("quote_unavailable");
      base = lockedPlanPrice(cfg, count ?? 0, data.plan);
      if (coupon) { base = applyCoupon(base, coupon); percent = Math.round(coupon.rate * 100); }
      else if (referralCode && !codeInvalid) {
        const { applyCreatorDiscount, CREATOR_DISCOUNT_RATE } = await import("@/lib/creator-discount");
        base = applyCreatorDiscount(base); percent = Math.round(CREATOR_DISCOUNT_RATE * 100);
      }
    }
    // Same rule as the order bump: Basic only, fixed price, not for accounts that already own the Live Photo Stream.
    let bumpAmount: number | null = null;
    if (data.bump && LPS_SALES_ENABLED && data.plan === "standard") {
      const { data: owned } = await db.from("event_purchases").select("id").eq("user_id", context.userId).eq("status", "paid")
        .in("plan", ["premium", "live_photo_stream", "basic_lps"]).limit(1);
      if (!owned || owned.length === 0) {
        let pendingBump: { amount: number } | null = null;
        if (locked && existing) {
          const r = await db.from("event_purchases").select("amount").eq("user_id", context.userId)
            .eq("parent_purchase_id", existing.id).eq("status", "pending").limit(1).maybeSingle();
          pendingBump = r.data as { amount: number } | null;
        }
        bumpAmount = Number(pendingBump ? pendingBump.amount : cfg.live_photo_stream_bump_price);
      }
    }
    return { amount: orderTotal(base, bumpAmount), percent, locked, codeInvalid };
  });

/** Admin edits the early-bird limit, the four prices, or closes/extends the offer manually. */
export const updatePricingConfig = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (v: { limit: number; standardEarly: number; standardRegular: number; premiumEarly: number; premiumRegular: number; offerMode: OfferMode }) => v,
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const standardEarly = Number(data.standardEarly);
    const standardRegular = Number(data.standardRegular);
    const premiumEarly = Number(data.premiumEarly);
    const premiumRegular = Number(data.premiumRegular);
    const limit = Math.floor(Number(data.limit));
    if (
      [standardEarly, standardRegular, premiumEarly, premiumRegular].some((n) => !Number.isFinite(n) || n <= 0) ||
      !Number.isFinite(limit) || limit < 0
    ) {
      throw new Error("Please enter valid, non-negative prices and limit.");
    }
    if (!["auto", "force_early", "force_regular"].includes(data.offerMode)) throw new Error("Invalid offer mode.");
    const { error } = await asAdminDb(context.supabase)
      .from("pricing_config")
      .update({
        early_bird_limit: limit,
        standard_early: standardEarly,
        standard_regular: standardRegular,
        premium_early: premiumEarly,
        premium_regular: premiumRegular,
        offer_mode: data.offerMode,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Admin confirms a pending payment or rejects a wrong/duplicate one. */
export const rejectPurchase = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string }) => v)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await asAdminDb(context.supabase)
      .from("event_purchases")
      .update({ status: "refunded", paid_at: null })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    // An order-bump row follows its plan order.
    await asAdminDb(context.supabase).from("event_purchases").update({ status: "refunded", paid_at: null }).eq("parent_purchase_id", data.id);
    const { cancelCommissionForPurchase } = await import("@/lib/referral.server");
    await cancelCommissionForPurchase(data.id, "Επιστροφή ή απόρριψη παραγγελίας");
    return { ok: true };
  });

export const confirmPurchase = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string }) => v)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await asAdminDb(context.supabase)
      .from("event_purchases")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    // An order-bump row is paid together with its plan order.
    const paidAt = new Date().toISOString();
    await asAdminDb(context.supabase).from("event_purchases").update({ status: "paid", paid_at: paidAt }).eq("parent_purchase_id", data.id).eq("status", "pending");
    const { data: row } = await asAdminDb(context.supabase)
      .from("event_purchases").select("user_id,plan,amount").eq("id", data.id).maybeSingle();
    // Commission counts only Basic and Premium orders, never the add-on or the bundle.
    if (row && ((row as { plan: string }).plan === "standard" || (row as { plan: string }).plan === "premium")) {
      const { createCommissionForPurchase } = await import("@/lib/referral.server");
      await createCommissionForPurchase(data.id);
    }
    if (row) {
      // Whoever now holds a Live Photo Stream gets their private album slug (idempotent).
      const { ensurePhotoStream } = await import("@/lib/addon-orders.server");
      await ensurePhotoStream((row as { user_id: string }).user_id).catch((e) => console.error("[photo-stream] slug failed", e));
    }
    if (row) {
      const { notifyUser } = await import("@/lib/email/send.server");
      const { tplPaymentConfirmed } = await import("@/lib/email/templates");
      const r = row as { user_id: string; plan: string; amount: number };
      const rendered = tplPaymentConfirmed({ plan: r.plan, amount: Number(r.amount) });
      await notifyUser(r.user_id, "Η πληρωμή σας επιβεβαιώθηκε — Kalesma", rendered.text, rendered).catch(() => undefined);
    }
    return { ok: true };
  });

/** Admin list of vendor profiles (active and suspended) for freeze/restore. */
export const listVendorProfilesAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "vendors" }) => v)
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any)
      .from("vendor_profiles")
      .select("id, business_name, category, city, approved, published_at, founding_partner_until, founding_partner_awarded_at")
      .order("business_name", { ascending: true })
    if (error) throw new Error(error.message);
    return (data ?? []).map((row: any) => ({ ...row, approved: row.approved || !!row.published_at })) as Array<{ id: string; business_name: string; category: string; city: string; approved: boolean; founding_partner_until: string | null; founding_partner_awarded_at: string | null }>;
  });

export const setFoundingPartnerExpiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; until: string | null }) => {
    if (!/^[0-9a-f-]{36}$/i.test(v.id)) throw new Error("Invalid id");
    if (v.until && (!/^\d{4}-\d{2}-\d{2}$/.test(v.until) || Number.isNaN(Date.parse(v.until)))) throw new Error("Invalid date");
    return v;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("vendor_profiles")
      .update({ founding_partner_until: data.until }).eq("id", data.id).not("founding_partner_awarded_at", "is", null);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Suspend (hide from /vendors) or restore a vendor profile. Admin-only. */
export const setVendorSuspended = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; suspended: boolean }) => {
    if (!/^[0-9a-f-]{36}$/i.test(v.id)) throw new Error("Invalid id");
    return { id: v.id, suspended: Boolean(v.suspended) };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (!data.suspended) {
      const { data: listing, error: listingError } = await supabaseAdmin.from("vendor_profiles").select("application_id").eq("id", data.id).maybeSingle();
      if (listingError) throw new Error(listingError.message);
      if (listing?.application_id) {
        // Reopen first: failure leaves the listing hidden, never visible but unclaimable.
        const { error: reopenError } = await supabaseAdmin.from("vendor_applications").update({ status: "pending" }).eq("id", listing.application_id).eq("status", "rejected");
        if (reopenError) throw new Error(reopenError.message);
      }
    }
    const { error } = await (supabaseAdmin as any)
      .from("vendor_profiles")
      .update({ approved: !data.suspended, published_at: data.suspended ? null : new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** VIP30 coupon: free Premium, founding partner (3 months 0%) and 20% referral partner — first 30 accounts only. */
export const redeemPromoCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { code: string; feedback?: string }) => ({ code: String(v.code ?? "").trim().toUpperCase().slice(0, 64), feedback: String(v.feedback ?? "").slice(0, 2000) }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (/^VIP30-[A-F0-9]{32}$/.test(data.code)) {
      const { data: res, error } = await (supabaseAdmin as any).rpc("redeem_creator_vip", { _user_id: context.userId, _code: data.code, _feedback: data.feedback });
      if (error) {
        const known = ["vip30_exhausted", "feedback_required", "code_used", "own_code", "already_vip", "invalid_promo_code"].find((k) => error.message.includes(k));
        throw new Error(known ?? "failed");
      }
      return res as { ok: boolean; already: boolean; partner_code?: string; founding?: boolean };
    }
    if (data.code !== "VIP30") throw new Error("invalid_promo_code");
    const { data: res, error } = await supabaseAdmin.rpc("redeem_vip30", { _user_id: context.userId });
    if (error) throw new Error(error.message.includes("vip30_exhausted") ? "vip30_exhausted" : error.message);
    return res as { ok: boolean; already: boolean; partner_code?: string; founding?: boolean };
  });
