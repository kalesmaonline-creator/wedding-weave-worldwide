import { supabaseAdmin as db } from '@/integrations/supabase/client.server';
import { exactEmailPattern, escapeHtml } from './security-input';
import { canSendCustomerEmail, customerCampaign, customerEmailCopy, draftReminderEligible } from './customer-email';
import type { Lang } from './i18n';
import type { Database } from '@/integrations/supabase/types';
type Subscription = Database['public']['Tables']['customer_email_subscriptions']['Row'];
function required<T>(value: T): NonNullable<T> { if (value === null || value === undefined) throw new Error('customer_email_storage_failed'); return value as NonNullable<T>; }
function check<T>(result: { data: T; error: unknown }): T { if (result.error) throw new Error('customer_email_storage_failed'); return result.data; }
export async function sendCustomerEmail(sub: Subscription, campaign: string, deliveryId: string) {
  const apiKey = process.env['RESEND_API_KEY']; const gatewayKey = process.env['LOVABLE_API_KEY'];
  if (!apiKey || !gatewayKey) throw new Error('customer_email_credentials_missing');
  const c = customerEmailCopy(campaign, sub.lang as Lang);
  const action = campaign === 'confirmation' ? 'confirm' : 'unsubscribe';
  const url = `https://kalesma.online/api/public/customer-email?action=${action}&token=${sub.token}&lang=${sub.lang}`;
  const text = `${c.body}\n\n${campaign === 'confirmation' ? url : 'https://kalesma.online/space\nhttps://wa.me/306934489451'}\n\n${c.signature}\nKalesma · Καραϊσκάκη 4, Μιντιλόγλι\n${campaign === 'confirmation' ? '' : `${c.unsubscribe}: ${url}`}`;
  const response = await fetch('https://connector-gateway.lovable.dev/resend/emails', { method: 'POST', headers: { Authorization: `Bearer ${gatewayKey}`, 'X-Connection-Api-Key': apiKey, 'Content-Type': 'application/json', 'Idempotency-Key': `customer-${deliveryId}` }, body: JSON.stringify({ from: 'Kalesma <info@kalesma.online>', reply_to: 'kalesmaonline@gmail.com', to: [sub.email], subject: c.subject, text, html: `<div style="font-family:Arial,sans-serif;white-space:pre-wrap">${escapeHtml(text)}</div><p><a href="${url}">${campaign === 'confirmation' ? c.subject : c.unsubscribe}</a></p>`, ...(campaign === 'confirmation' ? {} : { headers: { 'List-Unsubscribe': `<${url}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }) }), signal: AbortSignal.timeout(15000) });
  if (!response.ok) { await response.body?.cancel(); throw new Error(`customer_email_provider_${response.status}`); }
  const result = await response.json() as { id?: string };
  if (!result.id) throw new Error('customer_email_outcome_unknown');
  return result.id;
}
export async function registerChecklist(email: string, lang: Lang, consent: boolean) {
  check(await db.from('leads').insert({ source: 'checklist_lead', email, meta: { lang, code: 'KALESMA15', marketing_consent: consent } }));
  if (!consent) return { ok: true, confirmationSent: false };
  // Never reactivate a withdrawn or confirmed subscription from an unauthenticated form.
  const existing = check(await db.from('customer_email_subscriptions').select('*').eq('email', email).maybeSingle());
  if (existing) return { ok: true, confirmationSent: false };
  const sub = required(check(await db.from('customer_email_subscriptions').insert({ email, lang, source: 'checklist', consent: true, consent_at: new Date().toISOString() }).select('*').single()));
  const delivery = required(check(await db.from('customer_email_deliveries').insert({ subscription_id: sub.id, campaign: 'confirmation' }).select('id').single()));
  try {
    const provider_id = await sendCustomerEmail(sub, 'confirmation', delivery.id);
    check(await db.from('customer_email_deliveries').update({ status: 'sent', provider_id, sent_at: new Date().toISOString() }).eq('id', delivery.id));
    return { ok: true, confirmationSent: true };
  } catch { check(await db.from('customer_email_deliveries').update({ status: 'unknown' }).eq('id', delivery.id)); return { ok: true, confirmationSent: false }; }
}
export async function changeCustomerSubscription(token: string, action: 'confirm' | 'unsubscribe') {
  const sub = check(await db.from('customer_email_subscriptions').select('*').eq('token', token).maybeSingle());
  if (!sub) return false;
  if (action === 'confirm') {
    if (!sub.consent || Date.now() - Date.parse(sub.created_at) > 7 * 86400_000) return false;
    check(await db.from('customer_email_subscriptions').update({ confirmed_at: sub.confirmed_at ?? new Date().toISOString() }).eq('id', sub.id).eq('consent', true));
  } else {
    check(await db.from('customer_email_subscriptions').update({ consent: false }).eq('id', sub.id));
    if (sub.user_id) check(await db.from('marketing_consents').update({ consent: false, withdrawn_at: new Date().toISOString() }).eq('user_id', sub.user_id));
    check(await db.from('outreach_contacts').update({ consent: false, status: 'unsubscribed' }).ilike('email', exactEmailPattern(sub.email)));
  }
  return true;
}
async function syncAccountSubscriptions(cursor: string | null, lease: string) {
  let query = db.from('marketing_consents').select('user_id,consent_at,created_at').eq('consent', true).order('user_id').limit(10);
  if (cursor) query = query.gt('user_id', cursor);
  const consents = check(await query);
  for (const c of consents ?? []) {
    const linked = check(await db.from('customer_email_subscriptions').select('id').eq('user_id', c.user_id).maybeSingle());
    if (linked) continue;
    const roles = check(await db.from('user_roles').select('role').eq('user_id', c.user_id));
    if (roles?.some(r => r.role === 'vendor' || r.role === 'admin')) continue;
    const u = await db.auth.admin.getUserById(c.user_id);
    if (u.error || !u.data.user?.email_confirmed_at || !u.data.user.email) continue;
    const email = u.data.user.email.toLowerCase();
    const existing = check(await db.from('customer_email_subscriptions').select('id,user_id').eq('email', email).maybeSingle());
    if (!existing) check(await db.from('customer_email_subscriptions').insert({ email, user_id: c.user_id, source: 'account', consent: true, consent_at: c.consent_at, confirmed_at: u.data.user.email_confirmed_at, created_at: c.consent_at ?? c.created_at }));
    else if (!existing.user_id) check(await db.from('customer_email_subscriptions').update({ user_id: c.user_id }).eq('id', existing.id));
  }
  check(await db.from('customer_email_runtime').update({ consent_cursor: consents?.length === 10 ? consents[consents.length - 1]?.user_id ?? null : null }).eq('id', true).eq('lease_id', lease));
}
async function eligible(sub: Subscription, lastSentAt: string | null) {
  const fresh = required(check(await db.from('customer_email_subscriptions').select('consent,confirmed_at').eq('id', sub.id).single()));
  let consent = fresh.consent; let confirmed = Boolean(fresh.confirmed_at); let accountExists = true; let privileged = false;
  const identity = sub.user_id ? { id: sub.user_id } : check(await db.from('profiles').select('id').ilike('email', exactEmailPattern(sub.email)).maybeSingle());
  if (identity) {
    const c = check(await db.from('marketing_consents').select('consent').eq('user_id', identity.id).maybeSingle());
    const roles = check(await db.from('user_roles').select('role').eq('user_id', identity.id));
    const u = await db.auth.admin.getUserById(identity.id);
    accountExists = !u.error && !!u.data.user && u.data.user.email?.toLowerCase() === sub.email;
    confirmed = confirmed && !!u.data.user?.email_confirmed_at;
    privileged = roles?.some(r => r.role === 'admin' || r.role === 'vendor') ?? false;
    consent = consent && c?.consent === true;
  }
  const blocked = check(await db.from('outreach_contacts').select('id').ilike('email', exactEmailPattern(sub.email)).eq('status', 'unsubscribed').limit(1));
  return canSendCustomerEmail({ consent: consent && !blocked?.length, confirmed, accountExists, privileged, lastSentAt, now: Date.now() });
}
export async function runCustomerEmails(remindersOnly = false, dryRun = false) {
  const lease = crypto.randomUUID();
  if (!check(await db.rpc('claim_customer_email_run', { _lease: lease }))) return { sent: 0, eligible: 0, busy: true };
  let sent = 0; let candidates = 0;
  try {
    const state = required(check(await db.from('customer_email_runtime').select('consent_cursor,subscription_cursor').eq('id', true).single()));
    await syncAccountSubscriptions(state.consent_cursor, lease);
    let query = db.from('customer_email_subscriptions').select('*').eq('consent', true).not('confirmed_at', 'is', null).order('id').limit(50);
    if (state.subscription_cursor) query = query.gt('id', state.subscription_cursor);
    const subscriptions = check(await query);
    let cursor: string | null = null;
    let scanned = 0;
    for (const sub of subscriptions ?? []) {
      if (candidates >= 3) break;
      cursor = sub.id; scanned++;
      const profile = !sub.user_id ? check(await db.from('profiles').select('id').ilike('email', exactEmailPattern(sub.email)).maybeSingle()) : null;
      if (profile) sub.user_id = profile.id;
      const history = check(await db.from('customer_email_deliveries').select('campaign,status,sent_at,created_at').eq('subscription_id', sub.id).order('created_at', { ascending: false }));
      // Unknown/sending outcomes are never blindly retried, even after the provider's idempotency window.
      const last = history?.find(h => h.status === 'sent');
      if (!await eligible(sub, last?.sent_at ?? null)) continue;
      const paid = sub.user_id ? check(await db.from('event_purchases').select('id').eq('user_id', sub.user_id).eq('status', 'paid').eq('environment', 'live').limit(1)) : [];
      let campaign: string | null = null;
      if (sub.user_id) {
        const inv = check(await db.from('wedding_invitations').select('updated_at,reminder_sent_at,names').eq('user_id', sub.user_id).maybeSingle());
        if (inv?.names && draftReminderEligible({ consent: true, paidLive: !!paid?.length, reminderSent: !!inv.reminder_sent_at || !!history?.some(h => h.campaign === 'reminder'), updatedAt: inv.updated_at, now: Date.now() })) campaign = 'reminder';
      }
      if (!campaign && !remindersOnly) {
        const occupied = new Set((history ?? []).map(h => h.campaign));
        if (paid?.length) occupied.add('coupon');
        campaign = customerCampaign(Math.floor((Date.now() - Date.parse(sub.confirmed_at ?? sub.created_at)) / 86400_000), occupied);
      }
      if (!campaign || history?.some(h => h.campaign === campaign)) continue;
      candidates++;
      if (dryRun) continue;
      // Recheck immediately before acquiring the unique delivery.
      if (!await eligible(sub, last?.sent_at ?? null)) continue;
      const claim = await db.from('customer_email_deliveries').insert({ subscription_id: sub.id, campaign }).select('id').single();
      if (claim.error?.code === '23505') continue;
      const delivery = required(check(claim));
      try {
        const provider_id = await sendCustomerEmail(sub, campaign, delivery.id);
        check(await db.from('customer_email_deliveries').update({ status: 'sent', provider_id, sent_at: new Date().toISOString() }).eq('id', delivery.id));
        if (campaign === 'reminder' && sub.user_id) check(await db.from('wedding_invitations').update({ reminder_sent_at: new Date().toISOString() }).eq('user_id', sub.user_id));
        sent++;
      } catch { check(await db.from('customer_email_deliveries').update({ status: 'unknown' }).eq('id', delivery.id)); }
    }
    check(await db.from('customer_email_runtime').update({ subscription_cursor: scanned === (subscriptions?.length ?? 0) && scanned < 50 ? null : cursor }).eq('id', true).eq('lease_id', lease));
    return { sent, eligible: candidates, busy: false };
  } finally { check(await db.from('customer_email_runtime').update({ lease_until: new Date().toISOString(), lease_id: null }).eq('id', true).eq('lease_id', lease)); }
}
