import { InvitationPhotoField } from "@/components/InvitationPhotoField";
import { PHOTO_COPY } from "@/lib/invitation-photo";
import { InvitationArt } from "@/components/InvitationArt";
import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/site";
import { PhonePreview } from "@/components/PhonePreview";
import { supabase } from "@/integrations/supabase/client";
import { LANGS, useI18n, type Lang } from "@/lib/i18n";
import { EMPTY_DRAFT, loadDraft, saveDraft, track, type Draft } from "@/lib/draft";
import { HOME_COPY } from "./index";
import { MARKETING_LABEL, signupMeta } from "@/lib/marketing-consent";
import { DEFAULT_THEME, SIGNATURE_BY_KIND, THEMES, THEMES_BY_KIND, THEME_LABELS, isSignatureTheme, isThemeId, type ThemeId } from "@/lib/invitation-themes";
import { SAMPLE_NAMES, SignatureFront } from "@/components/invitation-designs";
import { loadDraftTheme, saveDraftTheme } from "@/lib/draft";
import { trackFunnel } from "@/lib/posthog";
import { TemplatePickerModal } from "@/components/TemplatePickerModal";
import type { InvitationTemplate } from "@/lib/invitation-templates";
import { lovable } from "@/integrations/lovable/index";

const TPL_BTN: Record<Lang, string> = { el: "📝 Πρότυπα κειμένων (30+)", en: "📝 Text templates (30+)", it: "📝 Modelli di testo (30+)" };

export const Route = createFileRoute("/create")({
  head: ({ match }) => seoHead("/create", { lang: langFromSearch(match.search) }),
  validateSearch: (s: Record<string, unknown>): { type?: string } => (typeof s["type"] === "string" ? { type: s["type"] } : {}),
  component: CreatePage,
});

