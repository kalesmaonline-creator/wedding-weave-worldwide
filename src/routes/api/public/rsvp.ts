import { PUBLIC_INVITATION_FIELDS, publicInvitation } from "@/lib/public-invitation";
import { createFileRoute } from "@tanstack/react-router";

/**
 * Public RSVP endpoint for guests with a private per-guest link.
 * No login: the 32-char random token IS the credential. GET reads the
 * guest's own row; POST records the reply. Bank details (registry) are
 * returned only after the guest confirms attendance, never on GET.
 * Hotels/shuttle info of the couple travels with both responses so
 * guests can plan before they answer.
 */

const TOKEN_RE = /^[a-f0-9]{32}$/;

async function loadLogistics(db: any, userId: string) {
  const { data } = await db
    .from("wedding_logistics")
    .select("hotels,shuttle,discount_code")
    .eq("user_id", userId)
    .maybeSingle();
  return data ?? null;
}

export const Route = createFileRoute("/api/public/rsvp")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const token = new URL(request.url).searchParams.get("token") ?? "";
        if (!TOKEN_RE.test(token)) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const db = supabaseAdmin as any;
        const { data, error } = await db
          .from("wedding_guests")
          .select("name, party_size, attending, meal, diet, companions, user_id")
          .eq("token", token)
          .maybeSingle();
        if (error) return new Response("Service unavailable", { status: 503 });
        if (!data) return new Response("Not found", { status: 404 });
        const logistics = await loadLogistics(db, data.user_id);
        const { user_id: _omit, ...guest } = data;
        const { data: saved } = await db.from("wedding_invitations").select(PUBLIC_INVITATION_FIELDS).eq("user_id", data.user_id).maybeSingle();
        // The guest token still authorizes RSVP when no invitation exists or its optional read fails.
        // White-label: only the brand name of a B2B partner owner is exposed, never the account itself.
        // The brand belongs to the partner who activated this couple's Premium with a credit; otherwise to the owner if they are a partner themselves.
        const { data: used } = await db.from("partner_credit_uses").select("partner_user_id").eq("client_user_id", data.user_id).order("used_at", { ascending: false }).limit(1).maybeSingle();
        const brandOwnerId: string = used?.partner_user_id ?? data.user_id;
        const { data: acct } = await db.from("partner_accounts").select("is_partner,partner_brand_name").eq("user_id", brandOwnerId).maybeSingle();
        const partner_brand = acct?.is_partner ? { name: typeof acct.partner_brand_name === "string" && acct.partner_brand_name.trim() ? acct.partner_brand_name.trim().slice(0, 80) : null } : null;
        return Response.json({ guest, logistics, invitation: publicInvitation(saved), partner_brand }, { headers: { "Cache-Control": "private, no-store" } });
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
        const companions = String(body?.companions ?? "").trim().slice(0, 600) || null;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const db = supabaseAdmin as any;
        const { data: row, error } = await db
          .from("wedding_guests")
          .update({ name, party_size: partySize, attending, meal, diet, companions, responded_at: new Date().toISOString() })
          .eq("token", token)
          .select("name, party_size, attending, companions, user_id")
          .maybeSingle();
        if (error) return new Response("Service unavailable", { status: 503 });
        if (!row) return new Response("Not found", { status: 404 });

        // Fixed notification only: guest text stays behind the couple's sign-in.
        try {
          const { notifyUser } = await import("@/lib/email/send.server");
          const { tplRsvpAnswer } = await import("@/lib/email/templates");
          const rendered = tplRsvpAnswer();
          await notifyUser(row.user_id, "Νέα απάντηση RSVP — Kalesma", rendered.text, rendered);
        } catch { /* email is best-effort */ }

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
        const logistics = await loadLogistics(db, row.user_id);
        return Response.json({ ok: true, registry, logistics });
      },
    },
  },
});
