import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { canDownload } from "@/lib/printables";

const QUERY = z.object({
  orderId: z.string().uuid(),
  file: z.enum(["planner", "guestbook"]),
});

const FILENAME: Record<"planner" | "guestbook", string> = {
  planner: "Greece-Destination-Wedding-Planner-Kalesma.pdf",
  guestbook: "Our-Wedding-in-Greece-Guest-Book-Kalesma.pdf",
};

/**
 * Streams a purchased PDF directly after checking the caller's session and current paid status.
 * Never issues a reusable signed storage URL, so refunded orders lose access immediately.
 */
export const Route = createFileRoute("/api/printables/download")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = request.headers.get("authorization") ?? "";
        const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
        if (!token) return new Response("Unauthorized", { status: 401 });

        const url = new URL(request.url);
        const parsed = QUERY.safeParse({
          orderId: url.searchParams.get("orderId") ?? "",
          file: url.searchParams.get("file") ?? "",
        });
        if (!parsed.success) return new Response("Bad request", { status: 400 });

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: userRes, error: userErr } = await supabaseAdmin.auth.getUser(token);
          const userId = userRes?.user?.id;
          if (userErr || !userId) return new Response("Unauthorized", { status: 401 });

          const { data: order } = await supabaseAdmin
            .from("printable_orders")
            .select("user_id,status,product")
            .eq("id", parsed.data.orderId)
            .maybeSingle();
          if (!order || order.user_id !== userId || !canDownload(order, parsed.data.file)) {
            return new Response("Forbidden", { status: 403 });
          }

          const { data: f } = await supabaseAdmin
            .from("printable_files")
            .select("storage_path")
            .eq("product", parsed.data.file)
            .maybeSingle();
          if (!f) return new Response("Not found", { status: 404 });

          const { data: blob, error } = await supabaseAdmin.storage.from("printables").download(f.storage_path);
          if (error || !blob) return new Response("Not found", { status: 404 });

          const bytes = await blob.arrayBuffer();
          return new Response(bytes, {
            headers: {
              "content-type": "application/pdf",
              "content-disposition": `attachment; filename="${FILENAME[parsed.data.file]}"`,
              "cache-control": "private, no-store",
            },
          });
        } catch {
          return new Response("Server error", { status: 500 });
        }
      },
    },
  },
});