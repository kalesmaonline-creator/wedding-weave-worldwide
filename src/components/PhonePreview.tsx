import type { Draft } from "@/lib/draft";
import { Button } from "@/components/ui/button";

/** Live mobile-frame preview of the invitation as guests will see it. */
export function PhonePreview({ d, placeholder, headline, rsvp, onRsvp }: { d: Partial<Draft>; placeholder: string; headline: string; rsvp: string; onRsvp?: () => void }) {
  return (
    <div className="mx-auto w-[240px] rounded-[2.2rem] border-[10px] border-foreground bg-background p-1 shadow-elegant" aria-live="polite">
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-[1.6rem] bg-secondary px-5 py-8 text-center">
        <p className="text-[10px] uppercase tracking-[0.25em] text-gold">{headline}</p>
        <p className="mt-4 break-words font-display text-3xl leading-tight text-foreground">{d.names?.trim() || placeholder}</p>
        <div className="mx-auto my-4 h-px w-12 bg-gold" />
        {d.event_date && <p className="text-sm text-foreground">{d.event_date}{d.event_time ? ` · ${d.event_time}` : ""}</p>}
        {d.ceremony && <p className="mt-1 text-xs text-muted-foreground">{d.ceremony}</p>}
        {d.reception && <p className="text-xs text-muted-foreground">{d.reception}</p>}
        {d.message && <p className="mt-3 text-xs italic text-muted-foreground">{d.message}</p>}
        {onRsvp ? <Button onClick={onRsvp} className="btn-gold mt-6 min-h-12 px-5 text-xs">{rsvp}</Button> : <span className="mt-6 rounded-full bg-gold px-5 py-2 text-xs font-semibold text-gold-foreground">{rsvp}</span>}
      </div>
    </div>
  );
}
