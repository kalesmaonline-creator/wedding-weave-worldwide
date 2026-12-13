import { createFileRoute } from "@tanstack/react-router";

/**
 * Serves professional logos/photos from the private `vendor-media` bucket.
 * Only files of approved profiles whose media an admin approved are served,
 * and only paths actually listed on that profile.
 */
const ID_RE = /^[0-9a-fA-F-]{36}$/;
const MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif" };

export const Route = createFileRoute("/api/public/vendor-media")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const id = url.searchParams.get("id") ?? "";
        const path = url.searchParams.get("path") ?? "";
        if (!ID_RE.test(id) || path.length > 200) return new Response("Not found", { status: 404 });
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: p } = await supabaseAdmin
            .from("vendor_profiles")
            .select("approved, published_at, media_approved, logo_path, photo_paths")
            .eq("id", id)
            .maybeSingle();
          const allowed = p && (p.approved || p.published_at) && p.media_approved && (p.logo_path === path || (p.photo_paths ?? []).includes(path));
          if (!allowed) return new Response("Not found", { status: 404 });
          const { data, error } = await supabaseAdmin.storage.from("vendor-media").download(path);
          if (error || !data) return new Response("Not found", { status: 404 });
          const ext = path.split(".").pop()!.toLowerCase();
          return new Response(await data.arrayBuffer(), {
            headers: { "content-type": MIME[ext] ?? "application/octet-stream", "cache-control": "private, no-store" },
          });
        } catch (e) {
          console.error("Vendor media error:", e);
          return new Response("Server error", { status: 500 });
        }
      },
    },
  },
});
