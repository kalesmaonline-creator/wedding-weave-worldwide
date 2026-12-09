import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { CalendarPlus, Check, Clock, Heart, MapPin, Sparkles, Users } from "lucide-react";
import { trackFunnel } from "@/lib/posthog";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { InviteFooter } from "@/components/InviteFooter";
import { LanguageSwitcher } from "@/components/site";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { mapLinks } from "@/lib/event-info";
import { seoHead } from "@/lib/seo";
import {
  DEMO_INVITATIONS, DEMO_UI, DIETS, DIET_ICON, DIET_LABEL, demoCalendarUrl, guestName, isDemoSlug, mapEmbedUrl,
  type DemoInvitation, type DemoSlug, type Diet,
} from "@/lib/demo-invitations";
import santoriniImg from "@/assets/demo-santorini.jpg";
import athensImg from "@/assets/demo-athens.jpg";

const HERO: Record<DemoSlug, string> = { santorini: santoriniImg, athens: athensImg };
const HERO_ALT: Record<DemoSlug, string> = {
  santorini: "Στολισμένη αψίδα γάμου σε βεράντα στη Σαντορίνη με θέα την καλντέρα στο ηλιοβασίλεμα",
  athens: "Στολισμένα τραπέζια δεξίωσης σε ταράτσα στην Αθήνα με φωτισμένη την Ακρόπολη",
};
const SEO_COPY: Record<DemoSlug, { t: string; d: string }> = {
  santorini: { t: "Δείγμα προσκλητηρίου γάμου στη Σαντορίνη με RSVP | Kalesma", d: "Ζωντανό δείγμα ψηφιακού προσκλητηρίου για γάμο σε νησί: RSVP με διατροφικές ανάγκες, χάρτες, πλάνο τραπεζιών και βιβλίο ευχών." },
  athens: { t: "Δείγμα προσκλητηρίου γάμου στην Αθήνα με RSVP | Kalesma", d: "Ζωντανό δείγμα ψηφιακού προσκλητηρίου για γάμο και δεξίωση στην Αθήνα: RSVP, χάρτες, πλάνο τραπεζιών, λίστα γάμου και βιβλίο ευχών." },
};

export const Route = createFileRoute("/demo/$slug")({
  loader: ({ params }) => {
    if (!isDemoSlug(params.slug)) throw notFound();
    return null;
  },
  head: ({ params }) => {
    const s = isDemoSlug(params.slug) ? params.slug : "santorini";
    return seoHead(`/demo/${s}`, { title: SEO_COPY[s].t, description: SEO_COPY[s].d });
  },
  component: DemoPage,
});

