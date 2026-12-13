import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const MAX_VENDOR_PHOTOS = 12;
const pathOk = (userId: string, p: string) =>
  new RegExp(`^${userId}/[0-9a-fA-F-]{36}\\.(jpg|jpeg|png|webp|gif|avif)$`, "i").test(p);

/** Vendor saves logo/photo paths; a database guard resets media approval on every change. */
export const saveVendorMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { logoPath: string | null; photoPaths: string[] }) => v)
  .handler(async ({ data, context }) => {
    const logo = data.logoPath || null;
    const photos = (data.photoPaths ?? []).slice(0, MAX_VENDOR_PHOTOS);
    if ((logo && !pathOk(context.userId, logo)) || photos.some((p) => !pathOk(context.userId, p))) throw new Error("Invalid file");
    const { error } = await context.supabase
      .from("vendor_profiles")
      .update({ logo_path: logo, photo_paths: photos, updated_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .or("approved.eq.true,published_at.not.is.null");
    if (error) throw new Error(error.message);
    return { ok: true };
  });

async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !data) throw new Error("Admin access is required for this area.");
}

export type PendingMedia = { id: string; business_name: string; logo: string | null; photos: string[] };

export const listPendingVendorMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("vendor_profiles")
      .select("id, business_name, logo_path, photo_paths, media_approved")
      .or("approved.eq.true,published_at.not.is.null")
      .order("updated_at", { ascending: false })
      .limit(20);
    if (error) throw new Error(error.message);
    const rows = (data ?? []).filter((r) => r.logo_path || (r.photo_paths ?? []).length);
    // Deliver review bytes through the authenticated action, never a reusable storage bearer URL.
    const sign = async (p: string) => {
      const { data: image, error: downloadError } = await supabaseAdmin.storage.from("vendor-media").download(p);
      if (downloadError || !image || !/^image\/(jpeg|png|webp|gif|avif)$/.test(image.type)) return "";
      const bytes = new Uint8Array(await image.arrayBuffer());
      let binary = "";
      for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      return `data:${image.type};base64,${btoa(binary)}`;
    };
    const out: PendingMedia[] = [];
    for (const r of rows) {
      out.push({
        id: r.id, business_name: r.business_name,
        logo: r.logo_path ? await sign(r.logo_path) : null,
        photos: await Promise.all((r.photo_paths ?? []).map(sign)),
      });
    }
    return out;
  });

export const reviewVendorMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; approve: boolean }) => {
    if (!/^[0-9a-fA-F-]{36}$/.test(v.id)) throw new Error("Invalid id");
    return v;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const patch = data.approve ? { media_approved: true } : { media_approved: false, logo_path: null, photo_paths: [] as string[] };
    const { error } = await supabaseAdmin.from("vendor_profiles").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
