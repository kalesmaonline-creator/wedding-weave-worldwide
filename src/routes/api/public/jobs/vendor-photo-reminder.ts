import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/**
 * Daily job: one gentle reminder to each vendor whose profile is 48–72 hours old and still has
 * no logo and no photos. The 24h window means each vendor gets it exactly once. Never edits profiles.
 */
export const Route = createFileRoute("/api/public/jobs/vendor-photo-reminder")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sendTemplate } = await import("@/lib/email/send.server");
        const now = Date.now();
        const from = new Date(now - 72 * 3600_000).toISOString();
        const to = new Date(now - 48 * 3600_000).toISOString();
        const { data, error } = await supabaseAdmin
          .from("vendor_profiles")
          .select("id, business_name, email, logo_path, photo_paths")
          .or("approved.eq.true,published_at.not.is.null")
          .gte("created_at", from)
          .lt("created_at", to)
          .not("email", "is", null);
        if (error) return Response.json({ error: error.message }, { status: 500 });

        const targets = (data ?? []).filter((v) => !v.logo_path && !(v.photo_paths?.length));
        let sent = 0;
        for (const v of targets) {
          const html = `<p>Γεια σας,</p>
<p>Το προφίλ σας <strong>${escapeHtml(v.business_name)}</strong> στο Kalesma δεν έχει ακόμα λογότυπο ή φωτογραφίες.</p>
<p>Τα προφίλ με φωτογραφίες τα επιλέγουν πολύ συχνότερα τα ζευγάρια. Χρειάζονται μόνο 2 λεπτά:</p>
<p><a href="https://kalesma.online/auth?next=/vendor" style="display:inline-block;background:#c9a45c;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Ανεβάστε φωτογραφίες</a></p>
<p>Η ομάδα Kalesma</p>`;
          const text = `Γεια σας,\n\nΤο προφίλ σας ${v.business_name} στο Kalesma δεν έχει ακόμα λογότυπο ή φωτογραφίες.\nΑνεβάστε τες εδώ: https://kalesma.online/auth?next=/vendor\n\nΗ ομάδα Kalesma`;
          try {
            const r = await sendTemplate(v.email!, `Ολοκληρώστε το προφίλ σας στο Kalesma — ${v.business_name}`, { html, text });
            if (r.sent) sent++;
          } catch (e) {
            console.error("vendor-photo-reminder", v.id, e);
          }
        }
        return Response.json({ checked: targets.length, sent });
      },
    },
  },
});

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
