/* eslint-disable @typescript-eslint/no-explicit-any */
// SERVER ONLY. Partner (referral) programme logic. Completely separate from the 5% vendor booking
// commission in commission.ts / bookings. Uses the service role: callers MUST authorise first.
// The generated Database type does not know these tables yet, so the client is deliberately untyped.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { exactEmailPattern } from "@/lib/security-input";

const db = supabaseAdmin as any;

export type CommissionBase = "gross" | "net_of_vat";
export type ReferralSettings = {
  commission_rate: number; // 0.2 = 20%
  attribution_window_days: number;
  hold_days: number;
  min_payout: number;
  commission_base: CommissionBase;
  vat_rate: number;
};
export const DEFAULT_REFERRAL_SETTINGS: ReferralSettings = {
  commission_rate: 0.2,
  attribution_window_days: 60,
  hold_days: 14,
  min_payout: 30,
  commission_base: "gross",
  vat_rate: 0.24,
};

const CODE_RE = /^[A-Z0-9]{5,12}$/;
// No 0/O/1/I so codes can be read out loud or typed from a phone screenshot.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeCode(raw: unknown): string {
  return String(raw ?? "").trim().toUpperCase();
}
export function isValidCodeFormat(code: string): boolean {
  return CODE_RE.test(code);
}
export function generatePartnerCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

export async function getReferralSettings(): Promise<ReferralSettings> {
  const { data, error } = await db.from("referral_settings").select("*").eq("id", 1).maybeSingle();
  if (error || !data) return DEFAULT_REFERRAL_SETTINGS;
  return {
    commission_rate: Number(data.commission_rate),
    attribution_window_days: Number(data.attribution_window_days),
    hold_days: Number(data.hold_days),
    min_payout: Number(data.min_payout),
    commission_base: data.commission_base === "net_of_vat" ? "net_of_vat" : "gross",
    vat_rate: Number(data.vat_rate),
  };
}

export async function isAdminUser(userId: string): Promise<boolean> {
  const { data, error } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  return !error && Boolean(data);
}
export async function assertAdminUser(userId: string): Promise<void> {
  if (!(await isAdminUser(userId))) throw new Error("Admin access is required for this area.");
}

/** Only approved partners can be credited. Suspended/rejected/pending codes are treated as invalid. */
export async function findApprovedPartner(rawCode: unknown): Promise<{ id: string; user_id: string | null; code: string } | null> {
  const code = normalizeCode(rawCode);
  if (!isValidCodeFormat(code)) return null;
  const { data } = await db.from("partners").select("id, user_id, code").eq("code", code).eq("status", "approved").maybeSingle();
  return data ?? null;
}

/** Counts a visit that arrived through a partner link. Stores no visitor identity. */
export async function recordClick(rawCode: unknown): Promise<{ valid: boolean; windowDays: number }> {
  const settings = await getReferralSettings();
  const partner = await findApprovedPartner(rawCode);
  if (!partner) return { valid: false, windowDays: settings.attribution_window_days };
  await db.from("referral_clicks").insert({ partner_id: partner.id });
  return { valid: true, windowDays: settings.attribution_window_days };
}

/** A signed-in user was referred by a partner. The last valid referral wins; expired ones are ignored. */
export async function claimReferral(userId: string, rawCode: unknown, seenAtIso: unknown): Promise<{ ok: boolean }> {
  const partner = await findApprovedPartner(rawCode);
  if (!partner) return { ok: false };
  const settings = await getReferralSettings();
  const now = Date.now();
  let seen = Date.parse(String(seenAtIso ?? ""));
  if (!Number.isFinite(seen) || seen > now) seen = now;
  if (seen < now - settings.attribution_window_days * 86_400_000) return { ok: false };
  const { data: existing } = await db.from("referral_attributions").select("seen_at").eq("user_id", userId).maybeSingle();
  if (existing && Date.parse(existing.seen_at) > seen) return { ok: true }; // a newer referral is already stored
  const { error } = await db.from("referral_attributions").upsert(
    { user_id: userId, partner_id: partner.id, seen_at: new Date(seen).toISOString(), claimed_at: new Date(now).toISOString() },
    { onConflict: "user_id" },
  );
  return { ok: !error };
}

/**
 * Decides which partner (if any) is credited for one order. A code typed at checkout wins; otherwise the
 * user's stored link attribution counts while it is inside the attribution window. Throws "invalid_partner_code"
 * if a typed code does not belong to an approved partner.
 */
export async function attachPurchaseReferral(userId: string, purchaseId: string, explicitCode?: unknown): Promise<"code" | "link" | null> {
  if (String(explicitCode ?? "").trim()) {
    const partner = await findApprovedPartner(explicitCode);
    if (!partner) throw new Error("invalid_partner_code");
    const { error } = await db.from("purchase_referrals").upsert(
      { purchase_id: purchaseId, partner_id: partner.id, source: "code" },
      { onConflict: "purchase_id" },
    );
    if (error) throw new Error(error.message);
    return "code";
  }
  const settings = await getReferralSettings();
  const { data: attribution } = await db.from("referral_attributions").select("partner_id, seen_at").eq("user_id", userId).maybeSingle();
  if (!attribution) return null;
  if (Date.parse(attribution.seen_at) < Date.now() - settings.attribution_window_days * 86_400_000) return null;
  const { data: partner } = await db.from("partners").select("id").eq("id", attribution.partner_id).eq("status", "approved").maybeSingle();
  if (!partner) return null;
  await db.from("purchase_referrals").upsert(
    { purchase_id: purchaseId, partner_id: partner.id, source: "link" },
    { onConflict: "purchase_id", ignoreDuplicates: true },
  );
  return "link";
}

