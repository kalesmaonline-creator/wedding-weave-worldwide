import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminDatabase } from "@/lib/admin-db";
import { hasLivePhotoStream, planFromPurchases } from "@/lib/entitlements";
import type { AddonProduct } from "@/lib/addons";

type Db = SupabaseClient<AdminDatabase>;
export type LockedOrder = { id: string; amount: number; is_early_bird: boolean };

async function paidRows(db: Db, userId: string) {
  const { data, error } = await db.from("event_purchases").select("plan, status").eq("user_id", userId);
  if (error) throw new Error(error.message);
  return data ?? [];
}

const live = (reservedUntil: string | null) => !reservedUntil || new Date(reservedUntil) > new Date();

/**
 * Standalone add-on or bundle: reuses an unexpired pending order for the same product, otherwise
 * locks a new one on the server (create_addon_order). Refuses what the account already has.
 */
export async function getOrCreateAddonOrder(db: Db, userId: string, product: AddonProduct): Promise<LockedOrder> {
  const rows = await paidRows(db, userId);
  if (hasLivePhotoStream(rows) || (product === "basic_lps" && planFromPurchases(rows) !== "free")) {
    throw new Error("already_included");
  }
  const { data: existing } = await db
    .from("event_purchases")
    .select("id, amount, is_early_bird, reserved_until")
    .eq("user_id", userId)
    .eq("plan", product)
    .eq("status", "pending")
    .is("parent_purchase_id", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existing && live(existing.reserved_until)) {
    return { id: existing.id, amount: Number(existing.amount), is_early_bird: !!existing.is_early_bird };
  }
  const { data: created, error } = await db.rpc("create_addon_order", { _user_id: userId, _product: product });
  if (error) throw new Error(error.message.includes("bundle_unavailable") ? "bundle_unavailable" : error.message);
  return { id: created.id, amount: Number(created.amount), is_early_bird: !!created.is_early_bird };
}

/**
 * Order bump on a pending Basic order: adds the Live Photo Stream row at the server-side bump price
 * (never discounted), or withdraws it when the box is unchecked. Skipped when the account already has it.
 */
export async function syncBump(db: Db, userId: string, parentId: string, want: boolean): Promise<{ id: string; amount: number } | null> {
  const { data: existing } = await db
    .from("event_purchases")
    .select("id, amount")
    .eq("user_id", userId)
    .eq("parent_purchase_id", parentId)
    .eq("status", "pending")
    .limit(1)
    .maybeSingle();
  const keep = want && !hasLivePhotoStream(await paidRows(db, userId));
  if (!keep) {
    if (existing) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("event_purchases").update({ status: "expired" }).eq("id", existing.id).eq("status", "pending");
    }
    return null;
  }
  if (existing) return { id: existing.id, amount: Number(existing.amount) };
  const { data: created, error } = await db.rpc("create_addon_order", {
    _user_id: userId, _product: "live_photo_stream_bump", _parent: parentId,
  });
  if (error) throw new Error(error.message);
  return { id: created.id, amount: Number(created.amount) };
}

/** Creates the private album slug once the account holds a paid Live Photo Stream (Premium, add-on or bundle). */
export async function ensurePhotoStream(userId: string, opts: { force?: boolean } = {}): Promise<void> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: rows } = await supabaseAdmin.from("event_purchases").select("plan, status").eq("user_id", userId);
  if (!opts.force && !hasLivePhotoStream(rows ?? [])) return;
  const hex = Array.from(crypto.getRandomValues(new Uint8Array(16))).map((b) => b.toString(16).padStart(2, "0")).join("");
  // user_id is the primary key, so a second call changes nothing.
  const { error } = await supabaseAdmin.from("photo_streams").upsert({ user_id: userId, slug: `lps-${hex}` }, { onConflict: "user_id", ignoreDuplicates: true });
  if (error) throw new Error(error.message);
}
