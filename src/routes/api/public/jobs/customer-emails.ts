import { createFileRoute } from '@tanstack/react-router';
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth';
import { z } from 'zod';
export const Route = createFileRoute('/api/public/jobs/customer-emails')({ server: { handlers: { POST: async ({ request }) => {
  const failure = await authenticateCronRequest(request); if (failure) return failure;
  const parsed = z.object({ dryRun: z.boolean().default(false) }).safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: 'invalid_input' }, { status: 400 });
  const { runCustomerEmails } = await import('@/lib/customer-email.server');
  return Response.json(await runCustomerEmails(false, parsed.data.dryRun));
} } } });
