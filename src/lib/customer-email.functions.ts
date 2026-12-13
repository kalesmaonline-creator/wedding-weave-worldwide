import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { z } from 'zod';
export const submitChecklist = createServerFn({ method: 'POST' })
  .inputValidator((v: unknown) => z.object({ email: z.string().trim().toLowerCase().email().max(254), lang: z.enum(['el','en','it']), consent: z.boolean() }).parse(v))
  .handler(async ({ data }) => {
    const request = getRequest();
    if (request.headers.get('origin') !== new URL(request.url).origin) throw new Error('invalid_origin');
    const { registerChecklist } = await import('./customer-email.server');
    return registerChecklist(data.email, data.lang, data.consent);
  });
