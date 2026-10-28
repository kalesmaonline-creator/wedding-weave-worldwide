import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { asAdminDb, type PurchaseRow } from "@/lib/admin-db";
import { planFromPurchases, type Plan } from "@/lib/entitlements";
import { notifyAdmins } from "@/lib/email/send.server";
import { tplNewCustomerSignup } from "@/lib/email/templates";

export type MyPlanInfo = {
  plan: Plan;
  isAdmin: boolean;
  /** Pending IRIS/bank payment awaiting admin confirmation, if any. */
  pending: { plan: Plan; amount: number; createdAt: string } | null;
  purchases: PurchaseRow[];
};

/** Server-side source of truth for what the signed-in account has unlocked. */
export async function resolveAccess(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<{ plan: Plan; isAdmin: boolean }> {
  const db = asAdminDb(supabase);
  const [{ data: isAdmin }, { data: rows, error }] = await Promise.all([
    db.rpc("is_admin"),
    db.from("event_purchases").select("plan, status").eq("user_id", userId),
  ]);
  if (error) throw new Error(error.message);
  if (!signupChecked.has(userId)) {
    signupChecked.add(userId);
    await maybeNotifyNewSignup(supabase, userId);
  }
  return { plan: planFromPurchases(rows ?? []), isAdmin: Boolean(isAdmin) };
}

/** User ids whose signup notification was already checked in this isolate. */
const signupChecked = new Set<string>();

/** One-time admin email on a customer's first authenticated call. Never throws. */
async function maybeNotifyNewSignup(supabase: SupabaseClient<Database>, userId: string): Promise<void> {
  try {
    const db = asAdminDb(supabase) as any;
    const { data: profile } = await db
      .from("profiles")
      .select("full_name, email, signup_notified_at")
      .eq("id", userId)
      .maybeSingle();
    if (!profile || profile.signup_notified_at) return;
    const { error } = await db.from("profiles").update({ signup_notified_at: new Date().toISOString() }).eq("id", userId);
    if (error) return;
    const name = profile.full_name || profile.email || "Νέος πελάτης";
    const rendered = tplNewCustomerSignup({ name, email: profile.email || "—" });
    await notifyAdmins(`Νέα εγγραφή πελάτη — ${name}`, rendered.text, rendered);
  } catch (err) {
    console.error("[email] signup notify error:", err);
  }
}

/** Plan + pending payment state for the account page and UI gating. */
export const getMyPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MyPlanInfo> => {
    const { plan, isAdmin } = await resolveAccess(context.supabase, context.userId);
    const { data, error } = await asAdminDb(context.supabase)
      .from("event_purchases")
      .select("*")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const rows = data ?? [];
    const now = Date.now();
    const pendingRow = rows.find(
      (r) => r.status === "pending" && (!r.reserved_until || new Date(r.reserved_until).getTime() > now),
    );
    return {
      plan,
      isAdmin,
      pending: pendingRow
        ? { plan: pendingRow.plan as Plan, amount: Number(pendingRow.amount), createdAt: pendingRow.created_at }
        : null,
      purchases: rows,
    };
  });

/** Update the account holder's display name. */
export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { fullName: string }) => ({ fullName: v.fullName.trim().slice(0, 120) }))
  .handler(async ({ data, context }) => {
    if (data.fullName.length < 1) throw new Error("Please enter your name.");
    const { error } = await context.supabase.from("profiles").update({ full_name: data.fullName }).eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** GDPR: erase the account and every piece of personal data belonging to it. */
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const uid = context.userId;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as SupabaseClient;
    const tables = [
      "wedding_guests",
      "wedding_registry",
      "wedding_logistics",
      "wedding_songs",
      "wedding_timeline",
      "favorite_vendors",
      "quote_requests",
      "event_purchases",
      "vendor_applications",
      "vendor_profiles",
    ];
    for (const table of tables) {
      const { error } = await db.from(table).delete().eq("user_id", uid);
      if (error) throw new Error(error.message);
    }
    // profiles and user_roles cascade with the auth user.
    const { error } = await supabaseAdmin.auth.admin.deleteUser(uid);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
