import { describe, it, expect } from 'vitest';
import { customerCampaign, canSendCustomerEmail, draftReminderEligible, customerEmailCopy } from '@/lib/customer-email';
describe('customer updates', () => {
  it('starts welcome after day one, not on signup', () => { expect(customerCampaign(0,new Set())).toBeNull(); expect(customerCampaign(1,new Set())).toBe('welcome'); });
  it('offers photos on day three', () => { expect(customerCampaign(2,new Set(['welcome']))).toBeNull(); expect(customerCampaign(3,new Set(['welcome']))).toBe('photos'); });
  it('offers existing coupon on day seven', () => { expect(customerCampaign(7,new Set(['welcome','photos']))).toBe('coupon'); expect(customerEmailCopy('coupon','el').body).toContain('KALESMA15'); expect(customerEmailCopy('coupon','el').body).toContain('15%'); });
  it('changes weekly content and does not send the same week twice', () => { const sent = new Set(['welcome','photos','coupon']); expect(customerCampaign(14,sent)).toBe('weekly-0'); expect(customerCampaign(20,new Set([...sent,'weekly-0']))).toBeNull(); expect(customerEmailCopy('weekly-0','el').body).not.toBe(customerEmailCopy('weekly-1','el').body); });
  const base = { consent: true, confirmed: true, privileged: false, accountExists: true, lastSentAt: null, now: Date.parse('2026-12-13T10:00:00Z') };
  it('does not send without consent', () => { expect(canSendCustomerEmail({...base,consent:false})).toBe(false); });
  it('does not send to unconfirmed emails', () => { expect(canSendCustomerEmail({...base,confirmed:false})).toBe(false); });
  it('does not send couple campaigns to professionals or admins', () => { expect(canSendCustomerEmail({...base,privileged:true})).toBe(false); });
  it('does not send after deletion', () => { expect(canSendCustomerEmail({...base,accountExists:false})).toBe(false); });
  it('does not overlap messages within one day', () => { expect(canSendCustomerEmail({...base,lastSentAt:'2026-12-13T09:00:00Z'})).toBe(false); expect(canSendCustomerEmail(base)).toBe(true); });
  const draft = { consent:true,paidLive:false,reminderSent:false,updatedAt:'2026-12-09T10:00:00Z',now:base.now };
  it('reminds only once after three days', () => { expect(draftReminderEligible(draft)).toBe(true); expect(draftReminderEligible({...draft,reminderSent:true})).toBe(false); expect(draftReminderEligible({...draft,updatedAt:'2026-12-12T10:00:00Z'})).toBe(false); });
  it('never reminds paid live customers', () => { expect(draftReminderEligible({...draft,paidLive:true})).toBe(false); });
  it('never sends reminder without consent', () => { expect(draftReminderEligible({...draft,consent:false})).toBe(false); });
});
