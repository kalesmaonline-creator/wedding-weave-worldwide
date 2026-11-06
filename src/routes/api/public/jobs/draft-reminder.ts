import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/**
 * Daily job: one friendly reminder to each signed-up couple whose invitation draft was last
 * touched 3–4 days ago and who has no paid package yet. The 24h window plus the
 * reminder_sent_at marker mean each couple gets it exactly once. Never edits their invitation.
 */
export const Route = createFileRoute("/api/public/jobs/draft-reminder")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sendTemplate } = await import("@/lib/email/send.server");
        const now = Date.now();
        const from = new Date(now - 96 * 3600_000).toISOString();
        const to = new Date(now - 72 * 3600_000).toISOString();

        const { data, error } = await supabaseAdmin
          .from("wedding_invitations")
          .select("user_id, names, updated_at")
          .gte("updated_at", from)
          .lt("updated_at", to)
          .is("reminder_sent_at", null)
          .not("names", "is", null);
        if (error) return Response.json({ error: error.message }, { status: 500 });

        let sent = 0;
        let skippedPaid = 0;
        for (const inv of data ?? []) {
          // Skip couples who already paid for a package — they do not need a nudge.
          const { data: paid } = await supabaseAdmin
            .from("event_purchases")
            .select("id")
            .eq("user_id", inv.user_id)
            .eq("status", "paid")
            .limit(1);
          if (paid?.length) {
            skippedPaid++;
            await supabaseAdmin.from("wedding_invitations").update({ reminder_sent_at: new Date().toISOString() }).eq("user_id", inv.user_id);
            continue;
          }

          const { data: userData, error: userErr } = await supabaseAdmin.auth.admin.getUserById(inv.user_id);
          const email = userData?.user?.email;
          if (userErr || !email) continue;

          const names = String(inv.names ?? "").slice(0, 120);
          const html = `<p>Γεια σας${names ? ` <strong>${escapeHtml(names)}</strong>` : ""},</p>
<p>Το προσκλητήριό σας στο Kalesma σας περιμένει εκεί που το αφήσατε — μερικά λεπτά αρκούν για να το ολοκληρώσετε και να το στείλετε στους αγαπημένους σας.</p>
<p><a href="https://kalesma.online/space" style="display:inline-block;background:#c9a45c;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Συνέχεια του προσκλητηρίου μου</a></p>
<p>Αν χρειάζεστε βοήθεια, απαντήστε σε αυτό το email — είμαστε εδώ για εσάς.</p>
<p>Με αγάπη,<br>Η ομάδα Kalesma</p>`;
          const text = `Γεια σας${names ? ` ${names}` : ""},\n\nΤο προσκλητήριό σας στο Kalesma σας περιμένει εκεί που το αφήσατε.\nΣυνεχίστε εδώ: https://kalesma.online/space\n\nΜε αγάπη,\nΗ ομάδα Kalesma`;
          try {
            const r = await sendTemplate(email, "Το προσκλητήριό σας σας περιμένει 💌", { html, text });
            if (r.sent) {
              sent++;
              await supabaseAdmin.from("wedding_invitations").update({ reminder_sent_at: new Date().toISOString() }).eq("user_id", inv.user_id);
            }
          } catch (e) {
            console.error("draft-reminder", inv.user_id, e);
          }
        }
        return Response.json({ checked: (data ?? []).length, sent, skippedPaid });
      },
    },
  },
});

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
