import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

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
    if (!/^[a-z0-9-]{1,40}$/.test(v.vendorId)) throw new Error("Invalid vendor");
    if (!v.vendorName || v.vendorName.length > 120) throw new Error("Invalid vendor");
    if (v.kind !== "quote" && v.kind !== "booking") throw new Error("Invalid kind");
    if (v.eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(v.eventDate)) throw new Error("Invalid date");
    if (v.guests !== null && !(v.guests > 0 && v.guests <= 2000)) throw new Error("Invalid guests");
    const message = v.message.trim();
    if (!message || message.length > 2000) throw new Error("Invalid message");
    return { ...v, message };
  })
  .handler(async ({ data, context }) => {
    const { error } = await qr(context.supabase).insert({
      user_id: context.userId, vendor_id: data.vendorId, vendor_name: data.vendorName, kind: data.kind,
      event_date: data.eventDate || null, guests: data.guests, message: data.message,
    });
    if (error) throw new Error(error.message);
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
    const { error } = await qr(context.supabase)
      .update({ reply: data.reply.trim() || null, offer_amount: data.offerAmount, status: data.status, replied_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Couple accepts or declines an answered offer. Runs as admin-free update via a narrow check. */
export const respondToOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; accept: boolean }) => {
    if (!/^[0-9a-f-]{36}$/.test(v.id)) throw new Error("Invalid id");
    return v;
  })
  .handler(async ({ data, context }) => {
    const { data: row, error } = await qr(context.supabase).select("id,user_id,status").eq("id", data.id).maybeSingle();
    if (error || !row || row.user_id !== context.userId || row.status !== "answered") throw new Error("Not allowed");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: upd } = await qr(supabaseAdmin as unknown as SupabaseClient)
      .update({ status: data.accept ? "accepted" : "declined" }).eq("id", data.id).eq("user_id", context.userId);
    if (upd) throw new Error(upd.message);
    return { ok: true };
  });
