import type { Draft } from "@/lib/draft";
import { Button } from "@/components/ui/button";
import { THEMES, isSignatureTheme, type ThemeId } from "@/lib/invitation-themes";
import { InvitationArt } from "@/components/InvitationArt";
import { SignatureFront, formatInviteDate } from "@/components/invitation-designs";
import { useI18n } from "@/lib/i18n";

/** Live mobile-frame preview of the invitation as guests will see it. With a theme it shows that look; without, the site look. */
export function PhonePreview({ d, placeholder, headline, rsvp, onRsvp, theme }: { d: Partial<Draft>; placeholder: string; headline: string; rsvp: string; onRsvp?: () => void; theme?: ThemeId }) {
  const { lang } = useI18n();
  if (theme && isSignatureTheme(theme)) {
    return (
      <div className="mx-auto w-full max-w-[320px] self-start rounded-[2.2rem] border-[10px] border-foreground bg-background p-2 shadow-elegant md:sticky md:top-6" aria-live="polite">
        <SignatureFront id={theme} className="rounded-[1.4rem]" names={d.names?.trim() || placeholder} eyebrow={headline} photo={d.photo} photoPosition={d.photo_position} message={d.message}
          dateText={formatInviteDate(d.event_date ?? "", lang)} timeText={d.event_time}
          places={[{ value: d.ceremony ?? "" }, { value: d.reception ?? "" }]} />
        <div className="flex justify-center pb-2 pt-3">
          {onRsvp
            ? <Button onClick={onRsvp} className="btn-gold min-h-12 px-5 text-xs">{rsvp}</Button>
            : <span className="rounded-full px-5 py-2 text-xs font-semibold" style={{ background: THEMES[theme].fg, color: THEMES[theme].bg }}>{rsvp}</span>}
        </div>
      </div>
    );
  }
  const th = theme ? THEMES[theme] : null;
  const screen = th ? { background: th.bg, color: th.fg, fontFamily: th.font } : undefined;
  const mute = th ? { color: th.fg, opacity: 0.8 } : undefined;
  return (
    <div className="mx-auto w-[240px] rounded-[2.2rem] border-[10px] border-foreground bg-background p-1 shadow-elegant" aria-live="polite">
      <div className={`relative isolate flex min-h-[400px] flex-col items-center justify-center rounded-[1.6rem] px-5 py-8 text-center ${th ? "" : "bg-secondary"}`} style={th ? { ...screen, border: `1px solid ${th.border}` } : undefined}>
        {th && <InvitationArt th={th} compact />}
        {d.photo && <img src={d.photo} alt={d.names ?? placeholder} className="mx-auto mb-4 h-32 w-32 rounded-full object-cover" style={{ objectPosition: d.photo_position ?? "center" }} />}
        <p className={`text-[10px] uppercase tracking-[0.25em] ${th ? "" : "text-gold"}`} style={th ? { color: th.fg, opacity: 0.85 } : undefined}>{headline}</p>
        <p className={`mt-4 break-words font-display text-3xl leading-tight ${th ? "" : "text-foreground"}`}>{d.names?.trim() || placeholder}</p>
        <div className={`mx-auto my-4 h-px w-12 ${th ? "" : "bg-gold"}`} style={th ? { background: th.accent, height: 2 } : undefined} />
        {d.event_date && <p className={`text-sm ${th ? "" : "text-foreground"}`}>{d.event_date}{d.event_time ? ` · ${d.event_time}` : ""}</p>}
        {d.ceremony && <p className={`mt-1 text-xs ${th ? "" : "text-muted-foreground"}`} style={mute}>{d.ceremony}</p>}
        {d.reception && <p className={`text-xs ${th ? "" : "text-muted-foreground"}`} style={mute}>{d.reception}</p>}
        {d.message && <p className={`mt-3 text-xs italic ${th ? "" : "text-muted-foreground"}`} style={mute}>{d.message}</p>}
        {onRsvp
          ? <Button onClick={onRsvp} className="btn-gold mt-6 min-h-12 px-5 text-xs">{rsvp}</Button>
          : <span className={`mt-6 rounded-full px-5 py-2 text-xs font-semibold ${th ? "" : "bg-gold text-gold-foreground"}`} style={th ? { background: th.fg, color: th.bg } : undefined}>{rsvp}</span>}
      </div>
    </div>
  );
}
