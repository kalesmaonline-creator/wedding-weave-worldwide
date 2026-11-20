/* eslint-disable @typescript-eslint/no-explicit-any */
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Every handler imports the server module lazily so the service-role client never reaches the browser bundle.
const srv = () => import("@/lib/referral.server");

function sameOriginOrThrow() {
  const request = getRequest();
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) throw new Error("invalid");
}

// ---------------------------------------------------------------------------
// Public: link click + unsubscribe
// ---------------------------------------------------------------------------
export const trackReferralClick = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ code: z.string().trim().max(20) }).parse(v))
  .handler(async ({ data }) => {
    sameOriginOrThrow();
    const s = await srv();
    return s.recordClick(data.code);
  });

export const unsubscribeMarketing = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ token: z.string().trim().max(64) }).parse(v))
  .handler(async ({ data }) => {
    sameOriginOrThrow();
    const s = await srv();
    return { ok: await s.unsubscribeByToken(data.token) };
  });

// ---------------------------------------------------------------------------
// Signed-in user: remember who referred them
// ---------------------------------------------------------------------------
export const claimReferral = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ code: z.string().trim().max(20), seenAt: z.string().max(40) }).parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    return s.claimReferral(context.userId, data.code, data.seenAt);
  });

// ---------------------------------------------------------------------------
// Partner: apply + dashboard
// ---------------------------------------------------------------------------
const applySchema = z.object({
  contactName: z.string().trim().min(2).max(120),
  businessName: z.string().trim().min(2).max(120),
  serviceType: z.string().trim().min(2).max(80),
  website: z.string().trim().max(200).refine((v) => !v || /^https?:\/\//i.test(v), "url"),
  instagram: z.string().trim().max(200),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(6).max(30),
  acceptTerms: z.literal(true),
  // Optional: code of the partner who invited this person into their team.
  sponsorCode: z.string().trim().max(20).optional(),
});
export const partnerApplicationSchema = applySchema;

export const applyAsPartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => applySchema.parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    const existing = await s.getPartnerForUser(context.userId);
    if (existing) return { ok: true as const, already: true as const };
    const { acceptTerms: _t, sponsorCode, ...input } = data;
    let sponsorId: string | null = null;
    if (sponsorCode) {
      const sponsor = await s.findApprovedPartner(sponsorCode);
      if (!sponsor || sponsor.user_id === context.userId) return { ok: false as const, reason: "invalid_sponsor" as const };
      sponsorId = sponsor.id;
    }
    const { partner, error } = await s.createPartner(context.userId, input, "partner_form", sponsorId);
    if (error === "exists") return { ok: true as const, already: true as const };
    if (!partner) return { ok: false as const };
    const { notifyAdmins } = await import("@/lib/email/send.server");
    const text = `Νέα αίτηση συνεργάτη: ${data.businessName} (${data.serviceType}) · ${data.email} · ${data.phone}`;
    await notifyAdmins(`Νέα αίτηση συνεργάτη — ${data.businessName}`, text);
    return { ok: true as const, already: false as const };
  });

