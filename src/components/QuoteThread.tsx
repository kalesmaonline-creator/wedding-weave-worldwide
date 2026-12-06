import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/lib/i18n";
import { describeDetails } from "@/lib/quote-questions";
import { getQuoteContact, postQuoteMessage, type QuoteMessage, type QuoteStatus } from "@/lib/quotes.functions";

export const quoteUi = {
  el: {
    couple: "Ζευγάρι", vendor: "Επαγγελματίας", you: "Εσείς", admin: "Kalesma", offerLabel: "Προσφορά",
    details: "Στοιχεία αιτήματος", thread: "Συζήτηση",
    waitingVendor: "Αναμένεται απάντηση από τον επαγγελματία.", waitingYou: "Ο επαγγελματίας περιμένει την απάντησή σας.",
    waitingCouple: "Αναμένεται απάντηση από το ζευγάρι.", vendorWaitsYou: "Νέο αίτημα: απαντήστε με ερώτηση ή προσφορά.",
    replyPh: "Η απάντησή σας…", questionPh: "Ερώτηση / διευκρίνιση προς το ζευγάρι…", send: "Αποστολή", sending: "Αποστολή…",
    replyTitle: "Απάντηση στον επαγγελματία", questionTitle: "Ερώτηση / Διευκρίνιση προς το ζευγάρι",
    noContact: "Μην γράφετε τηλέφωνα, email ή συνδέσμους. Τα στοιχεία επικοινωνίας ξεκλειδώνουν μόλις το ζευγάρι αποδεχτεί την προσφορά.",
    blocked: "Το μήνυμα περιέχει τηλέφωνο, email ή σύνδεσμο. Αφαιρέστε το: τα στοιχεία ανοίγουν μετά την αποδοχή προσφοράς.",
    failed: "Δεν στάλθηκε. Δοκιμάστε ξανά.", contactTitle: "Στοιχεία επικοινωνίας (ξεκλειδώθηκαν μετά την αποδοχή)",
    name: "Όνομα", email: "Email", phone: "Τηλέφωνο", none: "—",
  },
  en: {
    couple: "Couple", vendor: "Professional", you: "You", admin: "Kalesma", offerLabel: "Offer",
    details: "Request details", thread: "Conversation",
    waitingVendor: "Waiting for the professional's reply.", waitingYou: "The professional is waiting for your reply.",
    waitingCouple: "Waiting for the couple's reply.", vendorWaitsYou: "New request: reply with a question or an offer.",
    replyPh: "Your reply…", questionPh: "Question / clarification for the couple…", send: "Send", sending: "Sending…",
    replyTitle: "Reply to the professional", questionTitle: "Question / clarification for the couple",
    noContact: "Please do not write phone numbers, emails or links. Contact details unlock as soon as the couple accepts the offer.",
    blocked: "The message contains a phone number, email or link. Please remove it: details unlock after the offer is accepted.",
    failed: "Not sent. Please try again.", contactTitle: "Contact details (unlocked after acceptance)",
    name: "Name", email: "Email", phone: "Phone", none: "—",
  },
  it: {
    couple: "Coppia", vendor: "Professionista", you: "Voi", admin: "Kalesma", offerLabel: "Offerta",
    details: "Dettagli della richiesta", thread: "Conversazione",
    waitingVendor: "In attesa della risposta del professionista.", waitingYou: "Il professionista attende la vostra risposta.",
    waitingCouple: "In attesa della risposta della coppia.", vendorWaitsYou: "Nuova richiesta: rispondete con una domanda o un'offerta.",
    replyPh: "La vostra risposta…", questionPh: "Domanda / chiarimento per la coppia…", send: "Invia", sending: "Invio…",
    replyTitle: "Risposta al professionista", questionTitle: "Domanda / chiarimento per la coppia",
    noContact: "Non scrivete telefoni, email o link. I contatti si sbloccano quando la coppia accetta l'offerta.",
    blocked: "Il messaggio contiene telefono, email o link. Rimuovetelo: i dati si sbloccano dopo l'accettazione.",
    failed: "Non inviato. Riprovate.", contactTitle: "Contatti (sbloccati dopo l'accettazione)",
    name: "Nome", email: "Email", phone: "Telefono", none: "—",
  },
} as const;

