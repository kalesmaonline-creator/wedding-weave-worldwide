import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/**
 * Daily job: one reminder to each approved application that is still not linked to an account
 * 24–48 hours after approval. The 24h window means each applicant gets it exactly once.
 */
export const Route = createFileRoute("/api/public/jobs/vendor-activation-reminder")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sendTemplate } = await import("@/lib/email/send.server");
        // Publish any application still waiting for its owner to sign in (owner's rule: list immediately).
        const { publishWaitingApplications } = await import("@/lib/vendor-onboarding.server");
        const published = await publishWaitingApplications();
        const now = Date.now();
        const from = new Date(now - 48 * 3600_000).toISOString();
        const to = new Date(now - 24 * 3600_000).toISOString();
        const { data, error } = await (supabaseAdmin as any)
          .from("vendor_applications")
          .select("id, business_name, email")
          .eq("status", "approved")
          .is("user_id", null)
          .not("email", "is", null)
          .gte("reviewed_at", from)
          .lt("reviewed_at", to);
        if (error) return Response.json({ error: error.message }, { status: 500 });

        const link = "https://kalesma.online/auth?next=/vendor";
        let sent = 0;
        for (const a of (data ?? []) as { id: string; business_name: string; email: string }[]) {
          const name = esc(a.business_name);
          const html = `<p>Γεια σας,</p>
<p>Η καταχώριση της επιχείρησης <strong>${name}</strong> στο Kalesma έχει εγκριθεί και είναι σχεδόν έτοιμη.</p>
<p>Για να εμφανιστεί δημόσια στα ζευγάρια, χρειάζεται μόνο να συνδεθείτε με <strong>αυτό το email</strong> (με Google ή με κωδικό) και να επιβεβαιώσετε τα στοιχεία και τις φωτογραφίες σας:</p>
<p><a href="${link}" style="display:inline-block;background:#c9a45c;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Ολοκλήρωση καταχώρισης</a></p>
<p>Για οποιαδήποτε απορία, απαντήστε σε αυτό το email.</p>
<p>Η ομάδα Kalesma</p>`;
          const text = `Γεια σας,\n\nΗ καταχώριση της επιχείρησης ${a.business_name} στο Kalesma έχει εγκριθεί.\nΣυνδεθείτε με αυτό το email για να εμφανιστεί δημόσια: ${link}\n\nΗ ομάδα Kalesma`;
          try {
            const r = await sendTemplate(a.email, `Ολοκληρώστε την καταχώρισή σας στο Kalesma — ${a.business_name}`, { html, text });
            if (r.sent) sent++;
          } catch (e) {
            console.error("vendor-activation-reminder", a.id, e);
          }
        }
        return Response.json({ published, checked: (data ?? []).length, sent });
      },
    },
  },
});

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
