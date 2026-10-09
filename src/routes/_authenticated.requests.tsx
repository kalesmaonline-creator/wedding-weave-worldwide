import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { PageShell } from "@/components/site";
import { Button } from "@/components/ui/button";
import { useI18n, type Lang } from "@/lib/i18n";
import { listQuoteRequests, respondToOffer, type QuoteStatus } from "@/lib/quotes.functions";

export const requestsCopy = {
  el: { title: "Τα αιτήματά μου", sub: "Παρακολουθήστε τις προσφορές και τις απαντήσεις των επαγγελματιών.", empty: "Δεν έχετε στείλει ακόμη αίτημα.", browse: "Δείτε τον κατάλογο", reply: "Απάντηση", offer: "Προσφορά", accept: "Αποδοχή προσφοράς", decline: "Απόρριψη", waiting: "Αναμένεται απάντηση", unavailable: "Τα αιτήματα θα είναι διαθέσιμα μόλις ολοκληρωθεί η ενεργοποίηση.", status: { sent: "Στάλθηκε", answered: "Απαντήθηκε", accepted: "Αποδεκτή", declined: "Απορρίφθηκε", closed: "Έκλεισε" }, quote: "Προσφορά", booking: "Κράτηση" },
  en: { title: "My requests", sub: "Track offers and replies from professionals.", empty: "You have not sent a request yet.", browse: "Browse the directory", reply: "Reply", offer: "Offer", accept: "Accept offer", decline: "Decline", waiting: "Awaiting reply", unavailable: "Requests will be available once activation is complete.", status: { sent: "Sent", answered: "Answered", accepted: "Accepted", declined: "Declined", closed: "Closed" }, quote: "Quote", booking: "Booking" },
  it: { title: "Le mie richieste", sub: "Segui offerte e risposte dei professionisti.", empty: "Non hai ancora inviato richieste.", browse: "Esplora l'elenco", reply: "Risposta", offer: "Offerta", accept: "Accetta offerta", decline: "Rifiuta", waiting: "In attesa di risposta", unavailable: "Le richieste saranno disponibili al termine dell'attivazione.", status: { sent: "Inviata", answered: "Risposta ricevuta", accepted: "Accettata", declined: "Rifiutata", closed: "Chiusa" }, quote: "Preventivo", booking: "Prenotazione" },
} satisfies Record<Lang, { status: Record<QuoteStatus, string> } & Record<string, unknown>>;

export const Route = createFileRoute("/_authenticated/requests")({
  head: () => ({ meta: [{ title: "My requests — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: RequestsPage,
});

function RequestsPage() {
  const { lang } = useI18n();
  const c = requestsCopy[lang];
  const listFn = useServerFn(listQuoteRequests);
  const respondFn = useServerFn(respondToOffer);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["quotes", "mine"], queryFn: () => listFn({ data: { scope: "mine" } }), retry: false });
  const respond = async (id: string, accept: boolean) => {
    await respondFn({ data: { id, accept } });
    qc.invalidateQueries({ queryKey: ["quotes"] });
  };
  return (
    <PageShell>
      <section className="container mx-auto max-w-3xl px-4 py-12">
        <h1 className="font-display text-4xl text-foreground">{c.title}</h1>
        <p className="mt-2 text-muted-foreground">{c.sub}</p>
        {q.isError ? <p className="mt-8 text-sm text-muted-foreground">{c.unavailable}</p>
          : q.data && q.data.length === 0 ? <p className="mt-8 text-sm text-muted-foreground">{c.empty} <Link to="/vendors" className="text-gold underline">{c.browse}</Link></p>
          : <ul className="mt-8 space-y-4">
            {(q.data ?? []).map((r) => (
              <li key={r.id} className="rounded-lg border bg-card p-5 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-xl text-foreground">{r.vendor_name}</p>
                  <span className="rounded-full border px-3 py-1 text-xs text-gold">{c.status[r.status]}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.kind === "quote" ? c.quote : c.booking}{r.event_date ? ` · ${r.event_date}` : ""}{r.guests ? ` · ${r.guests}` : ""}</p>
                <p className="mt-3 whitespace-pre-wrap text-sm text-foreground">{r.message}</p>
                {r.reply ? (
                  <div className="mt-4 rounded-md bg-muted p-3 text-sm">
                    <p className="text-xs text-muted-foreground">{c.reply}</p>
                    <p className="mt-1 whitespace-pre-wrap text-foreground">{r.reply}</p>
                    {r.offer_amount !== null && <p className="mt-2 font-medium text-foreground">{c.offer}: {Number(r.offer_amount).toLocaleString(lang)} €</p>}
                  </div>
                ) : <p className="mt-3 text-xs text-muted-foreground">{c.waiting}</p>}
                {r.status === "answered" && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button className="bg-gold text-gold-foreground hover:bg-gold/90" onClick={() => respond(r.id, true)}>{c.accept}</Button>
                    <Button variant="outline" onClick={() => respond(r.id, false)}>{c.decline}</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>}
      </section>
    </PageShell>
  );
}
