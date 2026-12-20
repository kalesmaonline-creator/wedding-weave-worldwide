import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { B2B_STAGES, MAX_DAILY_CAP, QUICK_REPLY_MAX, clampDailyCap, parseBusinessNames } from "./sales-manager";

/** Every action here is admin-only: the role is read from the roles table as the caller, on the server. */
async function adminDb(supabase: SupabaseClient<Database>) {
  const { data, error } = await supabase.rpc("is_admin");
  if (error || !data) throw new Error("Απαιτείται πρόσβαση διαχειριστή.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
const idInput = (v: unknown) => z.object({ id: z.string().uuid() }).parse(v);

export const getSalesDashboard = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = await adminDb(context.supabase);
  const { loadSalesDashboard } = await import("./sales-manager.server");
  return loadSalesDashboard(db);
});

export const updateSalesSettings = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ autopilot: z.boolean(), dailyCap: z.number().int().min(0).max(MAX_DAILY_CAP) }).parse(v))
  .handler(async ({ data, context }) => {
    const db = await adminDb(context.supabase);
    const { saveSalesSettings } = await import("./sales-manager.server");
    await saveSalesSettings(db, context.userId, data.autopilot, clampDailyCap(data.dailyCap));
    return { ok: true };
  });

export const approveSalesEmail = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput)
  .handler(async ({ data, context }) => {
    const db = await adminDb(context.supabase);
    const { deliverSalesLog } = await import("./sales-manager.server");
    return deliverSalesLog(db, data.id, true);
  });

export const dismissSalesDraft = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput)
  .handler(async ({ data, context }) => {
    const db = await adminDb(context.supabase);
    const { error } = await db.from("sales_logs").update({ status: "dismissed" }).eq("id", data.id).in("status", ["draft", "queued"]);
    if (error) throw new Error("Η ενέργεια δεν ολοκληρώθηκε.");
    return { ok: true };
  });

export const markSalesProposalSent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput)
  .handler(async ({ data, context }) => {
    const db = await adminDb(context.supabase);
    const { markProposalSent } = await import("./sales-manager.server");
    return { ok: await markProposalSent(db, data.id) };
  });

export const generateB2bProposals = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ category: z.string().trim().min(2).max(40), city: z.string().trim().min(2).max(40), names: z.string().max(1500), offer: z.enum(["listing", "partnership"]) }).parse(v))
  .handler(async ({ data, context }) => {
    const db = await adminDb(context.supabase);
    const { draftB2bProposals } = await import("./sales-manager.server");
    const clean = (s: string) => s.replace(/[\u0000-\u001f<>]/g, " ").trim();
    return draftB2bProposals(db, { category: clean(data.category), city: clean(data.city), names: parseBusinessNames(data.names), offer: data.offer });
  });

export const quickSalesReply = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ message: z.string().trim().min(5).max(QUICK_REPLY_MAX), lang: z.enum(["auto", "el", "en", "it"]).default("auto") }).parse(v))
  .handler(async ({ data, context }) => {
    const db = await adminDb(context.supabase);
    const { draftQuickReply } = await import("./sales-manager.server");
    return draftQuickReply(db, data.message, data.lang);
  });

export const setB2bStage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ id: z.string().uuid(), stage: z.enum(B2B_STAGES) }).parse(v))
  .handler(async ({ data, context }) => {
    const db = await adminDb(context.supabase);
    const { error } = await db.from("sales_b2b_contacts").update({ stage: data.stage, updated_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw new Error("Η αλλαγή δεν αποθηκεύτηκε.");
    return { ok: true };
  });

export const draftRewardMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput)
  .handler(async ({ data, context }) => {
    const db = await adminDb(context.supabase);
    const { draftPartnerReward } = await import("./sales-manager.server");
    return draftPartnerReward(db, data.id);
  });

export const runSalesManagerNow = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = await adminDb(context.supabase);
  const { runSalesManager } = await import("./sales-manager.server");
  return runSalesManager(db);
});
