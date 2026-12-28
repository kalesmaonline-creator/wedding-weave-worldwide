import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "@/lib/admin.functions";

const FILE = z.enum(["planner", "guestbook"]);
const PRODUCT = z.enum(["planner", "guestbook", "bundle"]);

/** Public: which PDFs are uploaded, so buy buttons can be disabled. */
export const getPrintableAvailability = createServerFn({ method: "GET" }).handler(async () => {
  // Reads only which product names exist; no paths or private data leave the server.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("printable_files").select("product");
  const have = new Set((data ?? []).map((r) => r.product));
  return { planner: have.has("planner"), guestbook: have.has("guestbook") };
});

/** Signed-in buyer records a pending order; the database sets the price and requires consent. */
export const createPrintableOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => z.object({ product: PRODUCT, consent: z.literal(true), lang: z.enum(["el", "en", "it"]) }).parse(v))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.rpc("create_printable_order", { _product: data.product, _consent: data.consent, _lang: data.lang });
    if (error || !row) return { error: error?.message.includes("file_unavailable") ? "file_unavailable" : "failed" } as const;
    const r = row as unknown as { id: string; amount: number };
    const { notifyAdmins } = await import("@/lib/email/send.server");
    await notifyAdmins("Νέα παραγγελία εκτυπώσιμου — Kalesma", `Νέα παραγγελία ${data.product} · ${r.amount}€ · αναμονή πληρωμής.`).catch(() => undefined);
    return { id: r.id, amount: Number(r.amount) };
  });

export const listMyPrintableOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("printable_orders").select("id,product,amount,status,created_at").eq("user_id", context.userId).order("created_at", { ascending: false });
    if (error) throw new Error("Could not load orders");
    return data.map((r) => ({ ...r, amount: Number(r.amount) }));
  });

export const listPrintableOrdersAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase.from("printable_orders").select("id,user_id,product,amount,status,created_at,paid_at,consent_at").order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error(error.message);
    const ids = [...new Set(data.map((r) => r.user_id))];
    const { data: profiles } = ids.length ? await context.supabase.from("profiles").select("id,email").in("id", ids) : { data: [] };
    const email = new Map((profiles ?? []).map((p) => [p.id, p.email]));
    const { data: files } = await context.supabase.from("printable_files").select("product,uploaded_at");
    return { orders: data.map((r) => ({ ...r, amount: Number(r.amount), email: email.get(r.user_id) ?? null })), files: files ?? [] };
  });

export const markPrintableOrderPaid = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => z.object({ id: z.string().uuid() }).parse(v))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: existing } = await context.supabase.from("printable_orders").select("user_id,status").eq("id", data.id).maybeSingle();
    if (!existing || existing.status !== "pending" || existing.user_id === context.userId) throw new Error("Not allowed");
    const { data: row, error } = await context.supabase.from("printable_orders").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", data.id).eq("status", "pending").neq("user_id", context.userId).select("user_id").maybeSingle();
    if (error) throw new Error(error.message);
    if (row) {
      const { notifyUser } = await import("@/lib/email/send.server");
      await notifyUser(row.user_id, "Your Kalesma printable is ready", "Your payment is confirmed. Download your file at https://kalesma.online/printables under “My downloads”.").catch(() => undefined);
    }
    return { ok: true };
  });

/** Admin records the uploaded file path (the upload itself goes to the private bucket under admin-only storage rules). */
export const recordPrintableUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v) => z.object({ product: FILE, path: z.string().regex(/^(planner|guestbook)\/[\w.-]+\.pdf$/) }).parse(v))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    if (!data.path.startsWith(`${data.product}/`)) throw new Error("bad path");
    const { error } = await context.supabase.from("printable_files").upsert({ product: data.product, storage_path: data.path, uploaded_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

