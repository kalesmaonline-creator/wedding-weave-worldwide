import { describe, it, expect, vi, afterEach } from 'vitest';
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: {} }));
import { sendCustomerEmail } from '@/lib/customer-email.server';
const sub = { id:'sub',email:'recipient@vendor-check.invalid',user_id:null,lang:'el',source:'checklist',consent:true,consent_at:'2026-12-13',confirmed_at:'2026-12-13',created_at:'2026-12-13',token:'0'.repeat(32) };
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe('customer email provider', () => {
  it('uses separate promotional service and stable delivery identity', async () => {
    vi.stubEnv('RESEND_API_KEY','test-only'); vi.stubEnv('LOVABLE_API_KEY','test-only');
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({id:'accepted'}),{status:200})); vi.stubGlobal('fetch',fetcher);
    expect(await sendCustomerEmail(sub,'welcome','delivery')).toBe('accepted');
    const [url, options] = fetcher.mock.calls[0]!;
    expect(url).toBe('https://connector-gateway.lovable.dev/resend/emails');
    expect(options.headers['Idempotency-Key']).toBe('customer-delivery');
    const body = JSON.parse(options.body);
    expect(body.headers['List-Unsubscribe']).toContain('/api/public/customer-email?action=unsubscribe');
    expect(body.text).toContain('https://wa.me/306934489451');
    expect(body.text).toContain('12 μήνες πριν');
  });
  it('does not report provider denial as successful sending', async () => {
    vi.stubEnv('RESEND_API_KEY','test-only'); vi.stubEnv('LOVABLE_API_KEY','test-only');
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('{}',{status:403})));
    await expect(sendCustomerEmail(sub,'coupon','delivery')).rejects.toThrow('customer_email_provider_403');
  });
  it('keeps ambiguous acceptance unresolved', async () => {
    vi.stubEnv('RESEND_API_KEY','test-only'); vi.stubEnv('LOVABLE_API_KEY','test-only');
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('{}',{status:200})));
    await expect(sendCustomerEmail(sub,'reminder','delivery')).rejects.toThrow('customer_email_outcome_unknown');
  });
});
