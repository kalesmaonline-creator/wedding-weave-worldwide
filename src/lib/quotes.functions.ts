import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { resolveAccess } from "@/lib/account.functions";
import { planAllows } from "@/lib/entitlements";
import { sanitizeDetails } from "@/lib/quote-questions";

/** sent = waiting for the professional · clarify = professional asked the couple · answered = offer on the table. */
export type QuoteStatus = "sent" | "clarify" | "answered" | "accepted" | "declined" | "closed";
export type QuoteMessage = { id: string; quote_id: string; sender: "couple" | "vendor" | "admin"; kind: "message" | "question" | "offer"; body: string; offer_amount: number | null; created_at: string };
export type QuoteRow = {
  id: string; user_id: string; vendor_id: string; vendor_name: string; kind: "quote" | "booking";
  event_date: string | null; guests: number | null; message: string; status: QuoteStatus;
  reply: string | null; offer_amount: number | null; replied_at: string | null; created_at: string;
  details?: Record<string, string> | null; messages?: QuoteMessage[];
};
/** What a professional sees: never the couple's identity or contact details before acceptance. */
export type VendorQuoteRow = Omit<QuoteRow, "user_id">;
export type QuoteContact = { name: string | null; email: string | null; phone: string | null };

// quote_requests is staged in the draft migration; typed locally until generated types include it.
const qr = (s: SupabaseClient) => (s as unknown as { from: (t: "quote_requests") => any }).from("quote_requests");
const qm = (s: SupabaseClient) => (s as unknown as { from: (t: "quote_messages") => any }).from("quote_messages");

/** Contact details stay inside the platform until the offer is accepted (protects the 5% commission). */
const CONTACT_RE = /[\w.+-]+@[\w-]+\.[\w.]+|(?:\+?\d[\s().-]?){9,}|https?:\/\/|www\.|\b(?:whatsapp|viber|telegram|instagram|facebook)\b/i;
const assertNoContact = (text: string) => { if (CONTACT_RE.test(text)) throw new Error("CONTACT_NOT_ALLOWED"); };

async function adminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as SupabaseClient;
}
/** Returns the vendor profile the current user owns, or null. */
async function ownVendorId(s: SupabaseClient, userId: string): Promise<string | null> {
  const { data } = await s.from("vendor_profiles").select("id").eq("user_id", userId).maybeSingle();
  return (data as { id: string } | null)?.id ?? null;
}

export const createQuoteRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { vendorId: string; vendorName: string; kind: "quote" | "booking"; eventDate: string; guests: number | null; message: string; details?: Record<string, string> }) => {
    const vendorId = v.vendorId.replace(/^v:/, "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(vendorId)) throw new Error("Sample profiles cannot receive requests");
    if (!v.vendorName || v.vendorName.length > 120) throw new Error("Invalid vendor");
    if (v.kind !== "quote" && v.kind !== "booking") throw new Error("Invalid kind");
    if (v.eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(v.eventDate)) throw new Error("Invalid date");
    if (v.guests !== null && !(v.guests > 0 && v.guests <= 2000)) throw new Error("Invalid guests");
    const message = v.message.trim();
    if (!message || message.length > 2000) throw new Error("Invalid message");
    const details = sanitizeDetails(v.details);
    assertNoContact(message);
    assertNoContact(Object.values(details).join(" "));
    return { ...v, vendorId, message, details };
  })
  .handler(async ({ data, context }) => {
    // Contacting professionals requires Standard or Premium (admins bypass).
    const { plan, isAdmin } = await resolveAccess(context.supabase, context.userId);
    if (!isAdmin && !planAllows(plan, "standard")) throw new Error("PLAN_REQUIRED:standard");
    const { data: vendor, error: vendorError } = await context.supabase.from("vendor_profiles").select("id,business_name,user_id").eq("id", data.vendorId).or("approved.eq.true,published_at.not.is.null").maybeSingle();
    if (vendorError || !vendor) throw new Error("Invalid professional");
    const { error } = await qr(context.supabase).insert({
      user_id: context.userId, vendor_id: vendor.id, vendor_name: vendor.business_name, kind: data.kind,
      event_date: data.eventDate || null, guests: data.guests, message: data.message, details: data.details,
    });
    if (error) throw new Error(error.message);
    // Best-effort email to the admin team; never blocks the request itself.
    const { notifyAdmins, notifyUser } = await import("@/lib/email/send.server");
    const { tplAdminQuoteRequest } = await import("@/lib/email/templates");
    const { data: profile } = await context.supabase.from("profiles").select("full_name,email").eq("id", context.userId).maybeSingle();
    const couple = (profile as { full_name: string | null; email: string | null } | null)?.full_name
      || (profile as { email: string | null } | null)?.email || "Ζευγάρι";
    const rendered = tplAdminQuoteRequest({ kind: data.kind, vendorName: data.vendorName, couple, eventDate: data.eventDate, guests: data.guests, message: data.message });
    // The professional answers inside the platform; the email carries no couple identity.
    const vendorUserId = (vendor as { user_id: string | null }).user_id;
    if (vendorUserId) {
      const { tplQuoteForVendor } = await import("@/lib/email/templates");
      const vr = tplQuoteForVendor({ kind: data.kind, eventDate: data.eventDate, guests: data.guests, text: data.message });
      await notifyUser(vendorUserId, `Νέο αίτημα ${data.kind === "booking" ? "κράτησης" : "προσφοράς"} — Kalesma`, vr.text, vr);
    }
    await notifyAdmins(
      `Νέο αίτημα ${data.kind === "booking" ? "κράτησης" : "προσφοράς"} — ${data.vendorName}`,
      rendered.text,
      rendered,
    );
    return { ok: true };
  });

