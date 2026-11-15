import { InvitationArt } from "@/components/InvitationArt";
import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/site";
import { PhonePreview } from "@/components/PhonePreview";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, type Lang } from "@/lib/i18n";
import { EMPTY_DRAFT, loadDraft, saveDraft, track, type Draft } from "@/lib/draft";
import { HOME_COPY } from "./index";
import { MARKETING_LABEL, signupMeta } from "@/lib/marketing-consent";
import { DEFAULT_THEME, SIGNATURE_BY_KIND, THEMES, THEMES_BY_KIND, THEME_LABELS, isSignatureTheme, isThemeId, type ThemeId } from "@/lib/invitation-themes";
import { SAMPLE_NAMES, SignatureFront } from "@/components/invitation-designs";
import { loadDraftTheme, saveDraftTheme } from "@/lib/draft";
import { TemplatePickerModal } from "@/components/TemplatePickerModal";
import type { InvitationTemplate } from "@/lib/invitation-templates";

const TPL_BTN: Record<Lang, string> = { el: "📝 Πρότυπα κειμένων (30+)", en: "📝 Text templates (30+)", it: "📝 Modelli di testo (30+)" };

export const Route = createFileRoute("/create")({
  head: ({ match }) => seoHead("/create", { lang: langFromSearch(match.search) }),
  validateSearch: (s: Record<string, unknown>): { type?: string } => (typeof s["type"] === "string" ? { type: s["type"] } : {}),
  component: CreatePage,
});

const C = {
  el: { title: "Το προσκλητήριό σας", names: "Ονόματα", date: "Ημερομηνία", time: "Ώρα", ceremony: "Εκκλησία / Τελετή", reception: "Δεξίωση", message: "Μήνυμα", saved: "Αποθηκεύεται αυτόματα σε αυτή τη συσκευή.", send: "Αποθήκευση & Αποστολή", email: "Το email σας", emailHint: "Σας στέλνουμε σύνδεσμο εισόδου. Χωρίς κωδικό.", sendLink: "Στείλτε μου τον σύνδεσμο", sent: "Ελέγξτε το email σας και πατήστε τον σύνδεσμο. Το προσκλητήριο θα σας περιμένει.", err: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.", back: "Πίσω" },
  en: { title: "Your invitation", names: "Names", date: "Date", time: "Time", ceremony: "Church / Ceremony", reception: "Reception", message: "Message", saved: "Saved automatically on this device.", send: "Save & Send", email: "Your email", emailHint: "We'll email you a sign-in link. No password.", sendLink: "Send me the link", sent: "Check your email and tap the link. Your invitation will be waiting.", err: "Something went wrong. Please try again.", back: "Back" },
  it: { title: "La tua partecipazione", names: "Nomi", date: "Data", time: "Ora", ceremony: "Chiesa / Cerimonia", reception: "Ricevimento", message: "Messaggio", saved: "Salvata automaticamente su questo dispositivo.", send: "Salva e invia", email: "La tua email", emailHint: "Ti inviamo un link di accesso. Senza password.", sendLink: "Inviami il link", sent: "Controlla la tua email e tocca il link. La partecipazione ti aspetta.", err: "Qualcosa è andato storto. Riprova.", back: "Indietro" },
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
const THEME_TITLE: Record<Lang, string> = { el: "Εμφάνιση", en: "Look", it: "Stile" };
const MORE_STYLES: Record<Lang, string> = { el: "Περισσότερα απλά στυλ", en: "More simple styles", it: "Altri stili semplici" };

const FIELDS: { k: keyof Draft; type: string }[] = [
  { k: "names", type: "text" }, { k: "event_date", type: "date" }, { k: "event_time", type: "time" },
  { k: "ceremony", type: "text" }, { k: "reception", type: "text" }, { k: "message", type: "text" },
];
const LABEL: Record<keyof Draft, keyof typeof C.el> = { names: "names", event_date: "date", event_time: "time", ceremony: "ceremony", reception: "reception", message: "message" };

function CreatePage() {
  const { lang } = useI18n();
  const { type } = Route.useSearch();
  const kind: Kind = KINDS.includes(type as Kind) ? (type as Kind) : "wedding";
  const k = KIND_COPY[kind][lang];
  const c = { ...C[lang], title: k.title, ceremony: k.ceremony, reception: k.reception, names: NAMES_LABEL[kind][lang] };
  const h = { ...HOME_COPY[lang], ph: k.ph, head: k.head, rsvp: k.rsvp };
  const [d, setD] = useState<Draft>(EMPTY_DRAFT);
  const [ask, setAsk] = useState(false);
  const [email, setEmail] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [tplOpen, setTplOpen] = useState(false);
  const [fullTplOpen, setFullTplOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME[kind]);
  const [state, setState] = useState<"" | "sending" | "sent" | "err">("");

  useEffect(() => { setD(loadDraft() ?? EMPTY_DRAFT); track("saw_preview"); }, []);
  useEffect(() => {
    const saved = loadDraftTheme();
    setTheme(isThemeId(saved) && THEMES_BY_KIND[kind].includes(saved) ? saved : DEFAULT_THEME[kind]);
    setTplOpen(false);
  }, [kind]);
  const pickTheme = (id: ThemeId) => { setTheme(id); saveDraftTheme(id); };
  const set = (k: keyof Draft, v: string) => setD((p) => { const n = { ...p, [k]: v }; saveDraft(n); return n; });
  const applyFullTemplate = (tpl: InvitationTemplate) => {
    set("message", tpl.body.slice(0, 600));
    setFullTplOpen(false);
  };

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    saveDraft(d);
    track("gave_email");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/space`, data: signupMeta(marketing, "create", kind) },
    });
    setState(error ? "err" : "sent");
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
          <div className="mt-6 space-y-4">
            {FIELDS.map(({ k, type }) => (
              <label key={k} className="block">
                <span className="text-sm text-muted-foreground">{c[LABEL[k]]}</span>
                <input type={type} value={d[k]} maxLength={k === "message" ? 300 : 120} onChange={(e) => set(k, e.target.value)}
                  placeholder={k === "names" ? h.ph : ""}
                  className="mt-1 h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-gold" />
                {k === "message" && (
                  <span className="mt-2 block">
                    <button type="button" onClick={(e) => { e.preventDefault(); setFullTplOpen(true); }}
                      className="min-h-10 rounded-full border border-gold/50 px-4 text-sm text-gold hover:bg-gold/10">{TPL_BTN[lang]}</button>
                  </span>
                )}
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{c.saved}</p>
        </section>
        <PhonePreview d={d} placeholder={h.ph} headline={h.head} rsvp={h.rsvp} theme={theme} />
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-md">
          {!ask ? (
            <button type="button" className="btn-gold min-h-14 w-full text-base" onClick={() => { setAsk(true); track("clicked_send"); }}>{c.send}</button>
          ) : state === "sent" ? (
            <p className="text-center text-sm" role="status">{c.sent}</p>
          ) : (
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
