import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { photoBelongsToEvent } from "@/lib/security-input";
import { hasLivePhotoStream } from "@/lib/entitlements";

const SLUG_RE = /^lps-[0-9a-f]{32}$/;

/** The signed-in account's private album slug, created on first use once it holds a paid Live Photo Stream (or Premium). */
export const getMyPhotoStream = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ slug: string | null }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin.from("event_purchases").select("plan, status").eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    // Admins can use the album without a purchase so the feature can be tested end to end.
    const { data: admin } = await (context.supabase as unknown as { rpc: (f: string) => Promise<{ data: unknown }> }).rpc("is_admin");
    const isAdmin = admin === true;
    if (!isAdmin && !hasLivePhotoStream(rows ?? [])) return { slug: null };
    const { ensurePhotoStream } = await import("@/lib/addon-orders.server");
    await ensurePhotoStream(context.userId, { force: isAdmin });
    const { data } = await supabaseAdmin.from("photo_streams").select("slug").eq("user_id", context.userId).maybeSingle();
    return { slug: data?.slug ?? null };
  });

/** Guests can only open an album that really exists. Public on purpose: guests have no accounts. */
export const albumExists = createServerFn({ method: "POST" })
  .inputValidator((v: { slug: string }) => ({ slug: typeof v.slug === "string" ? v.slug : "" }))
  .handler(async ({ data }): Promise<{ exists: boolean }> => {
    if (!SLUG_RE.test(data.slug)) return { exists: false };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: active, error } = await supabaseAdmin.rpc("photo_stream_is_active", { _slug: data.slug });
    return { exists: !error && active === true };
  });

/** The owner removes an unwanted photo or wish from their own album only. */
export const deleteAlbumEntry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string }) => {
    if (typeof v.id !== "string" || !/^[0-9a-fA-F-]{36}$/.test(v.id)) throw new Error("Invalid id");
    return { id: v.id };
  })
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: mine } = await supabaseAdmin.from("photo_streams").select("slug").eq("user_id", context.userId).maybeSingle();
    if (!mine) throw new Error("no_album");
    const { data: entry } = await supabaseAdmin
      .from("guestbook_entries").select("id, photo_path").eq("id", data.id).eq("event_slug", mine.slug).maybeSingle();
    if (!entry) throw new Error("not_found");
    const photo = (entry as { photo_path: string | null }).photo_path;
    if (photo && photoBelongsToEvent(mine.slug, photo)) {
      const { error: removeError } = await supabaseAdmin.storage.from("guestbook-photos").remove([photo]);
      if (removeError) throw new Error("photo_delete_failed");
    }
    const { error } = await supabaseAdmin.from("guestbook_entries").delete().eq("id", data.id).eq("event_slug", mine.slug);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
