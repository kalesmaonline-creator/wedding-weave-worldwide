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

        const { runCustomerEmails } = await import("@/lib/customer-email.server");
        const customers = await runCustomerEmails(false);
        const { runProfessionalEmails } = await import('@/lib/professional-email.server');
        const professionals = await runProfessionalEmails();
        return Response.json({ customers, professionals });
      },
    },
  },
});
