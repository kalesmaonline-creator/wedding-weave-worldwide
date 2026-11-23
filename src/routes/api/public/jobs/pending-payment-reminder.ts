import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/**
 * Daily job: a calm reminder to couples who asked to pay by IRIS/bank transfer but whose order is still
 * pending. Two windows (24-48h and 72-96h after the request) mean each couple gets at most one email per
 * window when the job runs once a day. Skips anyone who already has a paid order, and says plainly that
 * payments already made are confirmed by hand. No countdowns, no invented scarcity.
 */
const WINDOWS = [
  { from: 48, to: 24, subject: "Η παραγγελία σας στο Kalesma περιμένει πληρωμή", tone: "first" as const },
  { from: 96, to: 72, subject: "Χρειάζεστε βοήθεια με την πληρωμή σας; — Kalesma", tone: "second" as const },
];

export const Route = createFileRoute("/api/public/jobs/pending-payment-reminder")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { sendTemplate } = await import("@/lib/email/send.server");
        const now = Date.now();
        let checked = 0;
        let sent = 0;
        let skipped = 0;

        for (const w of WINDOWS) {
          const { data, error } = await supabaseAdmin
            .from("event_purchases")
            .select("id, user_id, plan, amount, created_at, parent_purchase_id")
            .eq("status", "pending")
            .in("plan", ["standard", "premium"])
            .is("parent_purchase_id", null)
            .gte("created_at", new Date(now - w.from * 3600_000).toISOString())
            .lt("created_at", new Date(now - w.to * 3600_000).toISOString());
          if (error) return Response.json({ error: error.message }, { status: 500 });
          const seen = new Set<string>();
          for (const o of data ?? []) {
            checked++;
            if (seen.has(o.user_id)) continue;
            seen.add(o.user_id);
            const { data: paid } = await supabaseAdmin
              .from("event_purchases").select("id").eq("user_id", o.user_id).eq("status", "paid").limit(1);
            if (paid?.length) { skipped++; continue; }
            const { data: userData, error: userErr } = await supabaseAdmin.auth.admin.getUserById(o.user_id);
            const email = userData?.user?.email;
            if (userErr || !email) continue;
            const plan = o.plan === "premium" ? "Premium" : "Basic";
            const amount = Number(o.amount);
            const intro = w.tone === "first"
              ? `Λάβαμε το αίτημά σας για το πακέτο ${plan} (${amount}€) και περιμένουμε την πληρωμή.`
              : `Το αίτημά σας για το πακέτο ${plan} (${amount}€) είναι ακόμα σε αναμονή πληρωμής.`;
            const html = `<p>Γεια σας,</p>
<p>${intro}</p>
<p>Μπορείτε να πληρώσετε με IRIS ή τραπεζική κατάθεση από τον λογαριασμό σας. Αν έχετε <strong>ήδη πληρώσει</strong>, δεν χρειάζεται να κάνετε κάτι: επιβεβαιώνουμε τις πληρωμές χειροκίνητα και θα ενεργοποιήσουμε το πακέτο μόλις τη δούμε.</p>
<p><a href="https://kalesma.online/account" style="display:inline-block;background:#c9a45c;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Δείτε την παραγγελία μου</a></p>
<p>Αν έχετε απορία ή θέλετε άλλον τρόπο πληρωμής, απαντήστε σε αυτό το email.</p>
<p>Η ομάδα Kalesma</p>`;
            const text = `Γεια σας,\n\n${intro}\nΑν έχετε ήδη πληρώσει, δεν χρειάζεται να κάνετε κάτι: επιβεβαιώνουμε τις πληρωμές χειροκίνητα.\nΠαραγγελία: https://kalesma.online/account\n\nΗ ομάδα Kalesma`;
            try {
              const r = await sendTemplate(email, w.subject, { html, text });
              if (r.sent) sent++;
            } catch (e) {
              console.error("pending-payment-reminder", o.user_id, e);
            }
          }
        }
        return Response.json({ checked, sent, skippedPaid: skipped });
      },
    },
  },
});