/** Couples see their own rows; admins see all (enforced by RLS). */
export const listQuoteRequests = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "mine" | "all" }) => v)
  .handler(async ({ data, context }) => {
    let q = qr(context.supabase).select("*").order("created_at", { ascending: false });
    if (data.scope === "mine") q = q.eq("user_id", context.userId);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return withMessages(context.supabase, rows as QuoteRow[]);
  });

async function withMessages<T extends { id: string }>(s: SupabaseClient, rows: T[]): Promise<(T & { messages: QuoteMessage[] })[]> {
  if (!rows.length) return [];
  const { data: msgs } = await qm(s).select("id,quote_id,sender,kind,body,offer_amount,created_at").in("quote_id", rows.map((r) => r.id)).order("created_at", { ascending: true });
  const by = new Map<string, QuoteMessage[]>();
  for (const m of (msgs ?? []) as QuoteMessage[]) by.set(m.quote_id, [...(by.get(m.quote_id) ?? []), m]);
  return rows.map((r) => ({ ...r, messages: by.get(r.id) ?? [] }));
}

/** Requests addressed to the professional's own profile, without any couple identity. */
export const listVendorQuoteRequests = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const vendorId = await ownVendorId(context.supabase, context.userId);
    if (!vendorId) return [] as VendorQuoteRow[];
    // Read on the server after the ownership check: professionals have no direct table access, so couple ids never reach them.
    const admin = await adminClient();
    const { data: rows, error } = await qr(admin).select("*").eq("vendor_id", vendorId).order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const clean = (rows as QuoteRow[]).map(({ user_id: _u, ...r }) => r);
    return withMessages(admin, clean) as Promise<VendorQuoteRow[]>;
  });

/** Loads a request the caller may act on, as couple or as the professional it is addressed to. */
async function loadParticipant(userId: string, id: string, s: SupabaseClient) {
  const admin = await adminClient();
  const { data: row } = await qr(admin).select("*").eq("id", id).maybeSingle();
  const req = row as QuoteRow | null;
  if (!req) throw new Error("Not allowed");
  if (req.user_id === userId) return { admin, req, role: "couple" as const };
  const vendorId = await ownVendorId(s, userId);
  if (vendorId && vendorId === req.vendor_id.replace(/^v:/, "")) return { admin, req, role: "vendor" as const };
  throw new Error("Not allowed");
}