const C = {
  el: { title: "Το προσκλητήριό σας", names: "Ονόματα", date: "Ημερομηνία", time: "Ώρα", ceremony: "Εκκλησία / Τελετή", reception: "Δεξίωση", message: "Μήνυμα", saved: "Αποθηκεύεται αυτόματα σε αυτή τη συσκευή.", send: "Αποθήκευση & Αποστολή", email: "Το email σας", emailHint: "Σας στέλνουμε σύνδεσμο εισόδου. Χωρίς κωδικό. Αν δεν τον δείτε, ελέγξτε και τα ανεπιθύμητα.", sendLink: "Στείλτε μου τον σύνδεσμο", sent: "Ελέγξτε το email σας και πατήστε τον σύνδεσμο. Το προσκλητήριο θα σας περιμένει.", err: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.", back: "Πίσω" },
  en: { title: "Your invitation", names: "Names", date: "Date", time: "Time", ceremony: "Church / Ceremony", reception: "Reception", message: "Message", saved: "Saved automatically on this device.", send: "Save & Send", email: "Your email", emailHint: "We'll email you a sign-in link. No password. If you don't see it, check your spam folder.", sendLink: "Send me the link", sent: "Check your email and tap the link. Your invitation will be waiting.", err: "Something went wrong. Please try again.", back: "Back" },
  it: { title: "La tua partecipazione", names: "Nomi", date: "Data", time: "Ora", ceremony: "Chiesa / Cerimonia", reception: "Ricevimento", message: "Messaggio", saved: "Salvata automaticamente su questo dispositivo.", send: "Salva e invia", email: "La tua email", emailHint: "Ti inviamo un link di accesso. Senza password. Se non lo vedi, controlla lo spam.", sendLink: "Inviami il link", sent: "Controlla la tua email e tocca il link. La partecipazione ti aspetta.", err: "Qualcosa è andato storto. Riprova.", back: "Indietro" },
} satisfies Record<Lang, Record<string, string>>;

type Kind = "wedding" | "christening" | "kids-party" | "celebration";
const KINDS: Kind[] = ["wedding", "christening", "kids-party", "celebration"];
// Per-event preview headline, page title, placeholder and place labels.
const KIND_COPY: Record<Kind, Record<Lang, { title: string; head: string; ph: string; ceremony: string; reception: string; rsvp: string }>> = {
  wedding: {
    el: { title: "Το προσκλητήριο του γάμου σας", head: "Παντρευόμαστε", ph: "Μαρία & Νίκος", ceremony: "Εκκλησία / Τελετή", reception: "Δεξίωση", rsvp: "Θα έρθω" },
    en: { title: "Your wedding invitation", head: "We're getting married", ph: "Maria & Nikos", ceremony: "Church / Ceremony", reception: "Reception", rsvp: "I'll be there" },
    it: { title: "Il vostro invito di nozze", head: "Ci sposiamo", ph: "Maria & Nikos", ceremony: "Chiesa / Cerimonia", reception: "Ricevimento", rsvp: "Ci sarò" },
  },
  christening: {
    el: { title: "Η πρόσκληση της βάπτισης", head: "Βαφτίζουμε", ph: "Η μικρή μας Ελένη", ceremony: "Εκκλησία / Τελετή", reception: "Δεξίωση", rsvp: "Θα έρθω" },
    en: { title: "Your christening invitation", head: "Christening", ph: "Little Eleni", ceremony: "Church / Ceremony", reception: "Reception", rsvp: "I'll be there" },
    it: { title: "Il vostro invito di battesimo", head: "Battesimo", ph: "La piccola Eleni", ceremony: "Chiesa / Cerimonia", reception: "Ricevimento", rsvp: "Ci sarò" },
  },
  "kids-party": {
    el: { title: "Η πρόσκληση του παιδικού πάρτι", head: "Σας προσκαλούμε στο πάρτι μας", ph: "Ο Γιώργος γίνεται 6", ceremony: "Χώρος πάρτι", reception: "Θέμα / τι να φέρετε", rsvp: "Θα έρθω!" },
    en: { title: "Your kids' party invitation", head: "You're invited to our party", ph: "George turns 6", ceremony: "Party venue", reception: "Theme / what to bring", rsvp: "I'll come!" },
    it: { title: "Il tuo invito per la festa", head: "Vi invitiamo alla nostra festa", ph: "Giorgio compie 6 anni", ceremony: "Luogo della festa", reception: "Tema / cosa portare", rsvp: "Ci sarò!" },
  },
  celebration: {
    el: { title: "Η πρόσκληση της εκδήλωσής σας", head: "Σας προσκαλούμε στη γιορτή μας", ph: "Τα 50 χρόνια της Άννας", ceremony: "Χώρος εκδήλωσης", reception: "Πρόγραμμα / σημειώσεις", rsvp: "Θα έρθω" },
    en: { title: "Your event invitation", head: "You're invited to our celebration", ph: "Anna's 50th birthday", ceremony: "Event venue", reception: "Programme / notes", rsvp: "I'll be there" },
    it: { title: "Il tuo invito all'evento", head: "Vi invitiamo alla nostra festa", ph: "I 50 anni di Anna", ceremony: "Luogo dell'evento", reception: "Programma / note", rsvp: "Ci sarò" },
  },
};

const NAMES_LABEL: Record<Kind, Record<Lang, string>> = {
  wedding: { el: "Ονόματα", en: "Names", it: "Nomi" },
  christening: { el: "Όνομα / Οικογένεια", en: "Name / Family", it: "Nome / Famiglia" },
  "kids-party": { el: "Όνομα παιδιού", en: "Child's name", it: "Nome del bambino" },
  celebration: { el: "Όνομα / Τίτλος εκδήλωσης", en: "Name / Event title", it: "Nome / Titolo dell'evento" },
};
const FREE_LINE: Record<Lang, string> = {
  el: "Δωρεάν έως 20 καλεσμένους · Χωρίς πιστωτική κάρτα",
  en: "Free for up to 20 guests · No credit card",
  it: "Gratis fino a 20 invitati · Nessuna carta di credito",
};
const THEME_TITLE: Record<Lang, string> = { el: "Εμφάνιση", en: "Look", it: "Stile" };
const MORE_STYLES: Record<Lang, string> = { el: "Περισσότερα απλά στυλ", en: "More simple styles", it: "Altri stili semplici" };

const SEE_PREVIEW: Record<Lang, string> = { el: "👀 Δείτε το προσκλητήριό σας", en: "👀 See your invitation", it: "👀 Guarda il tuo invito" };

const WIZ: Record<Lang, { stepWord: string; steps: [string, string, string]; langTitle: string; next: string; back: string; location: string; locationPh: string; more: string; saveShare: string; google: string; orEmail: string; googleErr: string; edit: string }> = {
  el: { stepWord: "Βήμα", steps: ["Στιλ & γλώσσα", "Βασικά στοιχεία", "Αποθήκευση"], langTitle: "Γλώσσα", next: "Συνέχεια →", back: "← Πίσω", location: "Τοποθεσία", locationPh: "π.χ. Σαντορίνη", more: "+ Προσθήκη ώρας, δεξίωσης & λεπτομερειών (προαιρετικά τώρα)", saveShare: "Αποθήκευση & Κοινοποίηση →", google: "Συνέχεια με Google", orEmail: "ή με email", googleErr: "Η σύνδεση με Google δεν ολοκληρώθηκε. Δοκιμάστε ξανά.", edit: "← Επεξεργασία" },
  en: { stepWord: "Step", steps: ["Style & language", "Basics", "Save"], langTitle: "Language", next: "Continue →", back: "← Back", location: "Location", locationPh: "e.g. Santorini", more: "+ Add time, reception & details (optional for now)", saveShare: "Save & Share →", google: "Continue with Google", orEmail: "or with email", googleErr: "Google sign-in didn't complete. Please try again.", edit: "← Keep editing" },
  it: { stepWord: "Passo", steps: ["Stile e lingua", "Dati essenziali", "Salva"], langTitle: "Lingua", next: "Continua →", back: "← Indietro", location: "Luogo", locationPh: "es. Santorini", more: "+ Aggiungi ora, ricevimento e dettagli (facoltativo per ora)", saveShare: "Salva e condividi →", google: "Continua con Google", orEmail: "oppure con email", googleErr: "Accesso con Google non completato. Riprova.", edit: "← Continua a modificare" },
};
const INPUT = "mt-1 h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-gold";

function CreatePage() {
  const { lang, setLang } = useI18n();
  const w = WIZ[lang];
  const { type } = Route.useSearch();
  const kind: Kind = KINDS.includes(type as Kind) ? (type as Kind) : "wedding";
  const k = KIND_COPY[kind][lang];
  const c = { ...C[lang], title: k.title, ceremony: k.ceremony, reception: k.reception, names: NAMES_LABEL[kind][lang] };
  const h = { ...HOME_COPY[lang], ph: k.ph, head: k.head, rsvp: k.rsvp };
  const [storageError, setStorageError] = useState(false);
  const [d, setD] = useState<Draft>(EMPTY_DRAFT);
  const [ask, setAsk] = useState(false);
  const [email, setEmail] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [tplOpen, setTplOpen] = useState(false);
  const [fullTplOpen, setFullTplOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME[kind]);
  const [state, setState] = useState<"" | "sending" | "sent" | "err">("");
  const [step, setStep] = useState<1 | 2>(1);
  const [moreOpen, setMoreOpen] = useState(false);
  const [gBusy, setGBusy] = useState(false);
  const [gErr, setGErr] = useState(false);

  useEffect(() => {
    const ld = loadDraft();
    setD(ld ?? EMPTY_DRAFT);
    if (ld && (ld.event_time || ld.reception || ld.message)) setMoreOpen(true);
    track("saw_preview");
    trackFunnel("funnel_start_create", { kind });
  }, []);
  useEffect(() => {
    const saved = loadDraftTheme();
    setTheme(isThemeId(saved) && THEMES_BY_KIND[kind].includes(saved) ? saved : DEFAULT_THEME[kind]);
    setTplOpen(false);
  }, [kind]);
  const pickTheme = (id: ThemeId) => { setTheme(id); saveDraftTheme(id); };
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setD((current) => {
      const next = { ...current, [k]: v };
      setStorageError(!saveDraft(next));
      return next;
    });
  };
  const applyFullTemplate = (tpl: InvitationTemplate) => {
    set("message", tpl.body.slice(0, 600));
    setFullTplOpen(false);
  };

  const shownStep = ask && step === 2 ? 3 : step;

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    if (!saveDraft(d)) { setStorageError(true); setState("err"); return; }
    saveDraftTheme(theme);
    track("gave_email");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/space`, data: signupMeta(marketing, "create", kind) },
    });
    if (!error) trackFunnel("funnel_magic_link_sent", { kind });
    setState(error ? "err" : "sent");
  }

  async function goGoogle() {
    setGBusy(true);
    setGErr(false);
    if (!saveDraft(d)) { setStorageError(true); setGBusy(false); return; }
    saveDraftTheme(theme);
    track("gave_email"); // the Lead event fires for both sign-in paths
    // /auth sends the visitor on to /space after Google, where the saved draft is linked to the new account.
    try { sessionStorage.setItem("kalesma_next", "/space"); } catch { /* ignore */ }
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) { setGErr(true); setGBusy(false); return; }
    if (result.redirected) return;
    window.location.assign("/space");
  }

  return (
    <>
    <div className="min-h-svh bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Logo tagline={false} />
        <Link to="/" className="flex min-h-12 items-center px-3 text-sm">{c.back}</Link>
      </header>
      <main className="mx-auto grid max-w-5xl gap-10 px-5 pb-28 pt-4 md:grid-cols-2">
        <section>
          <h1 className="font-display text-3xl">{c.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{FREE_LINE[lang]}</p>
          <button type="button" onClick={() => document.getElementById("invitation-preview")?.scrollIntoView({ behavior: "smooth" })}
            className="mt-4 flex min-h-12 w-full items-center justify-center rounded-lg border border-gold bg-gold/10 px-4 text-sm font-medium md:hidden">
            {SEE_PREVIEW[lang]}
          </button>
          <ol className="mt-4 flex items-start gap-2 text-xs" aria-label={`${w.stepWord} ${shownStep}/3`}>
            {w.steps.map((s, i) => (
              <li key={s} className="flex flex-1 flex-col gap-1" aria-current={shownStep === i + 1 ? "step" : undefined}>
                <span className={`h-1.5 rounded-full ${shownStep >= i + 1 ? "bg-gold" : "bg-border"}`} />
                <span className={shownStep === i + 1 ? "font-medium text-foreground" : "text-muted-foreground"}>{i + 1}. {s}</span>
              </li>
            ))}
          </ol>
          {step === 1 && (
            <>
              <div className="mt-6">
                <span className="text-sm text-muted-foreground">{w.langTitle}</span>
                <div className="mt-2 flex gap-2" role="group" aria-label={w.langTitle}>
                  {LANGS.map((l) => (
                    <button key={l.code} type="button" aria-pressed={l.code === lang} onClick={() => setLang(l.code)}
                      className={`min-h-11 flex-1 rounded-lg border-2 px-3 text-sm transition ${l.code === lang ? "border-gold bg-gold/10 font-medium" : "border-transparent bg-muted/50 hover:border-border"}`}>
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
          <div className="mt-6">
            <span className="text-sm text-muted-foreground">{THEME_TITLE[lang]}</span>
            {SIGNATURE_BY_KIND[kind].length > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label={THEME_TITLE[lang]}>
                {SIGNATURE_BY_KIND[kind].map((id) => isSignatureTheme(id) && (
                  <button key={id} type="button" aria-pressed={theme === id} onClick={() => pickTheme(id)}
                    className={`min-h-12 rounded-lg border-2 p-1.5 text-left text-xs transition ${theme === id ? "border-gold" : "border-transparent hover:border-border"}`}>
                    <SignatureFront id={id} mini names={SAMPLE_NAMES[kind][lang]} eyebrow={k.head} className="w-full rounded-md shadow-sm" />
                    <span className="mt-1 block leading-snug text-foreground">{THEME_LABELS[id][lang]}</span>
                  </button>
                ))}
              </div>
            )}
            {THEMES_BY_KIND[kind].some((id) => !isSignatureTheme(id)) && (<details className="mt-3" open={SIGNATURE_BY_KIND[kind].length === 0 || !isSignatureTheme(theme)}>
              {SIGNATURE_BY_KIND[kind].length > 0 && <summary className="flex min-h-12 cursor-pointer items-center text-sm text-muted-foreground hover:text-foreground">{MORE_STYLES[lang]}</summary>}
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label={THEME_TITLE[lang]}>
              {THEMES_BY_KIND[kind].filter((id) => !isSignatureTheme(id)).map((id) => (
                <button key={id} type="button" aria-pressed={theme === id} onClick={() => pickTheme(id)}
                  className={`rounded-lg border-2 p-1.5 text-left text-xs transition ${theme === id ? "border-gold" : "border-transparent hover:border-border"}`}>
                  <span className="relative isolate block h-10 overflow-hidden rounded-md" style={{ background: THEMES[id].bg, border: `1px solid ${THEMES[id].border}` }}><InvitationArt th={THEMES[id]} compact /></span>
                  <span className="mt-1 block text-foreground">{THEME_LABELS[id][lang]}</span>
                </button>
              ))}
            </div>
            </details>)}
          </div>
            </>
          )}
          {step === 2 && (
            <>
              <div className="mt-6 space-y-4">
                <label className="block">
                  <span className="text-sm text-muted-foreground">{c.names}</span>
                  <input type="text" value={d.names} maxLength={120} onChange={(e) => set("names", e.target.value)} placeholder={h.ph} className={INPUT} />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm text-muted-foreground">{c.date}</span>
                    <input type="date" value={d.event_date} onChange={(e) => set("event_date", e.target.value)} className={INPUT} />
                  </label>
                  <label className="block">
                    <span className="text-sm text-muted-foreground">{w.location}</span>
                    <input type="text" value={d.ceremony} maxLength={120} onChange={(e) => set("ceremony", e.target.value)} placeholder={w.locationPh} className={INPUT} />
                  </label>
                </div>
              </div>
              <InvitationPhotoField photo={d.photo} position={d.photo_position} onPhoto={p => set("photo", p)} onPosition={p => set("photo_position", p)} />
              <details className="mt-5 rounded-xl border border-input px-4" open={moreOpen} onToggle={(e) => setMoreOpen(e.currentTarget.open)}>
                <summary className="flex min-h-12 cursor-pointer items-center text-sm font-medium text-gold">{w.more}</summary>
                <div className="space-y-4 pb-4">
                  <label className="block">
                    <span className="text-sm text-muted-foreground">{c.time}</span>
                    <input type="time" value={d.event_time} onChange={(e) => set("event_time", e.target.value)} className={INPUT} />
                  </label>
                  <label className="block">
                    <span className="text-sm text-muted-foreground">{c.reception}</span>
                    <input type="text" value={d.reception} maxLength={120} onChange={(e) => set("reception", e.target.value)} className={INPUT} />
                  </label>
                  <label className="block">
                    <span className="text-sm text-muted-foreground">{c.message}</span>
                    <input type="text" value={d.message} maxLength={300} onChange={(e) => set("message", e.target.value)} className={INPUT} />
                    <span className="mt-2 block">
                      <button type="button" onClick={(e) => { e.preventDefault(); setFullTplOpen(true); }}
                        className="min-h-10 rounded-full border border-gold/50 px-4 text-sm text-gold hover:bg-gold/10">{TPL_BTN[lang]}</button>
                    </span>
                  </label>
                </div>
              </details>
              <button type="button" onClick={() => { setStep(1); setAsk(false); }} className="mt-4 min-h-11 text-sm text-muted-foreground underline">{w.back}</button>
            </>
          )}
          {storageError ? <p role="status" className="mt-3 text-sm text-muted-foreground">{PHOTO_COPY[lang].storage}</p> : <p className="mt-3 text-xs text-muted-foreground">{c.saved}</p>}
        </section>
        <div id="invitation-preview" className="scroll-mt-4">
          <PhonePreview d={d} placeholder={h.ph} headline={h.head} rsvp={h.rsvp} theme={theme} />
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 max-h-[85svh] overflow-y-auto border-t bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-md">
          {step === 1 ? (
            <button type="button" className="btn-gold min-h-14 w-full text-base" onClick={() => { saveDraftTheme(theme); setStep(2); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{w.next}</button>
          ) : !ask ? (
            <button type="button" className="btn-gold min-h-14 w-full text-base" onClick={() => { setAsk(true); track("clicked_send"); trackFunnel("funnel_save_draft", { kind }); }}>{w.saveShare}</button>
          ) : state === "sent" ? (
            <p className="text-center text-sm" role="status">{c.sent}</p>
          ) : (
            <div className="space-y-3">
              <button type="button" onClick={goGoogle} disabled={gBusy}
                className="flex min-h-12 w-full items-center justify-center gap-3 rounded-md border bg-background text-sm font-medium text-foreground hover:bg-muted">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
                {w.google}
              </button>
              {gErr && <p className="text-center text-sm text-destructive" role="alert">{w.googleErr}</p>}
              <p className="text-center text-xs text-muted-foreground">{w.orEmail}</p>
              <form onSubmit={sendLink} className="space-y-2">
                <input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder={c.email} aria-label={c.email}
                  className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-gold" />
                <label className="flex items-start gap-2 text-left text-xs text-muted-foreground">
                  <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--gold)]" />
                  <span>{MARKETING_LABEL[lang]}</span>
                </label>
                <button type="submit" disabled={state === "sending"} className="btn-gold min-h-12 w-full">{c.sendLink}</button>
                <p className="text-center text-xs text-muted-foreground">{state === "err" ? c.err : c.emailHint}</p>
              </form>
              <button type="button" onClick={() => setAsk(false)} className="min-h-10 w-full text-sm text-muted-foreground underline">{w.edit}</button>
            </div>
          )}
        </div>
      </div>
    </div>
    <TemplatePickerModal
      open={fullTplOpen}
      onClose={() => setFullTplOpen(false)}
      onSelect={applyFullTemplate}
    />
    </>
  );
}
