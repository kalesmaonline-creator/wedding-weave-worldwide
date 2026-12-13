import { afterEach, describe, expect, it, vi } from 'vitest';
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: {} }));
import { sendProfessionalEmail } from '@/lib/professional-email.server';
const delivery = { id: 'delivery', recipient_user_id: 'partner', campaign: 'commission-id', commission_id: 'commission', status: 'sending', provider_id: null, created_at: '2026-12-13', sent_at: null };
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
describe('professional Resend delivery', () => {
  function setup(response: Response) {
    vi.stubEnv('RESEND_API_KEY', 'test-only'); vi.stubEnv('LOVABLE_API_KEY', 'test-only');
    const fetcher = vi.fn().mockResolvedValue(response); vi.stubGlobal('fetch', fetcher); return fetcher;
  }
  it('records acceptance with a stable identity for the commission', async () => {
    const fetcher = setup(new Response(JSON.stringify({ id: 'accepted' })));
    expect(await sendProfessionalEmail('partner@example.invalid', delivery, 'el', 19.19, null)).toBe('accepted');
    const [url, options] = fetcher.mock.calls[0]!;
    expect(url).toBe('https://connector-gateway.lovable.dev/resend/emails');
    expect(options.headers['Idempotency-Key']).toBe('professional-delivery');
    const body = JSON.parse(options.body);
    expect(body.to).toEqual(['partner@example.invalid']);
    expect(body.text).toContain('/partners');
    expect(body.headers).toBeUndefined();
  });
  it('requires an unsubscribe token for promotional sending', async () => {
    const fetcher = setup(new Response(JSON.stringify({ id: 'accepted' })));
    await expect(sendProfessionalEmail('partner@example.invalid', { ...delivery, campaign: 'blog-2026-12-11', commission_id: null }, 'el', 0, null)).rejects.toThrow('consent_required');
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('includes one-click unsubscribe for updates', async () => {
    const fetcher = setup(new Response(JSON.stringify({ id: 'accepted' })));
    await sendProfessionalEmail('partner@example.invalid', { ...delivery, campaign: 'weekly-1', commission_id: null }, 'it', 0, '0'.repeat(32));
    const body = JSON.parse(fetcher.mock.calls[0]![1].body);
    expect(body.headers['List-Unsubscribe']).toContain('/api/public/professional-email?token=');
    expect(body.headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
  });
  it('does not report rejection as successful delivery', async () => {
    setup(new Response('{}', { status: 403 }));
    await expect(sendProfessionalEmail('partner@example.invalid', delivery, 'el', 19.19, null)).rejects.toThrow('professional_email_provider_403');
  });
  it('keeps missing provider identity unresolved', async () => {
    setup(new Response('{}'));
    await expect(sendProfessionalEmail('partner@example.invalid', delivery, 'el', 19.19, null)).rejects.toThrow('outcome_unknown');
  });
});