export const getMyPartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "me" }) => v)
  .handler(async ({ context }) => {
    const s = await srv();
    const partner = await s.getPartnerForUser(context.userId);
    if (!partner) return { partner: null };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    await s.approveDueCommissions();
    const settings = await s.getReferralSettings();
    const [clicks, signups, commissions] = await Promise.all([
      db.from("referral_clicks").select("id", { count: "exact", head: true }).eq("partner_id", partner.id),
      db.from("referral_attributions").select("user_id", { count: "exact", head: true }).eq("partner_id", partner.id),
      // Anonymised on purpose: no buyer id, name or email ever leaves the server for a partner.
      db.from("partner_commissions")
        .select("order_no, plan, amount, status, created_at, paid_out_at, payout_reference, hold_until, tier")
        .eq("partner_id", partner.id).order("created_at", { ascending: false }).limit(500),
    ]);
    const [attrRows, codeUses, vipRows, teamRows, sponsorRow] = await Promise.all([
      db.from("referral_attributions").select("user_id").eq("partner_id", partner.id).limit(10000),
      db.from("purchase_referrals").select("purchase_id", { count: "exact", head: true }).eq("partner_id", partner.id).eq("source", "code"),
      db.from("creator_vip_codes").select("code, created_at, redeemed_at").eq("partner_id", partner.id).order("created_at", { ascending: false }),
      // Team members: only the business name, status and joining date — never their contact details.
      db.from("partners").select("business_name, status, sponsor_set_at").eq("sponsor_partner_id", partner.id).order("sponsor_set_at", { ascending: false }).limit(500),
      partner.sponsor_partner_id
        ? db.from("partners").select("business_name").eq("id", partner.sponsor_partner_id).maybeSingle()
        : Promise.resolve({ data: null }),
    ]);
    const teamMembers = ((teamRows.data ?? []) as any[]).map((m) => ({ name: m.business_name as string, status: m.status as string, joinedAt: m.sponsor_set_at as string | null }));
    const referredIds = ((attrRows.data ?? []) as Array<{ user_id: string }>).map((r) => r.user_id);
    const vendorsRes = referredIds.length
      ? await db.from("vendor_profiles").select("id", { count: "exact", head: true }).in("user_id", referredIds)
      : { count: 0 };
    const rows = (commissions.data ?? []) as Array<{ amount: number; status: string; tier: number }>;
    const sum = (st: string) => rows.filter((r) => r.status === st).reduce((a, r) => a + Number(r.amount), 0);
    const teamEarned = rows.filter((r) => r.tier === 2 && r.status !== "cancelled").reduce((a, r) => a + Number(r.amount), 0);
    return {
      partner: {
        status: partner.status as string,
        code: partner.code as string,
        businessName: partner.business_name as string,
        rate: Number(partner.commission_rate ?? settings.commission_rate),
        payoutIban: partner.payout_iban ? s.maskIban(partner.payout_iban) : null,
      },
      stats: { clicks: clicks.count ?? 0, signups: signups.count ?? 0, orders: rows.filter((r) => r.status !== "cancelled" && r.tier !== 2).length },
      team: {
        members: teamMembers,
        approvedMembers: teamMembers.filter((m) => m.status === "approved").length,
        earned: teamEarned,
        teamOrders: rows.filter((r) => r.tier === 2 && r.status !== "cancelled").length,
        rate: settings.team_rate,
        months: settings.team_months,
        invitedBy: (sponsorRow?.data?.business_name as string | undefined) ?? null,
      },
      totals: { hold: sum("hold"), approved: sum("approved"), paid: sum("paid"), cancelled: sum("cancelled") },
      minPayout: settings.min_payout,
      holdDays: settings.hold_days,
      commissions: (commissions.data ?? []) as any[],
      creator: {
        referredVendors: vendorsRes.count ?? 0,
        discountUses: codeUses.count ?? 0,
        vipCodes: ((vipRows.data ?? []) as any[]).map((v) => ({ code: v.code as string, createdAt: v.created_at as string, redeemedAt: v.redeemed_at as string | null })),
      },
    };
  });

/** Admin: reserve one single-use VIP30 giveaway code for an approved creator (counts toward the 30-seat cap). */
export const allocateCreatorVip = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ partnerId: z.string().uuid() }).parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: code, error } = await (supabaseAdmin as any).rpc("allocate_creator_vip", { _partner_id: data.partnerId, _admin: context.userId });
    if (error) throw new Error(error.message.includes("vip30_exhausted") ? "vip30_exhausted" : error.message.includes("partner_not_approved") ? "partner_not_approved" : "failed");
    return { code: code as string };
  });

