import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PenLine, Send, UserCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitcher, Logo } from "@/components/site";
import { PhonePreview } from "@/components/PhonePreview";
import { useI18n, type Lang } from "@/lib/i18n";
import { EMPTY_DRAFT, loadDraft, saveDraft, track } from "@/lib/draft";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kalesma — Ψηφιακό προσκλητήριο γάμου σε 2 λεπτά" },
      { name: "description", content: "Φτιάξτε δωρεάν το ψηφιακό σας προσκλητήριο χωρίς εγγραφή και στείλτε το σε Viber/WhatsApp. Δείτε ποιος έρχεται με RSVP." },
      { property: "og:title", content: "Kalesma — Ψηφιακό προσκλητήριο σε 2 λεπτά" },
      { property: "og:description", content: "Χωρίς εγγραφή, χωρίς κωδικό. Αποστολή σε Viber/WhatsApp και RSVP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

export const HOME_COPY: Record<Lang, {
  how: string; login: string; title: string; ph: string; cta: string; trust: string; head: string; rsvp: string;
  steps: [string, string][]; demo: string; demoCta: string; pro: string; other: string; stepsTitle: string;
}> = {
  el: {
    how: "Πώς δουλεύει", login: "Σύνδεση", title: "Φτιάξτε το ψηφιακό σας προσκλητήριο σε 2 λεπτά", ph: "Μαρία & Νίκος",
    cta: "Δείτε το προσκλητήριό σας", trust: "Χωρίς εγγραφή · Χωρίς κωδικό · Αποστολή σε Viber/WhatsApp", head: "Παντρευόμαστε", rsvp: "Θα έρθω",
    stepsTitle: "Πώς δουλεύει",
    steps: [["Φτιάξτε", "Ονόματα, ημερομηνία, χώρος."], ["Στείλτε", "Με ένα link σε Viber ή WhatsApp."], ["Δείτε ποιος έρχεται", "Οι απαντήσεις έρχονται αυτόματα."]],
    demo: "Δείτε τι βλέπει ο καλεσμένος", demoCta: "Δοκιμάστε το δείγμα RSVP", pro: "Είστε επαγγελματίας;", other: "Άλλη εκδήλωση;",
  },
  en: {
    how: "How it works", login: "Sign in", title: "Create your digital invitation in 2 minutes", ph: "Maria & Nikos",
    cta: "See your invitation", trust: "No sign-up · No password · Send via Viber/WhatsApp", head: "We're getting married", rsvp: "I'll be there",
    stepsTitle: "How it works",
    steps: [["Create", "Names, date, venue."], ["Send", "One link via Viber or WhatsApp."], ["See who's coming", "Replies arrive automatically."]],
    demo: "See what your guests see", demoCta: "Try the sample RSVP", pro: "Are you a professional?", other: "Another event?",
  },
  it: {
    how: "Come funziona", login: "Accedi", title: "Crea la tua partecipazione digitale in 2 minuti", ph: "Maria & Nikos",
    cta: "Guarda la tua partecipazione", trust: "Senza registrazione · Senza password · Invio su Viber/WhatsApp", head: "Ci sposiamo", rsvp: "Ci sarò",
    stepsTitle: "Come funziona",
    steps: [["Crea", "Nomi, data, luogo."], ["Invia", "Un link su Viber o WhatsApp."], ["Scopri chi viene", "Le risposte arrivano da sole."]],
    demo: "Guarda cosa vedono gli ospiti", demoCta: "Prova l’RSVP di esempio", pro: "Sei un professionista?", other: "Un altro evento?",
  },
};

const ICONS = [PenLine, Send, UserCheck];

function Index() {
  const { lang } = useI18n();
  const c = HOME_COPY[lang];
  const navigate = useNavigate();
  const [names, setNames] = useState("");
  const typed = useRef(false);
  useEffect(() => { const d = loadDraft(); if (d?.names) setNames(d.names); }, []);

  const onType = (v: string) => {
    setNames(v);
    if (!typed.current && v.trim()) { typed.current = true; track("typed_names"); }
  };
  const go = () => {
    saveDraft({ ...(loadDraft() ?? EMPTY_DRAFT), names: names.trim() || c.ph });
    track("saw_preview");
    navigate({ to: "/create" });
  };

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
        <Logo tagline={false} />
        <nav className="flex items-center gap-1 text-sm font-medium">
          <a href="#how" className="flex min-h-12 items-center px-3">{c.how}</a>
          <Link to="/auth" className="flex min-h-12 items-center px-3">{c.login}</Link>
          <LanguageSwitcher />
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 pb-16 pt-8 md:grid-cols-2">
          <div>
            <h1 className="font-display text-[34px] leading-[1.1] md:text-5xl">{c.title}</h1>
            <form className="mt-8 space-y-3" onSubmit={(e) => { e.preventDefault(); go(); }}>
              <input
                value={names} onChange={(e) => onType(e.target.value)} placeholder={c.ph} aria-label={c.ph} maxLength={120}
                className="h-14 w-full rounded-xl border border-input bg-background px-4 text-lg outline-none focus:border-gold"
              />
              <button type="submit" className="btn-gold min-h-14 w-full px-6 text-base">{c.cta}</button>
            </form>
            <p className="mt-4 text-center text-sm text-muted-foreground md:text-left">{c.trust}</p>
          </div>
          <PhonePreview d={{ names }} placeholder={c.ph} headline={c.head} rsvp={c.rsvp} />
        </section>

        <section id="how" className="scroll-mt-4 bg-secondary px-5 py-16">
          <h2 className="text-center font-display text-3xl">{c.stepsTitle}</h2>
          <ol className="mx-auto mt-10 grid max-w-4xl gap-8 sm:grid-cols-3">
            {c.steps.map(([t, d], i) => {
              const Icon = ICONS[i] ?? PenLine;
              return (
                <li key={t} className="text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-background text-gold"><Icon className="h-6 w-6" /></span>
                  <p className="mt-3 font-display text-xl">{i + 1}. {t}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{d}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="px-5 py-16 text-center">
          <h2 className="font-display text-2xl">{c.demo}</h2>
          <Link to="/rsvp/$token" params={{ token: "demo-token" }} className="btn-gold mt-6 inline-flex min-h-12 items-center px-8">{c.demoCta}</Link>
        </section>
      </main>

      <footer className="border-t px-5 py-8 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Link to="/vendors" className="flex min-h-12 items-center">{c.pro}</Link>
          <Link to="/events/$type" params={{ type: "christening" }} className="flex min-h-12 items-center">{c.other}</Link>
          <Link to="/privacy" className="flex min-h-12 items-center">Privacy</Link>
          <Link to="/terms" className="flex min-h-12 items-center">Terms</Link>
        </div>
      </footer>
    </div>
  );
}