/** Question/clarification or reply inside the request thread, by the couple or the professional. */
export const postQuoteMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; body: string; kind?: "message" | "question" }) => {
    if (!/^[0-9a-f-]{36}$/.test(v.id)) throw new Error("Invalid id");
    const body = v.body.trim();
    if (!body || body.length > 2000) throw new Error("Invalid message");
    assertNoContact(body);
    return { id: v.id, body, kind: v.kind === "question" ? ("question" as const) : ("message" as const) };
  })
  .handler(async ({ data, context }) => {
    const { admin, req, role } = await loadParticipant(context.userId, data.id, context.supabase);
    if (req.status === "accepted" || req.status === "declined" || req.status === "closed") throw new Error("Request is closed");
    const { error } = await qm(admin).insert({ quote_id: req.id, sender: role, sender_user_id: context.userId, kind: role === "vendor" ? data.kind : "message", body: data.body });
    if (error) throw new Error(error.message);
    // Waiting-for-whom marker: the professional's question waits on the couple, the couple's answer on the professional.
    const next: QuoteStatus | null = role === "vendor" ? (req.status === "answered" ? null : "clarify") : (req.status === "clarify" ? "sent" : null);
    if (next) await qr(admin).update({ status: next }).eq("id", req.id);
    if (role === "vendor") {
      const { notifyUser } = await import("@/lib/email/send.server");
      const { tplQuoteAnswered } = await import("@/lib/email/templates");
      // Fixed notice only: message content stays behind sign-in to prevent caller-text injection.
      const r = tplQuoteAnswered({ vendorName: req.vendor_name, offerAmount: null, reply: "" });
      await notifyUser(req.user_id, `Νέο μήνυμα από ${req.vendor_name} — Kalesma`, r.text, r);
    } else {
      const { data: v } = await admin.from("vendor_profiles").select("user_id").eq("id", req.vendor_id.replace(/^v:/, "")).maybeSingle();
      const uid = (v as { user_id: string | null } | null)?.user_id;
      if (uid) {
        const { notifyUser } = await import("@/lib/email/send.server");
        const { tplQuoteForVendor } = await import("@/lib/email/templates");
        const r = tplQuoteForVendor({ kind: req.kind, eventDate: req.event_date ?? "", guests: req.guests, text: data.body });
        await notifyUser(uid, "Νέα απάντηση ζευγαριού — Kalesma", r.text, r);
      }
    }
    return { ok: true };
  });

/** The professional sets the final offer amount; the couple then accepts or declines it. */
export const vendorSendOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; amount: number; note: string }) => {
    if (!/^[0-9a-f-]{36}$/.test(v.id)) throw new Error("Invalid id");
    if (!(v.amount > 0 && v.amount <= 1_000_000)) throw new Error("Invalid amount");
    const note = v.note.trim();
    if (note.length > 2000) throw new Error("Invalid message");
    assertNoContact(note);
    return { id: v.id, amount: Math.round(v.amount * 100) / 100, note };
  })
  .handler(async ({ data, context }) => {
    const { admin, req, role } = await loadParticipant(context.userId, data.id, context.supabase);
    if (role !== "vendor") throw new Error("Not allowed");
    if (!["sent", "clarify", "answered"].includes(req.status)) throw new Error("Request is closed");
    const { error: upd } = await qr(admin).update({ offer_amount: data.amount, reply: data.note || null, status: "answered", replied_at: new Date().toISOString() }).eq("id", req.id).in("status", ["sent", "clarify", "answered"]);
    if (upd) throw new Error(upd.message);
    await qm(admin).insert({ quote_id: req.id, sender: "vendor", sender_user_id: context.userId, kind: "offer", body: data.note || `${data.amount} €`, offer_amount: data.amount });
    const { notifyUser } = await import("@/lib/email/send.server");
    const { tplQuoteAnswered } = await import("@/lib/email/templates");
    // Fixed notice only: vendor offer notes stay behind sign-in.
    const r = tplQuoteAnswered({ vendorName: req.vendor_name, offerAmount: data.amount, reply: "" });
    await notifyUser(req.user_id, `Νέα προσφορά από ${req.vendor_name} — Kalesma`, r.text, r);
    return { ok: true };
  });

/** Full contact details, only after the couple accepted the offer (confirmed booking). */
export const getQuoteContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string }) => {
    if (!/^[0-9a-f-]{36}$/.test(v.id)) throw new Error("Invalid id");
    return v;
  })
  .handler(async ({ data, context }): Promise<QuoteContact> => {
    const { admin, req, role } = await loadParticipant(context.userId, data.id, context.supabase);
    if (req.status !== "accepted") throw new Error("CONTACT_LOCKED");
    if (role === "couple") {
      const { data: v } = await admin.from("vendor_profiles").select("business_name,phone,email").eq("id", req.vendor_id.replace(/^v:/, "")).maybeSingle();
      const x = v as { business_name: string; phone: string | null; email: string | null } | null;
      return { name: x?.business_name ?? req.vendor_name, email: x?.email ?? null, phone: x?.phone ?? null };
    }
    const { data: p } = await admin.from("profiles").select("full_name,email").eq("id", req.user_id).maybeSingle();
    const x = p as { full_name: string | null; email: string | null } | null;
    return { name: x?.full_name ?? null, email: x?.email ?? null, phone: null };
  });

