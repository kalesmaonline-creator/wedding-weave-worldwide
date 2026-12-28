import { createFileRoute } from "@tanstack/react-router";

/**
 * Serves guestbook photos from the private `guestbook-photos` bucket.
 * Public route (guests have no accounts), so the handler itself validates:
 * the path must match `<event>/<uuid>.<ext>` and sit inside the requested
 * event folder. Files are fetched with the server-side client, which
 * bypasses storage RLS — no anon storage-read policy is needed.
 */

const EVENT_RE = /^[A-Za-z0-9_-]{1,80}$/;
const PATH_RE = (event: string) =>
  new RegExp(`^${event}/[0-9a-fA-F-]{36}\\.[A-Za-z0-9]{1,5}$`);

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  heic: "image/heic",
};

export const Route = createFileRoute("/api/public/guestbook-photo")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const event = url.searchParams.get("event") ?? "";
        const path = url.searchParams.get("path") ?? "";

        if (!EVENT_RE.test(event) || !PATH_RE(event).test(path)) {
          return new Response("Not found", { status: 404 });
        }

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          if (event.startsWith("lps-")) {
            const { data: active, error: activeError } = await supabaseAdmin.rpc("photo_stream_is_active", { _slug: event });
            if (activeError || active !== true) return new Response("Not found", { status: 404 });
          }
          // Serve only files referenced by an actual guestbook entry for this event.
          const { data: listed } = await supabaseAdmin
            .from("guestbook_entries")
            .select("id")
            .eq("event_slug", event)
            .eq("photo_path", path)
            .limit(1)
            .maybeSingle();
          if (!listed) return new Response("Not found", { status: 404 });
          const { data, error } = await supabaseAdmin.storage
            .from("guestbook-photos")
            .download(path);
          if (error || !data) {
            console.error("Guestbook photo download failed:", error?.message);
            return new Response("Not found", { status: 404 });
          }
          const bytes = await data.arrayBuffer();
          const ext = path.split(".").pop()!.toLowerCase();
          return new Response(bytes, {
            headers: {
              "content-type": MIME_BY_EXT[ext] ?? "application/octet-stream",
              "cache-control": "private, no-store",
            },
          });
        } catch (e) {
          console.error("Guestbook photo error:", e);
          return new Response("Server error", { status: 500 });
        }
      },
    },
  },
});
