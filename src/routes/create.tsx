import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/site";
import { PhonePreview } from "@/components/PhonePreview";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, type Lang } from "@/lib/i18n";
import { EMPTY_DRAFT, loadDraft, saveDraft, track, type Draft } from "@/lib/draft";
import { HOME_COPY } from "./index";

export const Route = createFileRoute("/create")({
  head: () => ({
    meta: [
      { title: "Φτιάξτε το προσκλητήριό σας — Kalesma" },
      { name: "description", content: "Συμπληρώστε τα στοιχεία σας και δείτε ζωντανά το ψηφιακό προσκλητήριο. Χωρίς πιστωτική κάρτα · Δωρεάν έναρξη." },
      { property: "og:title", content: "Φτιάξτε το προσκλητήριό σας — Kalesma" },
      { property: "og:description", content: "Ζωντανή προεπισκόπηση. Χωρίς πιστωτική κάρτα · Δωρεάν έναρξη." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CreatePage,
});

const C = {
  el: { title: "Το προσκλητήριό σας", names: "Ονόματα", date: "Ημερομηνία", time: "Ώρα", ceremony: "Εκκλησία / Τελετή", reception: "Δεξίωση", message: "Μήνυμα", saved: "Αποθηκεύεται αυτόματα σε αυτή τη συσκευή.", send: "Αποθήκευση & Αποστολή", email: "Το email σας", emailHint: "Σας στέλνουμε σύνδεσμο εισόδου. Χωρίς κωδικό.", sendLink: "Στείλτε μου τον σύνδεσμο", sent: "Ελέγξτε το email σας και πατήστε τον σύνδεσμο. Το προσκλητήριο θα σας περιμένει.", err: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.", back: "Πίσω" },
  en: { title: "Your invitation", names: "Names", date: "Date", time: "Time", ceremony: "Church / Ceremony", reception: "Reception", message: "Message", saved: "Saved automatically on this device.", send: "Save & Send", email: "Your email", emailHint: "We'll email you a sign-in link. No password.", sendLink: "Send me the link", sent: "Check your email and tap the link. Your invitation will be waiting.", err: "Something went wrong. Please try again.", back: "Back" },
  it: { title: "La tua partecipazione", names: "Nomi", date: "Data", time: "Ora", ceremony: "Chiesa / Cerimonia", reception: "Ricevimento", message: "Messaggio", saved: "Salvata automaticamente su questo dispositivo.", send: "Salva e invia", email: "La tua email", emailHint: "Ti inviamo un link di accesso. Senza password.", sendLink: "Inviami il link", sent: "Controlla la tua email e tocca il link. La partecipazione ti aspetta.", err: "Qualcosa è andato storto. Riprova.", back: "Indietro" },
} satisfies Record<Lang, Record<string, string>>;

const FIELDS: { k: keyof Draft; type: string }[] = [
  { k: "names", type: "text" }, { k: "event_date", type: "date" }, { k: "event_time", type: "time" },
  { k: "ceremony", type: "text" }, { k: "reception", type: "text" }, { k: "message", type: "text" },
];
const LABEL: Record<keyof Draft, keyof typeof C.el> = { names: "names", event_date: "date", event_time: "time", ceremony: "ceremony", reception: "reception", message: "message" };

function CreatePage() {
  const { lang } = useI18n();
  const c = C[lang];
  const h = HOME_COPY[lang];
  const [d, setD] = useState<Draft>(EMPTY_DRAFT);
  const [ask, setAsk] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"" | "sending" | "sent" | "err">("");

  useEffect(() => { setD(loadDraft() ?? EMPTY_DRAFT); track("saw_preview"); }, []);
  const set = (k: keyof Draft, v: string) => setD((p) => { const n = { ...p, [k]: v }; saveDraft(n); return n; });

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    saveDraft(d);
    track("gave_email");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/space` },
    });
    setState(error ? "err" : "sent");
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Logo tagline={false} />
        <Link to="/" className="flex min-h-12 items-center px-3 text-sm">{c.back}</Link>
      </header>
      <main className="mx-auto grid max-w-5xl gap-10 px-5 pb-28 pt-4 md:grid-cols-2">
        <section>
          <h1 className="font-display text-3xl">{c.title}</h1>
          <div className="mt-6 space-y-4">
            {FIELDS.map(({ k, type }) => (
              <label key={k} className="block">
                <span className="text-sm text-muted-foreground">{c[LABEL[k]]}</span>
                <input type={type} value={d[k]} maxLength={k === "message" ? 300 : 120} onChange={(e) => set(k, e.target.value)}
                  placeholder={k === "names" ? h.ph : ""}
                  className="mt-1 h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-gold" />
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{c.saved}</p>
        </section>
        <PhonePreview d={d} placeholder={h.ph} headline={h.head} rsvp={h.rsvp} />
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
              <button type="submit" disabled={state === "sending"} className="btn-gold min-h-12 w-full">{c.sendLink}</button>
              <p className="text-center text-xs text-muted-foreground">{state === "err" ? c.err : c.emailHint}</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
