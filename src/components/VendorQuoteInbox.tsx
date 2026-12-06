import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { ContactCard, MessageBox, QuoteThread, RequestDetails, quoteUi } from "@/components/QuoteThread";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { listVendorQuoteRequests, vendorSendOffer, type VendorQuoteRow } from "@/lib/quotes.functions";
import { requestsCopy } from "@/lib/quotes-copy";

const COMMISSION = 0.05;
const eur = (n: number, lang: string) => `${n.toLocaleString(lang, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;

const copy = {
  el: { title: "Αιτήματα ζευγαριών", none: "Δεν έχετε αιτήματα ακόμη.", offerTitle: "Τελική προσφορά", amount: "Ποσό προς το ζευγάρι (€)", note: "Σημείωση (προαιρετικά)", sendOffer: "Αποστολή προσφοράς", gross: "Χρέωση προς το ζευγάρι", fee: "Προμήθεια Kalesma (5%, μόνο σε επιβεβαιωμένη κράτηση)", net: "Καθαρό για εσάς (95%)", err: "Η προσφορά δεν στάλθηκε.", hint: "Ορίζετε ελεύθερα τη χρέωσή σας. Το ζευγάρι θα δει το ποσό και θα πατήσει «Αποδοχή προσφοράς»." },
  en: { title: "Couple requests", none: "No requests yet.", offerTitle: "Final offer", amount: "Amount for the couple (€)", note: "Note (optional)", sendOffer: "Send offer", gross: "Charge to the couple", fee: "Kalesma fee (5%, only on a confirmed booking)", net: "Net for you (95%)", err: "The offer was not sent.", hint: "You set your own price. The couple sees the amount and presses “Accept offer”." },
  it: { title: "Richieste delle coppie", none: "Nessuna richiesta.", offerTitle: "Offerta finale", amount: "Importo per la coppia (€)", note: "Nota (facoltativa)", sendOffer: "Invia offerta", gross: "Importo alla coppia", fee: "Commissione Kalesma (5%, solo su prenotazione confermata)", net: "Netto per voi (95%)", err: "Offerta non inviata.", hint: "Fissate liberamente il prezzo. La coppia vede l'importo e preme «Accetta offerta»." },
} as const;

function OfferForm({ id }: { id: string }) {
  const { lang } = useI18n();
  const c = copy[lang];
  const send = useServerFn(vendorSendOffer);
  const qc = useQueryClient();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "error" | "blocked">("idle");
  const n = Number(amount.replace(",", "."));
  const valid = Number.isFinite(n) && n > 0;
  const fee = valid ? Math.round(n * COMMISSION * 100) / 100 : 0;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setState("busy");
    try {
      await send({ data: { id, amount: n, note } });
      setAmount(""); setNote(""); setState("idle");
      qc.invalidateQueries({ queryKey: ["quotes"] });
    } catch (err) { setState(err instanceof Error && err.message.includes("CONTACT_NOT_ALLOWED") ? "blocked" : "error"); }
  };
  return <form onSubmit={submit} className="mt-4 space-y-2 rounded-md border p-3">
    <p className="text-sm font-medium text-foreground">{c.offerTitle}</p>
    <p className="text-xs text-muted-foreground">{c.hint}</p>
    <label className="block text-sm">{c.amount}<input required inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="input-elegant mt-1" /></label>
    {valid && <dl className="space-y-0.5 text-sm">
      <div className="flex justify-between gap-3"><dt>{c.gross}</dt><dd>{eur(n, lang)}</dd></div>
      <div className="flex justify-between gap-3 text-muted-foreground"><dt>{c.fee}</dt><dd>− {eur(fee, lang)}</dd></div>
      <div className="flex justify-between gap-3 font-medium"><dt>{c.net}</dt><dd>{eur(Math.round((n - fee) * 100) / 100, lang)}</dd></div>
    </dl>}
    <label className="block text-sm">{c.note}<textarea maxLength={2000} rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="input-elegant mt-1" /></label>
    {state === "blocked" && <p role="alert" className="text-sm text-destructive">{quoteUi[lang].blocked}</p>}
    {state === "error" && <p role="alert" className="text-sm text-destructive">{c.err}</p>}
    <Button type="submit" disabled={!valid || state === "busy"} className="bg-gold text-gold-foreground hover:bg-gold/90">{c.sendOffer}</Button>
  </form>;
}

export function VendorQuoteInbox() {
  const { lang } = useI18n();
  const c = copy[lang];
  const u = quoteUi[lang];
  const st = requestsCopy[lang].status;
  const fn = useServerFn(listVendorQuoteRequests);
  const q = useQuery({ queryKey: ["quotes", "vendor"], queryFn: () => fn(), retry: false });
  const rows: VendorQuoteRow[] = q.data ?? [];
  return <section aria-labelledby="vendor-requests">
    <h2 id="vendor-requests" className="mt-12 font-serif text-2xl text-[var(--navy)]">{c.title}</h2>
    <p className="mt-2 text-xs text-[var(--muted-foreground)]">{u.noContact}</p>
    {rows.length === 0 ? <p className="mt-3 text-sm text-[var(--muted-foreground)]">{c.none}</p> : <ul className="mt-4 space-y-4">
      {rows.map((r) => {
        const open = r.status === "sent" || r.status === "clarify" || r.status === "answered";
        return <li key={r.id} className="rounded-lg border bg-card p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-foreground">{r.kind === "booking" ? requestsCopy[lang].booking : requestsCopy[lang].quote} · {r.event_date ?? "—"}{r.guests ? ` · ${r.guests}` : ""}</p>
            <span className="text-xs uppercase tracking-[0.15em] text-gold">{r.status === "clarify" ? u.waitingCouple : st[r.status]}</span>
          </div>
          {r.status === "sent" && <p role="status" className="mt-2 text-sm font-medium text-foreground">{u.vendorWaitsYou}</p>}
          <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">{r.message}</p>
          <RequestDetails details={r.details} lang={lang} />
          <QuoteThread messages={r.messages} mine="vendor" lang={lang} />
          {open && <MessageBox id={r.id} role="vendor" lang={lang} />}
          {open && <OfferForm id={r.id} />}
          <ContactCard id={r.id} status={r.status} lang={lang} />
        </li>;
      })}
    </ul>}
  </section>;
}
