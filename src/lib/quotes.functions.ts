import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { resolveAccess } from "@/lib/account.functions";
import { planAllows } from "@/lib/entitlements";

export type QuoteStatus = "sent" | "answered" | "accepted" | "declined" | "closed";
export type QuoteRow = {
  id: string; user_id: string; vendor_id: string; vendor_name: string; kind: "quote" | "booking";
  event_date: string | null; guests: number | null; message: string; status: QuoteStatus;
  reply: string | null; offer_amount: number | null; replied_at: string | null; created_at: string;
};

// quote_requests is staged in the draft migration; typed locally until generated types include it.
const qr = (s: SupabaseClient) => (s as unknown as { from: (t: "quote_requests") => any }).from("quote_requests");

export const createQuoteRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { vendorId: string; vendorName: string; kind: "quote" | "booking"; eventDate: string; guests: number | null; message: string }) => {
    const vendorId = v.vendorId.replace(/^v:/, "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(vendorId)) throw new Error("Sample profiles cannot receive requests");
    if (!v.vendorName || v.vendorName.length > 120) throw new Error("Invalid vendor");
    if (v.kind !== "quote" && v.kind !== "booking") throw new Error("Invalid kind");
    if (v.eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(v.eventDate)) throw new Error("Invalid date");
    if (v.guests !== null && !(v.guests > 0 && v.guests <= 2000)) throw new Error("Invalid guests");
    const message = v.message.trim();
    if (!message || message.length > 2000) throw new Error("Invalid message");
    return { ...v, vendorId, message };
  })
  .handler(async ({ data, context }) => {
    // Contacting professionals requires Standard or Premium (admins bypass).
    const { plan, isAdmin } = await resolveAccess(context.supabase, context.userId);
    if (!isAdmin && !planAllows(plan, "standard")) throw new Error("PLAN_REQUIRED:standard");
    const { data: vendor, error: vendorError } = await context.supabase.from("vendor_profiles").select("id,business_name").eq("id", data.vendorId).eq("approved", true).maybeSingle();
    if (vendorError || !vendor) throw new Error("Invalid professional");
    const { error } = await qr(context.supabase).insert({
      user_id: context.userId, vendor_id: vendor.id, vendor_name: vendor.business_name, kind: data.kind,
      event_date: data.eventDate || null, guests: data.guests, message: data.message,
    });
    if (error) throw new Error(error.message);
    // Best-effort email to the admin team; never blocks the request itself.
    const { notifyAdmins } = await import("@/lib/email/send.server");
    const { tplAdminQuoteRequest } = await import("@/lib/email/templates");
    const { data: profile } = await context.supabase.from("profiles").select("full_name,email").eq("id", context.userId).maybeSingle();
    const couple = (profile as { full_name: string | null; email: string | null } | null)?.full_name
      || (profile as { email: string | null } | null)?.email || "Ζευγάρι";
    const rendered = tplAdminQuoteRequest({ kind: data.kind, vendorName: data.vendorName, couple, eventDate: data.eventDate, guests: data.guests, message: data.message });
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
    return rows as QuoteRow[];
  });

export const answerQuoteRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; reply: string; offerAmount: number | null; status: QuoteStatus }) => {
    if (!/^[0-9a-f-]{36}$/.test(v.id)) throw new Error("Invalid id");
    if (v.reply.length > 4000) throw new Error("Reply too long");
    if (v.offerAmount !== null && !(v.offerAmount >= 0)) throw new Error("Invalid amount");
    return v;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await (context.supabase as unknown as { rpc: (f: string, a: object) => Promise<{ data: boolean }> })
      .rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Admin access is required for this area.");
    const { data: row } = await qr(context.supabase).select("*").eq("id", data.id).maybeSingle();
    const req = row as QuoteRow | null;
    if (!req) throw new Error("Not allowed");
    const { error } = await qr(context.supabase)
      .update({ reply: data.reply.trim() || null, offer_amount: data.offerAmount, status: data.status, replied_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    // Best-effort email to the couple so they learn about the reply without checking in.
    if (data.status === "answered") {
      const { notifyUser } = await import("@/lib/email/send.server");
      const { tplQuoteAnswered } = await import("@/lib/email/templates");
      const rendered = tplQuoteAnswered({ vendorName: req.vendor_name, offerAmount: req.offer_amount, reply: data.reply.trim() });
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
    const { error: upd } = await qr(admin)
      .update({ status: data.accept ? "accepted" : "declined" }).eq("id", data.id).eq("user_id", context.userId).eq("status", "answered");
    if (upd) throw new Error(upd.message);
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