export function RequestDetails({ details, lang }: { details: Record<string, string> | null | undefined; lang: Lang }) {
  const rows = describeDetails(details, lang);
  if (!rows.length) return null;
  return <dl className="mt-3 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">{rows.map((r) => <div key={r.label}><dt className="text-xs text-muted-foreground">{r.label}</dt><dd className="text-foreground">{r.value}</dd></div>)}</dl>;
}

export function QuoteThread({ messages, mine, lang }: { messages: QuoteMessage[] | undefined; mine: "couple" | "vendor"; lang: Lang }) {
  const c = quoteUi[lang];
  if (!messages?.length) return null;
  return <ul className="mt-4 space-y-2" aria-label={c.thread}>{messages.map((m) => (
    <li key={m.id} className={`rounded-md p-3 text-sm ${m.sender === mine ? "bg-gold/10" : "bg-muted"}`}>
      <p className="text-xs text-muted-foreground">{m.sender === mine ? c.you : m.sender === "admin" ? c.admin : m.sender === "vendor" ? c.vendor : c.couple}</p>
      <p className="mt-1 whitespace-pre-wrap text-foreground">{m.body}</p>
      {m.kind === "offer" && m.offer_amount !== null && <p className="mt-1 font-medium text-foreground">{c.offerLabel}: {Number(m.offer_amount).toLocaleString(lang)} €</p>}
    </li>
  ))}</ul>;
}

/** Reply / question box. Used by the couple ("Απάντηση στον επαγγελματία") and the professional ("Ερώτηση / Διευκρίνιση"). */
export function MessageBox({ id, role, lang }: { id: string; role: "couple" | "vendor"; lang: Lang }) {
  const c = quoteUi[lang];
  const post = useServerFn(postQuoteMessage);
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "blocked" | "error">("idle");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setState("busy");
    try {
      await post({ data: { id, body, kind: role === "vendor" ? "question" : "message" } });
      setBody(""); setState("idle");
      qc.invalidateQueries({ queryKey: ["quotes"] });
    } catch (err) {
      setState(err instanceof Error && err.message.includes("CONTACT_NOT_ALLOWED") ? "blocked" : "error");
    }
  };
  return <form onSubmit={submit} className="mt-4 space-y-2">
    <label className="block text-sm font-medium text-foreground">{role === "vendor" ? c.questionTitle : c.replyTitle}
      <textarea required maxLength={2000} rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder={role === "vendor" ? c.questionPh : c.replyPh} className="input-elegant mt-1 font-normal" />
    </label>
    <p className="text-xs text-muted-foreground">{c.noContact}</p>
    {state === "blocked" && <p role="alert" className="text-sm text-destructive">{c.blocked}</p>}
    {state === "error" && <p role="alert" className="text-sm text-destructive">{c.failed}</p>}
    <Button type="submit" variant="outline" disabled={state === "busy"}>{state === "busy" ? c.sending : c.send}</Button>
  </form>;
}

/** Shown only for accepted requests; the server refuses to return contacts before that. */
export function ContactCard({ id, status, lang }: { id: string; status: QuoteStatus; lang: Lang }) {
  const c = quoteUi[lang];
  const fn = useServerFn(getQuoteContact);
  const q = useQuery({ queryKey: ["quotes", "contact", id], queryFn: () => fn({ data: { id } }), enabled: status === "accepted", retry: false });
  if (status !== "accepted" || !q.data) return null;
  return <div className="mt-4 rounded-md border border-gold/50 p-3 text-sm">
    <p className="font-medium text-foreground">{c.contactTitle}</p>
    <p className="mt-1 text-foreground">{c.name}: {q.data.name ?? c.none}</p>
    <p className="text-foreground">{c.email}: {q.data.email ?? c.none}</p>
    {q.data.phone !== null && <p className="text-foreground">{c.phone}: {q.data.phone || c.none}</p>}
  </div>;
}
