import { useEffect, useState } from 'react';
import { CalendarPlus, ChevronDown } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { buildIcs, countdownParts, eventCopy, googleCalendarUrl } from '@/lib/event-info';

export function Countdown({ start }: { start?: Date | undefined } = {}) {
  const { lang } = useI18n();
  const c = eventCopy[lang];
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const p = countdownParts(now ?? new Date(0), start);
  const done = now && p.days + p.hours + p.minutes + p.seconds === 0;
  return (
    <section aria-label={c.countdown} className="mt-8">
      <p className="eyebrow">{c.countdown}</p>
      {done ? <p className="mt-3 font-display text-2xl text-gold">{c.started}</p> : (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {([[p.days, c.days], [p.hours, c.hours], [p.minutes, c.minutes], [p.seconds, c.seconds]] as const).map(([v, l]) => (
            <div key={l} className="card-elegant px-2 py-3">
              <p className="font-display text-3xl text-gold tabular-nums">{now ? v : '–'}</p>
              <p className="text-xs text-muted-foreground">{l}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function AddToCalendar({ event }: { event?: { title: string; location: string; details: string; start: Date } | undefined } = {}) {
  const { lang, t } = useI18n();
  const c = eventCopy[lang];
  const title = event?.title ?? t.rsvp.title;
  const end = event ? new Date(event.start.getTime() + 6 * 3600000) : undefined;
  const loc = event?.location ?? `${t.rsvp.ceremonyPlace} / ${t.rsvp.receptionPlace}`;
  const details = event?.details ?? `${t.rsvp.date}\n${t.rsvp.ceremony}: ${t.rsvp.ceremonyPlace}\n${t.rsvp.reception}: ${t.rsvp.receptionPlace}`;
  const downloadIcs = () => {
    const blob = new Blob([buildIcs(title, loc, details, event?.start, end)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'invitation.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="mt-6">
      <p className="flex items-center justify-center gap-2 text-sm text-foreground"><CalendarPlus className="h-4 w-4 text-gold" /> {c.calendar}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <a href={googleCalendarUrl(title, loc, details, event?.start, end)} target="_blank" rel="noopener noreferrer" className="btn-outline-navy py-2 text-sm">{c.google}</a>
        <button type="button" onClick={downloadIcs} className="btn-outline-navy py-2 text-sm">{c.ics}</button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{c.calNote}</p>
    </div>
  );
}

export function GuestInfo({ logistics }: { logistics?: { hotels: string | null; shuttle: string | null; discount_code: string | null } | null }) {
  const { lang, t } = useI18n();
  const c = eventCopy[lang];
  const [open, setOpen] = useState<number | null>(null);
  const hotels = (logistics?.hotels ?? "").trim();
  const shuttle = (logistics?.shuttle ?? "").trim();
  const discount = (logistics?.discount_code ?? "").trim();
  const custom = Boolean(hotels || shuttle);
  return (
    <div className="mt-8 space-y-4 text-left">
      <section className="card-elegant p-5">
        <h2 className="font-display text-xl text-foreground">{c.dressTitle}: <span className="text-gold">{c.dressCode}</span></h2>
        <div className="mt-3 flex gap-2" aria-hidden="true">
          {['#E8DCC4', '#C9B28A', '#8A8F5C', '#C5A253', '#1F2A44'].map((h) => <span key={h} className="h-8 w-8 rounded-full border border-border" style={{ background: h }} />)}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{c.dressText}</p>
      </section>
      <section className="card-elegant p-5">
        <h2 className="font-display text-xl text-foreground">{c.travelTitle}</h2>
        {custom ? (
          <>
            {hotels && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground">{hotels.split("\n").filter(Boolean).map((h) => <li key={h}>{h}</li>)}</ul>
            )}
            {shuttle && <p className="mt-3 text-sm text-foreground">{shuttle}</p>}
            {discount && (
              <p className="mt-3 text-sm text-foreground">{t.guests.discount}: <span className="font-medium text-gold">{discount}</span></p>
            )}
          </>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted-foreground">{c.travelText}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground">{c.hotels.map((h) => <li key={h}>{h}</li>)}</ul>
            <p className="mt-3 text-sm text-foreground">{c.shuttle}</p>
          </>
        )}
      </section>
      <section className="card-elegant p-5">
        <h2 className="font-display text-xl text-foreground">{c.faqTitle}</h2>
        <div className="mt-3 divide-y divide-border">
          {c.faq.map((f, i) => (
            <div key={f.q}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm text-foreground">
                {f.q}<ChevronDown className={`h-4 w-4 shrink-0 text-gold transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && <p className="pb-3 text-sm text-muted-foreground">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>
      {!custom && <p className="text-center text-xs text-muted-foreground">{c.sampleNote}</p>}
    </div>
  );
}