export const answerQuoteRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; reply: string; offerAmount: number | null; status: QuoteStatus }) => {
    if (!/^[0-9a-f-]{36}$/.test(v.id)) throw new Error("Invalid id");
    if (v.reply.length > 4000) throw new Error("Reply too long");
    if (v.offerAmount !== null && !(v.offerAmount > 0 && v.offerAmount <= 1_000_000)) throw new Error("Invalid amount");
    return v;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await (context.supabase as unknown as { rpc: (f: string, a: object) => Promise<{ data: boolean }> })
      .rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Admin access is required for this area.");
    const { data: row } = await qr(context.supabase).select("*").eq("id", data.id).maybeSingle();
    const req = row as QuoteRow | null;
    if (!req || req.user_id === context.userId) throw new Error("Not allowed");
    const { error } = await qr(context.supabase)
      .update({ reply: data.reply.trim() || null, offer_amount: data.offerAmount, status: data.status, replied_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    // Best-effort email to the couple so they learn about the reply without checking in.
    // Saving the same answer again never sends a second notice.
    const changed = req.status !== "answered" || Number(req.offer_amount ?? 0) !== Number(data.offerAmount ?? 0) || (req.reply ?? "") !== data.reply.trim();
    if (data.status === "answered" && changed) {
      const { notifyUser } = await import("@/lib/email/send.server");
      const { tplQuoteAnswered } = await import("@/lib/email/templates");
      const rendered = tplQuoteAnswered({ vendorName: req.vendor_name, offerAmount: data.offerAmount, reply: "" });
      await notifyUser(req.user_id, `Νέα απάντηση από ${req.vendor_name} — Kalesma`, rendered.text, rendered);
    }
    return { ok: true };
  });

/** Couple accepts/declines an answered offer; ownership is verified before the privileged update. */
export const respondToOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; accept: boolean }) => {
    if (!/^[0-9a-f-]{36}$/.test(v.id)) throw new Error("Invalid id");
    return v;
  })
  .handler(async ({ data, context }) => {
    const { data: row, error } = await qr(context.supabase).select("*").eq("id", data.id).maybeSingle();
    const req = row as QuoteRow | null;
    if (error || !req || req.user_id !== context.userId || req.status !== "answered") throw new Error("Not allowed");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const admin = supabaseAdmin as unknown as SupabaseClient;
    const { data: changedRows, error: upd } = await qr(admin)
      .update({ status: data.accept ? "accepted" : "declined" }).eq("id", data.id).eq("user_id", context.userId).eq("status", "answered").eq("offer_amount", req.offer_amount).select("id");
    if (upd) throw new Error(upd.message);
    // Two simultaneous answers: only the one that actually changed the request continues to the booking.
    if (!(changedRows as unknown[] | null)?.length) throw new Error("Not allowed");
    // Accepted offer → automatic booking in the 5% commission ledger.
    if (data.accept && req.offer_amount !== null && req.event_date) {
      const { data: vendor } = await admin.from("vendor_profiles").select("user_id,business_name,category").eq("id", req.vendor_id.replace(/^v:/, "")).maybeSingle();
      if (!vendor) throw new Error("Invalid professional");
      const category = vendor.category;
      const { data: profile } = await admin.from("profiles").select("full_name,email").eq("id", context.userId).maybeSingle();
      const p = profile as { full_name: string | null; email: string | null } | null;
      const { error: bookErr } = await (admin as unknown as { from: (t: "bookings") => any }).from("bookings").insert({
        couple_user_id: context.userId,
        couple_label: p?.full_name || p?.email || "Couple",
        vendor_name: vendor.business_name,
        vendor_user_id: vendor.user_id,
        category,
        event_date: req.event_date,
        gross_amount: Number(req.offer_amount),
        status: "confirmed",
        note: `Auto from quote request ${req.id}`,
        created_by: context.userId,
      });
      if (bookErr) throw new Error(bookErr.message);
    }
    return { ok: true };
  });