export const getVipSeats = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "vip" }) => v)
  .handler(async ({ context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const [{ data: left }, { data: codes }] = await Promise.all([
      db.rpc("vip30_seats_left"),
      db.from("creator_vip_codes").select("code, partner_id, redeemed_at, feedback, created_at").order("created_at", { ascending: false }),
    ]);
    return { left: Number(left ?? 0), codes: (codes ?? []) as Array<{ code: string; partner_id: string; redeemed_at: string | null; feedback: string | null; created_at: string }> };
  });

export const setMyPayoutIban = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ iban: z.string().trim().max(40).transform((x) => x.replace(/\s+/g, "").toUpperCase()).refine((x) => x === "" || /^[A-Z]{2}[0-9A-Z]{13,32}$/.test(x)) }).parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    const partner = await s.getPartnerForUser(context.userId);
    if (!partner) throw new Error("not_a_partner");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("partners").update({ payout_iban: data.iban || null }).eq("id", partner.id);
    if (error) throw new Error("save_failed");
    return { ok: true };
  });

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------
export const getReferralAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "referral-admin" }) => v)
  .handler(async ({ context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    await s.approveDueCommissions();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const [settings, partners, commissions, clicks, attributions] = await Promise.all([
      s.getReferralSettings(),
      db.from("partners").select("*").order("created_at", { ascending: false }).limit(1000),
      db.from("partner_commissions").select("*").order("created_at", { ascending: false }).limit(2000),
      db.from("referral_clicks").select("partner_id").limit(100000),
      db.from("referral_attributions").select("partner_id").limit(100000),
    ]);
    const count = (rows: Array<{ partner_id: string }> | null) => {
      const m: Record<string, number> = {};
      for (const r of rows ?? []) m[r.partner_id] = (m[r.partner_id] ?? 0) + 1;
      return m;
    };
    const clickBy = count(clicks.data);
    const signupBy = count(attributions.data);
    const partnerRows = (partners.data ?? []) as any[];
    const byId = new Map(partnerRows.map((p) => [p.id, p]));
    const buyerIds = Array.from(new Set(((commissions.data ?? []) as any[]).map((c) => c.buyer_user_id).filter(Boolean)));
    const { data: profiles } = buyerIds.length ? await db.from("profiles").select("id, email, full_name").in("id", buyerIds) : { data: [] };
    const profileBy = new Map(((profiles ?? []) as any[]).map((p) => [p.id, p]));
    return {
      settings,
      partners: partnerRows.map((p) => ({
        id: p.id, code: p.code, status: p.status, contactName: p.contact_name, businessName: p.business_name, serviceType: p.service_type,
        website: p.website, instagram: p.instagram, email: p.email, phone: p.phone, rate: p.commission_rate === null ? null : Number(p.commission_rate),
        payoutIban: p.payout_iban, source: p.source, createdAt: p.created_at, reviewNote: p.review_note,
        sponsorId: (p.sponsor_partner_id ?? null) as string | null, sponsorSetAt: (p.sponsor_set_at ?? null) as string | null,
        clicks: clickBy[p.id] ?? 0, signups: signupBy[p.id] ?? 0,
      })),
      commissions: ((commissions.data ?? []) as any[]).map((c) => ({
        id: c.id, orderNo: c.order_no, partnerId: c.partner_id, partnerName: byId.get(c.partner_id)?.business_name ?? "—",
        partnerCode: byId.get(c.partner_id)?.code ?? "", buyer: profileBy.get(c.buyer_user_id)?.email ?? "—",
        plan: c.plan, base: Number(c.base_amount), rate: Number(c.rate), amount: Number(c.amount), status: c.status, source: c.source,
        holdUntil: c.hold_until, needsReview: c.needs_review, reviewReason: c.review_reason, createdAt: c.created_at,
        paidOutAt: c.paid_out_at, payoutReference: c.payout_reference, cancelReason: c.cancel_reason, tier: Number(c.tier ?? 1),
      })),
    };
  });

export const reviewPartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["approved", "rejected", "suspended", "pending"]), note: z.string().trim().max(500).optional() }).parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("partners")
      .update({ status: data.status, review_note: data.note || null, reviewed_at: new Date().toISOString(), reviewed_by: context.userId }).eq("id", data.id);
    if (error) throw new Error("save_failed");
    return { ok: true };
  });

export const setPartnerRate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid(), rate: z.number().min(0).max(1).nullable() }).parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Only affects FUTURE orders: existing commissions keep the rate and amount stored on them.
    const { error } = await (supabaseAdmin as any).from("partners").update({ commission_rate: data.rate }).eq("id", data.id);
    if (error) throw new Error("save_failed");
    return { ok: true };
  });

