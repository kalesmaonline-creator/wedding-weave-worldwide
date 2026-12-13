import { describe, it, expect } from 'vitest';
import { commissionEmailEligible, professionalEmailEligible, professionalEmailCopy } from '@/lib/professional-email';
describe('professional automatic emails', () => {
  const marketing = { confirmed: true, accountMatches: true, transactional: false, consent: true, suppressed: false };
  it('requires consent for blog and updates', () => {
    expect(professionalEmailEligible(marketing)).toBe(true);
    expect(professionalEmailEligible({ ...marketing, consent: false })).toBe(false);
  });
  it('does not send promotional messages after unsubscribe', () => {
    expect(professionalEmailEligible({ ...marketing, suppressed: true })).toBe(false);
  });
  it('allows a specific commission notice without marketing consent', () => {
    expect(professionalEmailEligible({ ...marketing, transactional: true, consent: false })).toBe(true);
  });
  it('requires a confirmed matching account', () => {
    expect(professionalEmailEligible({ ...marketing, confirmed: false })).toBe(false);
    expect(professionalEmailEligible({ ...marketing, accountMatches: false })).toBe(false);
  });
  const commission = { paidLive: true, direct: true, amount: 19.19, cancelled: false, ownerMatches: true };
  it('notifies only for a paid real purchase', () => {
    expect(commissionEmailEligible(commission)).toBe(true);
    expect(commissionEmailEligible({ ...commission, paidLive: false })).toBe(false);
  });
  it('rejects cancelled and historical second-tier commissions', () => {
    expect(commissionEmailEligible({ ...commission, cancelled: true })).toBe(false);
    expect(commissionEmailEligible({ ...commission, direct: false })).toBe(false);
  });
  it('rejects another partner and zero commission', () => {
    expect(commissionEmailEligible({ ...commission, ownerMatches: false })).toBe(false);
    expect(commissionEmailEligible({ ...commission, amount: 0 })).toBe(false);
  });
  it('renders the recorded amount without claiming a payout', () => {
    expect(professionalEmailCopy('commission-id', 'el', 19.19).body).toContain('19,19');
    expect(professionalEmailCopy('commission-id', 'el', 19.19).body).toContain('Δεν αποτελεί καταβολή');
  });
});