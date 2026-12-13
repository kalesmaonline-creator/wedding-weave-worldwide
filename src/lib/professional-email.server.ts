import { supabaseAdmin as db } from '@/integrations/supabase/client.server';
import { VENDOR_BLOG_FEATURE } from './vendor-blog-feature';
import { exactEmailPattern, escapeHtml } from './security-input';
import { commissionEmailEligible, professionalEmailCopy, professionalEmailEligible } from './professional-email';
import type { Lang } from './i18n';
import type { Database } from '@/integrations/supabase/types';

type Delivery = Database['public']['Tables']['professional_email_deliveries']['Row'];
function checked<T>(result: { data: T; error: unknown }): T {
  if (result.error) throw new Error('professional_email_storage_failed');
  return result.data;
}
const blogUrl = 'https://kalesma.online/blog/epaggelmaties-gamou-kalesma-odigos';

export async function sendProfessionalEmail(email: string, delivery: Delivery, lang: Lang, amount: number, token: string | null) {
  const apiKey = process.env['RESEND_API_KEY'];
  const gatewayKey = process.env['LOVABLE_API_KEY'];
  if (!apiKey || !gatewayKey) throw new Error('professional_email_credentials_missing');
  const transactional = delivery.campaign.startsWith('commission-');
  if (!transactional && !token) throw new Error('professional_email_consent_required');
  const c = professionalEmailCopy(delivery.campaign, lang, amount);
  const url = `https://kalesma.online/api/public/professional-email?token=${token ?? ''}&lang=${lang}`;
  const link = transactional ? 'https://kalesma.online/partners' : delivery.campaign.startsWith('blog-') ? blogUrl : 'https://kalesma.online/vendor';
  const text = `${c.body}\n\n${link}\n\n${c.signature}\nKalesma · Καραϊσκάκη 4, Μιντιλόγλι\n${transactional ? '' : `${c.unsubscribe}: ${url}`}`;
  const response = await fetch('https://connector-gateway.lovable.dev/resend/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${gatewayKey}`, 'X-Connection-Api-Key': apiKey, 'Content-Type': 'application/json', 'Idempotency-Key': `professional-${delivery.id}` },
    body: JSON.stringify({ from: 'Kalesma <info@kalesma.online>', to: [email], reply_to: 'kalesmaonline@gmail.com', subject: c.subject, text, html: `<div style="font-family:Arial,sans-serif;white-space:pre-wrap">${escapeHtml(text)}</div>`, ...(transactional ? {} : { headers: { 'List-Unsubscribe': `<${url}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }) }), signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) { await response.body?.cancel(); throw new Error(`professional_email_provider_${response.status}`); }
  const result = await response.json() as { id?: string };
  if (!result.id) throw new Error('professional_email_outcome_unknown');
  return result.id;
}

async function sendPending(delivery: Delivery) {
  const transactional = delivery.campaign.startsWith('commission-');
  const userResult = await db.auth.admin.getUserById(delivery.recipient_user_id);
  if (userResult.error) throw new Error('professional_email_identity_failed');
  const user = userResult.data.user;
  const profile = checked(await db.from('profiles').select('email').eq('id', delivery.recipient_user_id).maybeSingle());
  const email = user?.email?.toLowerCase() ?? '';
  const consent = checked(await db.from('marketing_consents').select('consent,unsubscribe_token').eq('user_id', delivery.recipient_user_id).maybeSingle());
  const blocked = email ? checked(await db.from('outreach_contacts').select('id').ilike('email', exactEmailPattern(email)).eq('status', 'unsubscribed').limit(1)) : [];
  if (!professionalEmailEligible({ confirmed: !!user?.email_confirmed_at, accountMatches: !!email && profile?.email?.toLowerCase() === email, transactional, consent: consent?.consent === true, suppressed: !transactional && !!blocked?.length })) {
    checked(await db.from('professional_email_deliveries').update({ status: 'skipped' }).eq('id', delivery.id).eq('status', 'pending'));
    return false;
  }
  let amount = 0;
  if (transactional) {
    if (!delivery.commission_id) return false;
    const commission = checked(await db.from('partner_commissions').select('partner_id,purchase_id,tier,amount,status').eq('id', delivery.commission_id).maybeSingle());
    const partner = commission ? checked(await db.from('partners').select('user_id').eq('id', commission.partner_id).maybeSingle()) : null;
    const order = commission?.purchase_id ? checked(await db.from('event_purchases').select('status,environment').eq('id', commission.purchase_id).maybeSingle()) : null;
    amount = Number(commission?.amount ?? 0);
    if (!commissionEmailEligible({ paidLive: order?.status === 'paid' && order.environment === 'live', direct: commission?.tier === 1, amount, cancelled: commission?.status === 'cancelled', ownerMatches: partner?.user_id === delivery.recipient_user_id })) {
      checked(await db.from('professional_email_deliveries').update({ status: 'skipped' }).eq('id', delivery.id).eq('status', 'pending')); return false;
    }
  } else {
    const vendor = checked(await db.from('vendor_profiles').select('id').eq('user_id', delivery.recipient_user_id).or('approved.eq.true,published_at.not.is.null').limit(1));
    if (!vendor?.length) { checked(await db.from('professional_email_deliveries').update({ status: 'skipped' }).eq('id', delivery.id).eq('status', 'pending')); return false; }
    const recent = checked(await db.from('professional_email_deliveries').select('id').eq('recipient_user_id', delivery.recipient_user_id).eq('status', 'sent').not('campaign', 'like', 'commission-%').gte('sent_at', new Date(Date.now() - 7 * 86400_000).toISOString()).limit(1));
    if (recent?.length) return false;
  }
  const claimed = checked(await db.rpc('claim_professional_email', { _id: delivery.id }));
  if (!claimed) return false;
  const lang: Lang = user?.user_metadata?.['lang'] === 'en' ? 'en' : user?.user_metadata?.['lang'] === 'it' ? 'it' : 'el';
  try {
    const provider_id = await sendProfessionalEmail(email, delivery, lang, amount, consent?.unsubscribe_token ?? null);
    checked(await db.from('professional_email_deliveries').update({ status: 'sent', provider_id, sent_at: new Date().toISOString() }).eq('id', delivery.id));
    return true;
  } catch {
    checked(await db.from('professional_email_deliveries').update({ status: 'unknown' }).eq('id', delivery.id));
    return false;
  }
}

export async function sendPurchaseCommissionEmails(purchaseId: string) {
  const commissions = checked(await db.from('partner_commissions').select('id').eq('purchase_id', purchaseId));
  for (const commission of commissions ?? []) {
    const pending = checked(await db.from('professional_email_deliveries').select('*').eq('commission_id', commission.id).eq('status', 'pending'));
    for (const delivery of pending ?? []) await sendPending(delivery);
  }
}

export async function runProfessionalEmails() {
  // Do not invite recipients to an unpublished article or unsubscribe endpoint.
  const publicChecks = await Promise.all([fetch(blogUrl), fetch('https://kalesma.online/api/public/professional-email?token=invalid')]);
  const blog = publicChecks[0]; const unsubscribe = publicChecks[1];
  const published = !!blog?.ok && (await blog.text()).includes(VENDOR_BLOG_FEATURE.title.el);
  const unsubscribeReady = unsubscribe?.status === 400 && (await unsubscribe.text()).includes('Ο σύνδεσμος δεν είναι έγκυρος');
  if (unsubscribeReady) {
    const names = VENDOR_BLOG_FEATURE.sections.map(s => s.h.el.split(' — ')[0] ?? '').filter(Boolean);
    checked(await db.rpc('prepare_professional_emails', { _names: names, _blog: published, _week: Math.floor(Date.now() / (7 * 86400_000)) }));
  }
  const pending = checked(await db.from('professional_email_deliveries').select('*').eq('status', 'pending').order('created_at').limit(50));
  let sent = 0;
  for (const delivery of pending ?? []) {
    if (sent >= 3) break;
    if (!delivery.campaign.startsWith('commission-') && (!unsubscribeReady || (delivery.campaign.startsWith('blog-') && !published))) continue;
    if (await sendPending(delivery)) sent++;
  }
  return { sent, published, unsubscribeReady };
}