/** Admin: put a partner in someone's team (or take them out). Only approved partners can lead a team. */
export const setPartnerSponsor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid(), sponsorId: z.string().uuid().nullable() }).parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    if (data.sponsorId) {
      if (data.sponsorId === data.id) throw new Error("invalid_sponsor");
      const { data: sponsor } = await db.from("partners").select("id, status, sponsor_partner_id").eq("id", data.sponsorId).maybeSingle();
      if (!sponsor || sponsor.status !== "approved" || sponsor.sponsor_partner_id === data.id) throw new Error("invalid_sponsor");
    }
    // Only future paid orders are affected: commissions already recorded never change.
    const { error } = await db.from("partners").update({ sponsor_partner_id: data.sponsorId }).eq("id", data.id);
    if (error) throw new Error(String(error.message).includes("sponsor_cycle") ? "invalid_sponsor" : "save_failed");
    return { ok: true };
  });

export const updateReferralSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({
    commissionRate: z.number().min(0).max(1),
    attributionWindowDays: z.number().int().min(1).max(365),
    holdDays: z.number().int().min(0).max(365),
    minPayout: z.number().min(0).max(100000),
    commissionBase: z.enum(["gross", "net_of_vat"]),
    vatRate: z.number().min(0).max(1),
    teamRate: z.number().min(0).max(0.2),
    teamMonths: z.number().int().min(0).max(60),
  }).parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Existing commissions are never recalculated: rate, base and amount are stored per order.
    const { error } = await (supabaseAdmin as any).from("referral_settings").update({
      commission_rate: data.commissionRate, attribution_window_days: data.attributionWindowDays, hold_days: data.holdDays,
      min_payout: data.minPayout, commission_base: data.commissionBase, vat_rate: data.vatRate,
      team_rate: data.teamRate, team_months: data.teamMonths, updated_at: new Date().toISOString(),
    }).eq("id", 1);
    if (error) throw new Error("save_failed");
    return { ok: true };
  });

export const reviewCommission = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid(), action: z.enum(["clear_review", "cancel"]), note: z.string().trim().max(300).optional() }).parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    if (data.action === "clear_review") {
      const { error } = await db.from("partner_commissions").update({ needs_review: false }).eq("id", data.id).eq("status", "hold");
      if (error) throw new Error("save_failed");
    } else {
      const { error } = await db.from("partner_commissions")
        .update({ status: "cancelled", cancelled_at: new Date().toISOString(), cancel_reason: data.note || "Ακυρώθηκε από διαχειριστή" })
        .eq("id", data.id).in("status", ["hold", "approved"]);
      if (error) throw new Error("save_failed");
    }
    return { ok: true };
  });

export const markCommissionsPaid = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({
    ids: z.array(z.string().uuid()).min(1).max(200),
    reference: z.string().trim().min(2).max(100),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    force: z.boolean().optional(),
  }).parse(v))
  .handler(async ({ data, context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as any;
    const { data: rows, error } = await db.from("partner_commissions").select("id, partner_id, amount, status, needs_review").in("id", data.ids);
    if (error) throw new Error("save_failed");
    const list = (rows ?? []) as Array<{ id: string; partner_id: string; amount: number; status: string; needs_review: boolean }>;
    if (list.length !== data.ids.length || list.some((r) => r.status !== "approved" || r.needs_review)) throw new Error("not_payable");
    const settings = await s.getReferralSettings();
    const perPartner: Record<string, number> = {};
    for (const r of list) perPartner[r.partner_id] = (perPartner[r.partner_id] ?? 0) + Number(r.amount);
    if (!data.force && Object.values(perPartner).some((t) => t < settings.min_payout)) throw new Error("below_min_payout");
    const { error: upErr } = await db.from("partner_commissions")
      .update({ status: "paid", paid_out_at: data.date, payout_reference: data.reference }).in("id", data.ids).eq("status", "approved");
    if (upErr) throw new Error("save_failed");
    return { ok: true, count: list.length };
  });

export const listUnpaidUsers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "unpaid" }) => v)
  .handler(async ({ context }) => {
    const s = await srv();
    await s.assertAdminUser(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any).rpc("admin_unpaid_users");
    if (error) throw new Error("load_failed");
    return ((data ?? []) as any[]).map((u) => ({
      userId: u.user_id as string, email: (u.email ?? "") as string, name: (u.full_name ?? "") as string,
      signedUpAt: u.signed_up_at as string, lastActivityAt: u.last_activity_at as string, hasConsent: Boolean(u.has_consent),
      eventType: (u.event_type ?? "") as string, unsubscribeToken: (u.unsubscribe_token ?? null) as string | null,
    }));
  });