/** Best effort: a commission problem must never block an admin from confirming a payment. */
export async function createCommissionForPurchase(purchaseId: string): Promise<void> {
  const { error } = await db.rpc("create_partner_commission", { _purchase_id: purchaseId });
  if (error) console.error("[referral] create commission failed", error.message);
  if (!error) {
    try {
      const { sendPurchaseCommissionEmails } = await import('./professional-email.server');
      await sendPurchaseCommissionEmails(purchaseId);
    } catch { console.error('[referral] commission notification deferred'); }
  }
}
export async function cancelCommissionForPurchase(purchaseId: string, reason: string): Promise<void> {
  const { error } = await db.rpc("cancel_partner_commission", { _purchase_id: purchaseId, _reason: reason });
  if (error) console.error("[referral] cancel commission failed", error.message);
}
export async function approveDueCommissions(partnerId?: string): Promise<void> {
  const { error } = partnerId
    ? await db.from("partner_commissions").update({ status: "approved", approved_at: new Date().toISOString() }).eq("partner_id", partnerId).eq("status", "hold").lte("hold_until", new Date().toISOString()).eq("needs_review", false)
    : await db.rpc("approve_due_partner_commissions");
  if (error) console.error("[referral] approve due failed", error.message);
}

// ---------------------------------------------------------------------------
// Partners
// ---------------------------------------------------------------------------
export type PartnerInput = {
  contactName: string; businessName: string; serviceType: string;
  website: string; instagram: string; email: string; phone: string;
};
const PARTNER_COLUMNS =
  "id, user_id, code, status, contact_name, business_name, service_type, website, instagram, email, phone, commission_rate, payout_iban, review_note, source, created_at, reviewed_at, terms_accepted_at";

/**
 * A partner row created from the vendor application form has no account yet. When the person later signs in with a
 * CONFIRMED email that matches, the row is linked to that account (so nobody has to register twice).
 */
export async function getPartnerForUser(userId: string): Promise<any | null> {
  const { data: own } = await db.from("partners").select(PARTNER_COLUMNS).eq("user_id", userId).maybeSingle();
  if (own) return own;
  const { data: auth } = await db.auth.admin.getUserById(userId);
  const email = String(auth?.user?.email ?? "").trim().toLowerCase();
  if (!email || !auth?.user?.email_confirmed_at) return null;
  const { data: unlinked } = await db.from("partners").select("id").is("user_id", null).ilike("email", exactEmailPattern(email)).limit(1).maybeSingle();
  if (!unlinked) return null;
  const { data: linked } = await db.from("partners").update({ user_id: userId }).eq("id", unlinked.id).is("user_id", null).select(PARTNER_COLUMNS).maybeSingle();
  return linked ?? null;
}

export async function createPartner(userId: string | null, input: PartnerInput, source: "partner_form" | "vendor_form"): Promise<{ partner: any | null; error: "exists" | "failed" | null }> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const { data, error } = await db.from("partners").insert({
      user_id: userId,
      code: generatePartnerCode(),
      status: "pending",
      contact_name: input.contactName,
      business_name: input.businessName,
      service_type: input.serviceType,
      website: input.website || null,
      instagram: input.instagram || null,
      email: input.email.toLowerCase(),
      phone: input.phone,
      terms_accepted_at: new Date().toISOString(),
      source,
    }).select(PARTNER_COLUMNS).single();
    if (!error) return { partner: data, error: null };
    if (error.code === "23505") {
      if (String(error.message).includes("user_id")) return { partner: null, error: "exists" };
      continue; // code collision: try another code
    }
    console.error("[referral] create partner failed", error.message);
    return { partner: null, error: "failed" };
  }
  return { partner: null, error: "failed" };
}

export async function partnerExistsByEmail(email: string): Promise<boolean> {
  const { data } = await db.from("partners").select("id").ilike("email", exactEmailPattern(email)).limit(1).maybeSingle();
  return Boolean(data);
}

export function maskIban(iban: string | null): string | null {
  if (!iban) return null;
  return iban.length > 8 ? `${iban.slice(0, 4)}…${iban.slice(-4)}` : iban;
}

// ---------------------------------------------------------------------------
// Marketing consent
// ---------------------------------------------------------------------------
export async function unsubscribeByToken(token: string): Promise<boolean> {
  if (!/^[0-9a-f]{32}$/.test(token)) return false;
  const { data } = await db.from("marketing_consents").select("user_id, consent").eq("unsubscribe_token", token).maybeSingle();
  if (!data) return false;
  if (data.consent) {
    const result = await db.from("marketing_consents").update({ consent: false, withdrawn_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("user_id", data.user_id);
    if (result.error) throw new Error("unsubscribe_failed");
  }
  const profile = await db.from("profiles").select("email").eq("id", data.user_id).maybeSingle();
  if (profile.error) throw new Error("unsubscribe_failed");
  if (profile.data?.email) {
    const exact = profile.data.email.replace(/[\\%_]/g, "\\$&");
    const result = await db.from("outreach_contacts").update({ status: "unsubscribed", consent: false }).ilike("email", exact);
    if (result.error) throw new Error("unsubscribe_failed");
    const newsletter = await db.from("customer_email_subscriptions").update({ consent: false }).ilike("email", exact);
    if (newsletter.error) throw new Error("unsubscribe_failed");
  }
  return true;
}
