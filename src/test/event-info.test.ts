import { describe, expect, it } from 'vitest';
import { buildIcs, countdownParts, EVENT_START } from '@/lib/event-info';

describe('event info', () => {
  it('starts Saturday 12 September 2026 at 18:30 Athens time', () => {
    expect(EVENT_START.toISOString()).toBe('2026-09-12T15:30:00.000Z');
  });
  it('calendar file reminds 1 day and 2 hours before', () => {
    const ics = buildIcs('T', 'L', 'D');
    expect(ics).toContain('TRIGGER:-P1D');
    expect(ics).toContain('TRIGGER:-PT2H');
  });
  it('countdown stops at zero after the event', () => {
    expect(countdownParts(new Date('2027-01-01'))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});
