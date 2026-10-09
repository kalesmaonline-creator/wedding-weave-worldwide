import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n, type Lang } from "@/lib/i18n";
import { answerQuoteRequest, listQuoteRequests, type QuoteRow, type QuoteStatus } from "@/lib/quotes.functions";
import { requestsCopy } from "@/routes/_authenticated.requests";

const copy = {
  el: { title: "Αιτήματα προσφορών ζευγαριών", hint: "Απαντήστε εκ μέρους του επαγγελματία. Τα στοιχεία επικοινωνίας μένουν κρυφά έως την κράτηση.", reply: "Απάντηση", amount: "Ποσό προσφοράς (€)", send: "Αποστολή απάντησης", none: "Δεν υπάρχουν αιτήματα.", unavailable: "Διαθέσιμο μετά την ενεργοποίηση.", close: "Κλείσιμο" },
  en: { title: "Couple quote requests", hint: "Reply on behalf of the professional. Contact details stay hidden until booking.", reply: "Reply", amount: "Offer amount (€)", send: "Send reply", none: "No requests yet.", unavailable: "Available after activation.", close: "Close" },
  it: { title: "Richieste di preventivo", hint: "Rispondi per conto del professionista. I contatti restano nascosti fino alla prenotazione.", reply: "Risposta", amount: "Importo offerta (€)", send: "Invia risposta", none: "Nessuna richiesta.", unavailable: "Disponibile dopo l'attivazione.", close: "Chiudi" },
} satisfies Record<Lang, Record<string, string>>;

export function AdminQuotes() {
  const { lang } = useI18n();
  const c = copy[lang];
  const listFn = useServerFn(listQuoteRequests);
  const q = useQuery({ queryKey: ["quotes", "all"], queryFn: () => listFn({ data: { scope: "all" } }), retry: false });
  return (
    <section className="mt-10 rounded-[var(--radius)] border bg-card p-5 shadow-soft">
      <h2 className="font-serif text-2xl text-foreground">{c.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{c.hint}</p>
      {q.isError ? <p className="mt-4 text-sm text-muted-foreground">{c.unavailable}</p>
        : (q.data ?? []).length === 0 ? <p className="mt-4 text-sm text-muted-foreground">{c.none}</p>
        : <ul className="mt-4 space-y-4">{q.data!.map((r) => <AdminQuote key={r.id} r={r} />)}</ul>}
    </section>
  );
}

function AdminQuote({ r }: { r: QuoteRow }) {
  const { lang } = useI18n();
  const c = copy[lang];
  const s = requestsCopy[lang];
  const answerFn = useServerFn(answerQuoteRequest);
  const qc = useQueryClient();
  const [reply, setReply] = useState(r.reply ?? "");
  const [amount, setAmount] = useState(r.offer_amount?.toString() ?? "");
  const save = async (status: QuoteStatus) => {
    await answerFn({ data: { id: r.id, reply, offerAmount: amount ? Number(amount) : null, status } });
    qc.invalidateQueries({ queryKey: ["quotes"] });
  };
  return (
    <li className="rounded-md border p-4 text-sm">
      <div className="flex flex-wrap justify-between gap-2"><strong className="text-foreground">{r.vendor_name}</strong><span className="text-gold">{s.status[r.status]}</span></div>
      <p className="mt-1 text-xs text-muted-foreground">{r.kind === "quote" ? s.quote : s.booking}{r.event_date ? ` · ${r.event_date}` : ""}{r.guests ? ` · ${r.guests}` : ""}</p>
      <p className="mt-2 whitespace-pre-wrap text-foreground">{r.message}</p>
      <label className="mt-3 block text-xs text-muted-foreground">{c.reply}<textarea rows={3} maxLength={4000} value={reply} onChange={(e) => setReply(e.target.value)} className="input-elegant mt-1" /></label>
      <label className="mt-2 block text-xs text-muted-foreground">{c.amount}<input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className="input-elegant mt-1" /></label>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" disabled={!reply.trim()} onClick={() => save("answered")}>{c.send}</Button>
        <Button size="sm" variant="outline" onClick={() => save("closed")}>{c.close}</Button>
      </div>
    </li>
  );
}
