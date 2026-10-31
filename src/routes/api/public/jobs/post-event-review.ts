import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/** Daily job: one thank-you + review request to each couple whose event date was yesterday. */
export const Route = createFileRoute("/api/public/jobs/post-event-review")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sendTemplate } = await import("@/lib/email/send.server");
        const db = supabaseAdmin as any;
        const y = new Date(Date.now() - 24 * 3600_000).toISOString().slice(0, 10);
        const { data: events, error } = await db.from("wedding_invitations").select("user_id, names").eq("event_date", y);
        if (error) return Response.json({ error: error.message }, { status: 500 });
        let sent = 0;
        for (const ev of events ?? []) {
          const { data: p } = await db.from("profiles").select("email").eq("id", ev.user_id).maybeSingle();
          if (!p?.email) continue;
          const link = "https://kalesma.online/reviews";
          const html = `<p>Γεια σας${ev.names ? ` ${esc(ev.names)}` : ""},</p>
<p>Ελπίζουμε η εκδήλωσή σας χθες να ήταν υπέροχη! Σας ευχαριστούμε που επιλέξατε το Kalesma.</p>
<p>Θα μας βοηθούσε πολύ μια σύντομη αξιολόγηση της εμπειρίας σας:</p>
<p><a href="${link}" style="display:inline-block;background:#c9a45c;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Γράψτε αξιολόγηση</a></p>
<p>Η ομάδα Kalesma</p>`;
          const text = `Ελπίζουμε η εκδήλωσή σας χθες να ήταν υπέροχη! Γράψτε μια σύντομη αξιολόγηση: ${link}\n\nΗ ομάδα Kalesma`;
          const r = await sendTemplate(p.email, "Πώς ήταν η εκδήλωσή σας; — Kalesma", { html, text });
          if (r.sent) sent++;
        }
        return Response.json({ checked: events?.length ?? 0, sent });
      },
    },
  },
});

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
