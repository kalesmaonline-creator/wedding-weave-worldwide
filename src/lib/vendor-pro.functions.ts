import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { VENDOR_PRO_MONTH, VENDOR_PRO_YEAR } from "@/lib/vendor-pricing";

export type ProPeriod = "month" | "year";
export type ProOrder = { id: string; vendor_id: string; period: ProPeriod; amount: number; status: "pending" | "paid" | "rejected"; created_at: string; business_name?: string };

// vendor_pro_orders / vendor_profiles.pro_until come from migration 0030; typed locally until types are regenerated.
const orders = (s: SupabaseClient) => (s as unknown as { from: (t: "vendor_pro_orders") => any }).from("vendor_pro_orders");
const profiles = (s: SupabaseClient) => (s as unknown as { from: (t: "vendor_profiles") => any }).from("vendor_profiles");
const priceFor = (p: ProPeriod) => (p === "year" ? VENDOR_PRO_YEAR : VENDOR_PRO_MONTH);

async function adminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as SupabaseClient;
}
async function requireAdmin(s: SupabaseClient, userId: string) {
  const { data } = await (s as unknown as { rpc: (f: string, a: object) => Promise<{ data: boolean }> }).rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Admin access is required for this area.");
}

/** The professional's own PRO state and any pending order. */
export const getMyPro = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: vp } = await profiles(context.supabase).select("id,business_name,approved,published_at,pro_until").eq("user_id", context.userId).maybeSingle();
    const profile = vp as { id: string; business_name: string; approved: boolean; published_at: string | null; pro_until: string | null } | null;
    if (!profile) return { eligible: false as const };
    const { data: pending } = await orders(context.supabase).select("id,period,amount,status,created_at,vendor_id").eq("vendor_id", profile.id).eq("status", "pending").order("created_at", { ascending: false }).limit(1);
    const active = !!profile.pro_until && new Date(profile.pro_until).getTime() > Date.now();
    return { eligible: profile.approved || !!profile.published_at, businessName: profile.business_name, proUntil: profile.pro_until, active, pending: ((pending ?? [])[0] as ProOrder | undefined) ?? null };
  });

/** Creates a pending PRO order. The price is fixed here, never taken from the browser. */
export const requestVendorPro = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { period: ProPeriod }) => {
    if (v.period !== "month" && v.period !== "year") throw new Error("Invalid period");
    return v;
  })
  .handler(async ({ data, context }) => {
    const admin = await adminClient();
    const { data: vp } = await profiles(admin).select("id,business_name,approved,published_at").eq("user_id", context.userId).maybeSingle();
    const profile = vp as { id: string; business_name: string; approved: boolean; published_at: string | null } | null;
    if (!profile || !(profile.approved || profile.published_at)) throw new Error("Profile not approved");
    const { data: existing } = await orders(admin).select("id").eq("vendor_id", profile.id).eq("status", "pending");
    const amount = priceFor(data.period);
    let orderId = ((existing ?? [])[0] as { id: string } | undefined)?.id;
    if (orderId) {
      await orders(admin).update({ period: data.period, amount }).eq("id", orderId);
    } else {
      const { data: ins, error } = await orders(admin).insert({ user_id: context.userId, vendor_id: profile.id, period: data.period, amount }).select("id").single();
      if (error) throw new Error(error.message);
      orderId = (ins as { id: string }).id;
      const { notifyAdmins } = await import("@/lib/email/send.server");
      await notifyAdmins(`Νέο αίτημα Kalesma PRO — ${profile.business_name}`, `${profile.business_name} ζήτησε Kalesma PRO (${data.period === "year" ? "ετήσιο" : "μηνιαίο"}, ${amount}€). Ελέγξτε την πληρωμή (IRIS/IBAN/PayPal) και ενεργοποιήστε από το /admin.`);
    }
    return { orderId, amount, reference: `KALESMA PRO ${profile.business_name}` };
  });

export const listVendorProOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.supabase, context.userId);
    const admin = await adminClient();
    const { data } = await orders(admin).select("id,vendor_id,period,amount,status,created_at").order("created_at", { ascending: false }).limit(50);
    const rows = (data ?? []) as ProOrder[];
    const ids = [...new Set(rows.map((r) => r.vendor_id))];
    const { data: names } = ids.length ? await profiles(admin).select("id,business_name").in("id", ids) : { data: [] };
    const by = new Map(((names ?? []) as { id: string; business_name: string }[]).map((n) => [n.id, n.business_name]));
    return rows.map((r) => ({ ...r, business_name: by.get(r.vendor_id) ?? "—" }));
  });

/** Only an admin marks a PRO order paid; this extends pro_until from today or from the current end date. */
export const decideVendorPro = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; confirm: boolean }) => {
    if (!/^[0-9a-f-]{36}$/.test(v.id)) throw new Error("Invalid id");
    return v;
  })
  .handler(async ({ data, context }) => {
    await requireAdmin(context.supabase, context.userId);
    const admin = await adminClient();
    const { data: row } = await orders(admin).select("*").eq("id", data.id).maybeSingle();
    const order = row as (ProOrder & { user_id: string }) | null;
    if (!order || order.status !== "pending") throw new Error("Order is not pending");
    if (data.confirm && order.user_id === context.userId) throw new Error("Cannot confirm your own PRO order");
    if (!data.confirm) {
      await orders(admin).update({ status: "rejected" }).eq("id", order.id).eq("status", "pending");
      return { ok: true };
    }
    const { data: vp } = await profiles(admin).select("pro_until").eq("id", order.vendor_id).maybeSingle();
    const current = (vp as { pro_until: string | null } | null)?.pro_until;
    const start = current && new Date(current).getTime() > Date.now() ? new Date(current) : new Date();
    const until = new Date(start);
    if (order.period === "year") until.setFullYear(until.getFullYear() + 1); else until.setMonth(until.getMonth() + 1);
    const { error: upd } = await orders(admin).update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", order.id).eq("status", "pending");
    if (upd) throw new Error(upd.message);
    const { error } = await profiles(admin).update({ pro_until: until.toISOString() }).eq("id", order.vendor_id);
    if (error) throw new Error(error.message);
    const { notifyUser } = await import("@/lib/email/send.server");
    await notifyUser(order.user_id, "Το Kalesma PRO ενεργοποιήθηκε", `Το Kalesma PRO είναι ενεργό έως ${until.toLocaleDateString("el-GR")}. Το προφίλ σας εμφανίζεται πρώτο στον κατάλογο με το σήμα επαληθευμένου.`);
    return { ok: true, until: until.toISOString() };
  });
