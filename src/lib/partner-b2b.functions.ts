import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "@/lib/admin.functions";
import { PARTNER_PACKAGES, PARTNER_PAYMENT_METHODS, type PartnerAccount, type PartnerOrderRow, type PartnerPackageKey, type PartnerPaymentMethod } from "@/lib/partner-b2b";

type Rpc = { rpc: (fn: string, args?: object) => Promise<{ data: unknown; error: { message: string } | null }> };
type Db = { from: (t: string) => any };
const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

export type PartnerOrderInput = { packageKey: PartnerPackageKey; company: string; afm: string; doy: string; email: string; phone: string; method: PartnerPaymentMethod };

/** Saves a pending order. Package name, credits and price come from the server-side list, never from the client. */
export const createPartnerOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: PartnerOrderInput) => v)
  .handler(async ({ data, context }) => {
    const pkg = PARTNER_PACKAGES.find((p) => p.key === data.packageKey);
    if (!pkg) throw new Error("INVALID_PACKAGE");
    if (!PARTNER_PAYMENT_METHODS.includes(data.method)) throw new Error("INVALID_METHOD");
    const company = text(data.company, 120), doy = text(data.doy, 80), phone = text(data.phone, 30), email = text(data.email, 160).toLowerCase();
    const afm = text(data.afm, 9);
    if (!company || !doy || phone.length < 8) throw new Error("INVALID_FIELDS");
    if (!/^\d{9}$/.test(afm)) throw new Error("INVALID_AFM");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("INVALID_EMAIL");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as Db;
    const { data: row, error } = await db.from("partner_orders").insert({
      user_id: context.userId, package_name: pkg.name, credits_amount: pkg.credits, total_price: pkg.price,
      company_name: company, afm, doy, email, phone, payment_method: data.method, status: "pending",
    }).select("id").single();
    if (error) throw new Error("ORDER_FAILED");
    const { notifyAdmins } = await import("@/lib/email/send.server");
    await notifyAdmins("Νέα B2B παραγγελία πακέτου", `${pkg.name} (${pkg.credits} credits, ${pkg.price}€) από ${company}, ΑΦΜ ${afm}. Τρόπος πληρωμής: ${data.method}. Εγκρίνετέ την από το Admin.`).catch(() => undefined);
    return { id: (row as { id: string }).id, amount: pkg.price, packageName: pkg.name };
  });

export const getMyPartnerAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PartnerAccount | null> => {
    const { data } = await (context.supabase as unknown as Db).from("partner_accounts").select("is_partner,premium_credits,partner_brand_name").eq("user_id", context.userId).maybeSingle();
    return (data as PartnerAccount | null) ?? null;
  });

/** Spends 1 credit to unlock Premium on the account that uses this email (the partner's own email works too). */
export const spendPartnerCredit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { clientEmail: string }) => v)
  .handler(async ({ data, context }) => {
    const email = text(data.clientEmail, 160);
    const { data: clientId, error } = await (context.supabase as unknown as Rpc).rpc("use_partner_credit", { _client_email: email });
    if (error) {
      const m = error.message;
      if (m.includes("CLIENT_UNAVAILABLE")) throw new Error("CLIENT_UNAVAILABLE");
      if (m.includes("NO_CREDITS")) throw new Error("NO_CREDITS");
      throw new Error("FAILED");
    }
    const { ensurePhotoStream } = await import("@/lib/addon-orders.server");
    await ensurePhotoStream(String(clientId)).catch((e) => console.error("[partner-credit] photo stream", e));
    return { ok: true };
  });

export const savePartnerBrand = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { name: string }) => v)
  .handler(async ({ data, context }) => {
    const { error } = await (context.supabase as unknown as Rpc).rpc("set_partner_brand", { _name: text(data.name, 80) });
    if (error) throw new Error("FAILED");
    return { ok: true };
  });

export const listPartnerOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PartnerOrderRow[]> => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await (context.supabase as unknown as Db).from("partner_orders").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) throw new Error("FAILED");
    return (data ?? []) as PartnerOrderRow[];
  });

export const approvePartnerOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string }) => v)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await (context.supabase as unknown as Rpc).rpc("approve_partner_order", { _order_id: data.id });
    if (error) throw new Error(error.message.includes("ALREADY") ? "ALREADY_APPROVED" : "FAILED");
    return { ok: true };
  });
