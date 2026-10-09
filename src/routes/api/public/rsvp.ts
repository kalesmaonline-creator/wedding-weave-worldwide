import { createFileRoute } from "@tanstack/react-router";

/**
 * Public RSVP endpoint for guests with a private per-guest link.
 * No login: the 32-char random token IS the credential. GET reads the
 * guest's own row; POST records the reply. Bank details (registry) are
 * returned only after the guest confirms attendance, never on GET.
 */

const TOKEN_RE = /^[a-f0-9]{32}$/;

export const Route = createFileRoute("/api/public/rsvp")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const token = new URL(request.url).searchParams.get("token") ?? "";
        if (!TOKEN_RE.test(token)) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await (supabaseAdmin as any)
          .from("wedding_guests")
          .select("name, party_size, attending, meal, diet")
          .eq("token", token)
          .maybeSingle();
        if (error || !data) return new Response("Not found", { status: 404 });
        return Response.json({ guest: data });
      },
      POST: async ({ request }) => {
        let body: any;
        try { body = await request.json(); } catch { return new Response("Bad request", { status: 400 }); }
        const token = String(body?.token ?? "");
        if (!TOKEN_RE.test(token)) return new Response("Not found", { status: 404 });
        const name = String(body?.name ?? "").trim();
        if (!name || name.length > 100) return Response.json({ error: "name" }, { status: 400 });
        const attending = body?.attending === true ? true : body?.attending === false ? false : null;
        if (attending === null) return Response.json({ error: "attending" }, { status: 400 });
        const partySize = Math.min(10, Math.max(1, Number(body?.partySize) || 1));
        const meal = String(body?.meal ?? "").trim().slice(0, 200) || null;
        const diet = String(body?.diet ?? "").trim().slice(0, 200) || null;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const db = supabaseAdmin as any;
        const { data: row, error } = await db
          .from("wedding_guests")
          .update({ name, party_size: partySize, attending, meal, diet, responded_at: new Date().toISOString() })
          .eq("token", token)
          .select("name, party_size, attending, user_id")
          .maybeSingle();
        if (error || !row) return new Response("Not found", { status: 404 });

        // Registry (IBAN/IRIS) is shown only after a "yes" reply.
        let registry: { iban: string | null; iris: string | null; note: string | null } | null = null;
        if (attending) {
          const { data: reg } = await db
            .from("wedding_registry")
            .select("iban,iris,note")
            .eq("user_id", row.user_id)
            .maybeSingle();
          registry = reg ?? null;
        }
        return Response.json({ ok: true, registry });
      },
    },
  },
});