function DemoPage() {
  const { slug } = Route.useParams();
  const { lang } = useI18n();
  const d = DEMO_INVITATIONS[slug as DemoSlug];
  const u = DEMO_UI[lang];
  useEffect(() => { trackFunnel("funnel_view_demo", { demo: slug }); }, [slug]);
  const other: DemoSlug = d.slug === "santorini" ? "athens" : "santorini";
  const [answer, setAnswer] = useState<{ attend: boolean; name: string; party: number; diets: Diet[] } | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <main>
      <aside className="sticky top-0 z-40 border-b border-gold/30 bg-card/95 px-4 py-2 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
          <p className="text-sm text-foreground"><Sparkles className="mr-1 inline h-4 w-4 text-gold" /><span className="sm:hidden">{u.bannerShort}</span><span className="hidden sm:inline">{u.banner}</span></p>
          <Button asChild className="btn-gold min-h-12 whitespace-normal px-4 py-2 text-sm"><Link to="/create" search={{ type: "wedding" }}>{u.create}</Link></Button>
          <LanguageSwitcher />
        </div>
      </aside>

      {/* Cover */}
      <section className="relative isolate flex min-h-[78svh] items-center justify-center overflow-hidden px-6 py-20 text-center">
        <img src={HERO[d.slug]} alt={HERO_ALT[d.slug]} width={1600} height={1008} className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="max-w-2xl">
          <p className="text-sm uppercase tracking-[0.3em] text-hero-foreground/90">{d.eyebrow[lang]}</p>
          <h1 className="mt-4 font-display text-5xl leading-tight text-hero-foreground sm:text-7xl">{d.couple[lang]}</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-hero-foreground/90">{d.tagline[lang]}</p>
          <p className="mt-6 font-display text-2xl text-hero-foreground">{d.dateLabel[lang]}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-hero-foreground/90"><MapPin className="h-4 w-4" />{d.placeLabel[lang]}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#rsvp" className="btn-gold px-7 py-3">{u.rsvpCta}</a>
            <Link to="/create" search={{ type: "wedding" }} className="btn-ghost-light px-7 py-3">{u.createFree}</Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-5 pb-16">
        <DemoCountdown d={d} />

        <section className="mt-14 text-center">
          <Heart className="mx-auto h-6 w-6 text-gold" />
          <h2 className="mt-2 font-display text-3xl text-foreground">{u.story}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">{d.story[lang]}</p>
          <p className="mt-3 text-sm text-gold">{d.hashtag}</p>
        </section>

        <section className="mt-14">
          <h2 className="text-center font-display text-3xl text-foreground">{u.program}</h2>
          <ol className="mx-auto mt-6 max-w-xl border-l-2 border-gold/40 pl-6">
            {d.schedule.map((s) => (
              <li key={s.time} className="relative pb-6 last:pb-0">
                <span className="absolute -left-[33px] top-1 grid h-4 w-4 place-items-center rounded-full bg-gold" />
                <p className="font-display text-xl text-gold"><Clock className="mr-1 inline h-4 w-4" />{s.time}</p>
                <p className="font-medium text-foreground">{s.title[lang]}</p>
                <p className="text-sm text-muted-foreground">{s.note[lang]}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="maps" className="mt-14 scroll-mt-20">
          <h2 className="text-center font-display text-3xl text-foreground">{u.where}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {d.places.map((p) => (
              <article key={p.q} className="card-elegant overflow-hidden">
                <iframe title={`${p.label[lang]} — ${p.name[lang]}`} src={mapEmbedUrl(p.q, lang)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-52 w-full border-0" />
                <div className="p-5">
                  <p className="eyebrow">{p.label[lang]}</p>
                  <h3 className="mt-1 font-display text-2xl text-foreground">{p.name[lang]}</h3>
                  <p className="text-sm text-muted-foreground">{p.address[lang]}</p>
                  <p className="mt-3 text-sm text-foreground"><MapPin className="mr-1 inline h-4 w-4 text-gold" />{u.directions}</p>
                  <div className="mt-1 flex flex-wrap gap-4 text-sm">
                    {(["google", "apple", "waze"] as const).map((k) => (
                      <a key={k} href={mapLinks(p.q)[k]} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                        {k === "google" ? "Google Maps" : k === "apple" ? "Apple Maps" : "Waze"}
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14 grid gap-5 md:grid-cols-[2fr_1fr]">
          <div className="card-elegant p-6">
            <h2 className="font-display text-2xl text-foreground">{u.travel}</h2>
            <dl className="mt-4 space-y-4">
              {d.travel.map((t) => (
                <div key={t.title.en}><dt className="font-medium text-foreground">{t.title[lang]}</dt><dd className="text-sm text-muted-foreground">{t.text[lang]}</dd></div>
              ))}
            </dl>
          </div>
          <div className="card-elegant p-6">
            <h2 className="font-display text-2xl text-foreground">{u.dress}</h2>
            <p className="mt-1 text-gold">{d.dress.title[lang]}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {d.dress.colors.map((c) => (
                <div key={c.hex} className="text-center">
                  <span className="block h-10 w-10 rounded-full border border-border" style={{ backgroundColor: c.hex }} />
                  <span className="mt-1 block text-xs text-muted-foreground">{c.name[lang]}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{d.dress.text[lang]}</p>
          </div>
        </section>

        <RsvpSection d={d} answer={answer} onAnswer={setAnswer} />
        <CoupleView d={d} answer={answer} />
        <SeatingSection d={d} answer={answer} />
        <GuestbookSection d={d} />

        <section className="mt-16 rounded-2xl bg-navy px-6 py-12 text-center text-navy-foreground">
          <h2 className="font-display text-3xl sm:text-4xl">{u.finalTitle}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-navy-foreground/85">{u.finalText}</p>
          <ul className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            {u.finalPoints.map((p) => <li key={p} className="inline-flex items-center gap-1"><Check className="h-4 w-4 text-gold" />{p}</li>)}
          </ul>
          <Link to="/create" search={{ type: "wedding" }} className="btn-gold mt-8 px-10 py-4 text-lg">{u.createFree}</Link>
          <div className="mt-6 flex flex-wrap justify-center gap-5 text-sm">
            <Link to="/demo/$slug" params={{ slug: other }} className="text-gold hover:underline">{u.other}: {DEMO_INVITATIONS[other].couple[lang]}</Link>
            <Link to="/demo" className="text-gold hover:underline">{u.allDemos}</Link>
          </div>
        </section>
      </div>
      <InviteFooter />
      </main>
    </div>
  );
}

function DemoCountdown({ d }: { d: DemoInvitation }) {
  const { lang } = useI18n();
  const u = DEMO_UI[lang];
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const ms = Math.max(0, new Date(d.start).getTime() - (now ?? 0));
  const s = Math.floor(ms / 1000);
  const parts: [number, string][] = [[Math.floor(s / 86400), u.days], [Math.floor((s % 86400) / 3600), u.hours], [Math.floor((s % 3600) / 60), u.minutes], [s % 60, u.seconds]];
  return (
    <section aria-label={u.countdown} className="-mt-10 relative z-10 mx-auto max-w-lg">
      <div className="card-elegant grid grid-cols-4 gap-2 p-4 text-center">
        {parts.map(([v, l]) => (
          <div key={l}><p className="font-display text-3xl tabular-nums text-gold sm:text-4xl">{now === null ? "–" : v}</p><p className="text-xs text-muted-foreground">{l}</p></div>
        ))}
      </div>
    </section>
  );
}

type Answer = { attend: boolean; name: string; party: number; diets: Diet[] } | null;

function RsvpSection({ d, answer, onAnswer }: { d: DemoInvitation; answer: Answer; onAnswer: (a: Answer) => void }) {
  const { lang } = useI18n();
  const u = DEMO_UI[lang];
  const [attend, setAttend] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [party, setParty] = useState(1);
  const [meal, setMeal] = useState(0);
  const [diets, setDiets] = useState<Diet[]>([]);
  const [song, setSong] = useState("");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (attend === null) return;
    if (!name.trim()) return setErr(u.nameReq);
    setErr("");
    onAnswer({ attend, name: name.trim(), party: attend ? party : 0, diets: attend ? diets : [] });
  };
  const copy = async (k: string, v: string) => {
    try { await navigator.clipboard.writeText(v); } catch { /* ignore */ }
    setCopied(k); setTimeout(() => setCopied(""), 1500);
  };

  return (
    <section id="rsvp" className="mt-16 scroll-mt-20">
      <div className="card-elegant mx-auto max-w-xl p-6 sm:p-8">
        <h2 className="text-center font-display text-3xl text-foreground">{u.rsvp}</h2>
        <p className="mt-1 text-center text-sm text-muted-foreground">{d.rsvpBy[lang]}</p>
        <p className="mt-3 rounded-md bg-gold/10 px-3 py-2 text-center text-xs text-foreground">{u.previewNote}</p>
        {answer ? (
          <div className="mt-6 text-center">
            <p className="font-display text-2xl text-foreground">{answer.attend ? u.thanksYes : u.thanksNo}</p>
            {answer.attend && (
              <>
                <p className="mt-2 text-sm text-muted-foreground">{u.seatYou}</p>
                <a href={demoCalendarUrl(d, lang)} target="_blank" rel="noopener noreferrer" className="btn-outline-navy mt-5 inline-flex items-center gap-2 px-5 py-2 text-sm"><CalendarPlus className="h-4 w-4" />{u.calendar}</a>
                <div className="mt-6 rounded-lg border border-border p-4 text-left">
                  <p className="font-display text-xl text-foreground">{u.registry}</p>
                  <p className="text-sm text-muted-foreground">{d.registry.note[lang]}</p>
                  {([["IBAN", d.registry.iban], ["IRIS", d.registry.iris]] as const).map(([k, v]) => (
                    <div key={k} className="mt-3 flex items-center justify-between gap-3 rounded-md bg-muted p-3">
                      <div><p className="text-xs text-muted-foreground">{k}</p><p className="break-all text-sm font-medium text-foreground">{v}</p></div>
                      <button type="button" onClick={() => copy(k, v)} className="shrink-0 text-sm text-gold hover:underline">{copied === k ? u.copied : u.copy}</button>
                    </div>
                  ))}
                  <p className="mt-2 text-xs text-muted-foreground">{u.registryNote}</p>
                </div>
              </>
            )}
            <button type="button" onClick={() => onAnswer(null)} className="btn-outline-navy mt-6 px-6 py-2 text-sm">{u.change}</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button type="button" aria-pressed={attend === true} onClick={() => setAttend(true)} className={`py-3 text-sm ${attend === true ? "btn-gold" : "btn-outline-navy"}`}>{u.yes}</button>
              <button type="button" aria-pressed={attend === false} onClick={() => setAttend(false)} className={`py-3 text-sm ${attend === false ? "btn-gold" : "btn-outline-navy"}`}>{u.no}</button>
            </div>
            {attend !== null && (
              <>
                <label className="block">
                  <span className="text-sm font-medium text-foreground">{u.name}</span>
                  <input value={name} maxLength={100} placeholder={u.namePh} onChange={(e) => setName(e.target.value)} className="input-elegant mt-1" />
                  {err && <span className="mt-1 block text-xs text-destructive">{err}</span>}
                </label>
                {attend && (
                  <>
                    <label className="block">
                      <span className="text-sm font-medium text-foreground">{u.party}</span>
                      <input type="number" min={1} max={10} value={party} onChange={(e) => setParty(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} className="input-elegant mt-1" />
                    </label>
                    <fieldset>
                      <legend className="text-sm font-medium text-foreground">{u.meal}</legend>
                      <div className="mt-2 grid gap-2">
                        {d.meals.map((m, i) => (
                          <label key={m.en} className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                            <input type="radio" name="meal" checked={meal === i} onChange={() => setMeal(i)} className="accent-[var(--gold)]" />{m[lang]}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend className="text-sm font-medium text-foreground">{u.diet}</legend>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {DIETS.map((k) => (
                          <label key={k} className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                            <input type="checkbox" checked={diets.includes(k)} onChange={(e) => setDiets(e.target.checked ? [...diets, k] : diets.filter((x) => x !== k))} className="accent-[var(--gold)]" />
                            {DIET_ICON[k]} {DIET_LABEL[k][lang]}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <label className="block">
                      <span className="text-sm font-medium text-foreground">{u.song}</span>
                      <input value={song} maxLength={120} placeholder={u.songPh} onChange={(e) => setSong(e.target.value)} className="input-elegant mt-1" />
                    </label>
                  </>
                )}
                <button type="submit" className="btn-gold w-full py-3">{u.send}</button>
              </>
            )}
          </form>
        )}
      </div>
    </section>
  );
}

function CoupleView({ d, answer }: { d: DemoInvitation; answer: Answer }) {
  const { lang } = useI18n();
  const u = DEMO_UI[lang];
  const baseDeclined = Math.round(d.invited * 0.06);
  const baseDiets = d.tables.reduce((n, t) => n + t.guests.filter((g) => g.diet).length, 0) + 7;
  const confirmed = d.confirmed + (answer?.attend ? answer.party : 0);
  const declined = baseDeclined + (answer && !answer.attend ? 1 : 0);
  const pending = Math.max(0, d.invited - confirmed - declined);
  const diets = baseDiets + (answer?.attend && answer.diets.length ? 1 : 0);
  const stats: [number, string][] = [[confirmed, u.confirmedLbl], [pending, u.pendingLbl], [declined, u.declinedLbl], [diets, u.dietsLbl]];
  return (
    <section className="mt-10" aria-live="polite">
      <p className="text-center eyebrow">{u.coupleView}</p>
      <div className="mx-auto mt-3 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([v, l]) => (
          <div key={l} className="card-elegant p-4 text-center"><p className="font-display text-3xl tabular-nums text-foreground">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>
        ))}
      </div>
    </section>
  );
}

function SeatingSection({ d, answer }: { d: DemoInvitation; answer: Answer }) {
  const { lang } = useI18n();
  const u = DEMO_UI[lang];
  const tables = useMemo(() => {
    const list = d.tables.map((t) => ({ name: t.name[lang], guests: t.guests.map((g) => ({ name: guestName(g.n, lang), diet: g.diet, you: false })) }));
    if (answer?.attend) {
      const last = list[list.length - 1];
      if (last) last.guests = [...last.guests, { name: answer.name, diet: answer.diets[0], you: true }];
    }
    return list;
  }, [d, lang, answer]);
  const [sel, setSel] = useState(answer?.attend ? tables.length - 1 : 0);
  useEffect(() => { if (answer?.attend) setSel(tables.length - 1); }, [answer, tables.length]);
  const current = tables[sel] ?? tables[0];
  const dietCounts = DIETS.map((k) => [k, tables.reduce((n, t) => n + t.guests.filter((g) => g.diet === k).length, 0)] as const).filter(([, n]) => n > 0);

  return (
    <section className="mt-16">
      <h2 className="text-center font-display text-3xl text-foreground">{u.seating}</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">{u.seatingHint}</p>
      <div className="mt-6 grid gap-6 md:grid-cols-[3fr_2fr]">
        <div className="card-elegant grid grid-cols-2 place-items-center gap-5 p-6 sm:grid-cols-3">
          {tables.map((t, i) => (
            <button key={t.name} type="button" onClick={() => setSel(i)} aria-pressed={sel === i}
              className={`grid aspect-square w-full max-w-[9rem] place-items-center rounded-full border-2 p-3 text-center transition ${sel === i ? "border-gold bg-gold/15" : "border-border bg-muted hover:border-gold/60"}`}>
              <span>
                <span className="block font-display text-lg leading-tight text-foreground">{i === 0 ? "♥" : i}</span>
                <span className="mt-1 block text-[11px] leading-tight text-muted-foreground">{t.name.replace(/^[^—]*—\s*/, "")}</span>
                <span className="mt-1 inline-flex items-center gap-1 text-xs text-gold"><Users className="h-3 w-3" />{t.guests.length}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="card-elegant p-6">
          {current && (
            <>
              <h3 className="font-display text-2xl text-foreground">{current.name}</h3>
              <p className="text-xs text-muted-foreground">{current.guests.length} {u.guestsCount}</p>
              <ul className="mt-3 divide-y divide-border">
                {current.guests.map((g) => (
                  <li key={g.name} className={`flex items-center justify-between py-2 text-sm ${g.you ? "font-semibold text-gold" : "text-foreground"}`}>
                    <span>{g.name}{g.you ? " ✦" : ""}</span>
                    {g.diet && <span className="text-xs text-muted-foreground">{DIET_ICON[g.diet]} {DIET_LABEL[g.diet][lang]}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="mt-5 rounded-md bg-muted p-3">
            <p className="text-sm font-medium text-foreground">{u.catering}</p>
            <ul className="mt-1 space-y-0.5 text-xs text-muted-foreground">
              {dietCounts.map(([k, n]) => <li key={k}>{DIET_ICON[k]} {DIET_LABEL[k][lang]}: {n}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function GuestbookSection({ d }: { d: DemoInvitation }) {
  const { lang } = useI18n();
  const u = DEMO_UI[lang];
  const [mine, setMine] = useState<{ author: string; text: string }[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href.split("#")[0] + "#guestbook"), []);
  const wishes = [...mine, ...d.wishes.map((w) => ({ author: guestName(w.author, lang), text: w.text[lang] }))];
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return setErr(u.wishReq);
    setErr(""); setMine([{ author: name.trim().slice(0, 100), text: text.trim().slice(0, 500) }, ...mine]); setText("");
  };
  return (
    <section id="guestbook" className="mt-16 scroll-mt-20">
      <h2 className="text-center font-display text-3xl text-foreground">{u.guestbook}</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">{u.guestbookHint}</p>
      <div className="mt-6 grid gap-5 md:grid-cols-[1fr_auto]">
        <form onSubmit={submit} className="card-elegant space-y-3 p-6">
          <input value={name} maxLength={100} placeholder={u.wishName} aria-label={u.wishName} onChange={(e) => setName(e.target.value)} className="input-elegant" />
          <textarea value={text} maxLength={500} rows={3} placeholder={u.wishText} aria-label={u.wishText} onChange={(e) => setText(e.target.value)} className="input-elegant" />
          {err && <p className="text-xs text-destructive">{err}</p>}
          <button type="submit" className="btn-gold w-full py-3">{u.wishSend}</button>
          <p className="text-xs text-muted-foreground">{u.wishNote}</p>
        </form>
        <div className="card-elegant hidden flex-col items-center justify-center p-6 md:flex">
          <div className="rounded-md bg-card p-2">{url && <QRCodeSVG value={url} size={130} />}</div>
          <p className="mt-2 max-w-[10rem] text-center text-xs text-muted-foreground">{d.hashtag}</p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {wishes.map((w, i) => (
          <article key={`${w.author}-${i}`} className="card-elegant p-5">
            <p className="text-foreground">“{w.text}”</p>
            <p className="mt-3 font-display text-lg text-gold">— {w.author}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
