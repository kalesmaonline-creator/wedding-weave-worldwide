import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Lock } from "lucide-react";
import { PageShell } from "@/components/site";
import { Button } from "@/components/ui/button";
import { getMyPlan } from "@/lib/account.functions";
import { useI18n } from "@/lib/i18n";
import { ContactCard, MessageBox, QuoteThread, RequestDetails, quoteUi } from "@/components/QuoteThread";
import { requestsCopy } from "@/lib/quotes-copy";
import { listQuoteRequests, respondToOffer } from "@/lib/quotes.functions";


export const Route = createFileRoute("/_authenticated/requests")({
  head: () => ({ meta: [{ title: "My requests — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: RequestsPage,
});

function RequestsPage() {
  const { lang, t } = useI18n();
  const c = requestsCopy[lang];
  const u = quoteUi[lang];
  const listFn = useServerFn(listQuoteRequests);
  const respondFn = useServerFn(respondToOffer);
  const planFn = useServerFn(getMyPlan);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["quotes", "mine"], queryFn: () => listFn({ data: { scope: "mine" } }), retry: false });
  const planQ = useQuery({ queryKey: ["account", "plan"], queryFn: () => planFn(), retry: false });
  // Contacting professionals unlocks with Standard or Premium.
  const locked = Boolean(planQ.data && !planQ.data.isAdmin && planQ.data.plan === "free");
  const respond = async (id: string, accept: boolean) => {
    await respondFn({ data: { id, accept } });
    qc.invalidateQueries({ queryKey: ["quotes"] });
  };
  return (
    <PageShell>
      <section className="container mx-auto max-w-3xl px-4 py-12">
        <h1 className="font-display text-4xl text-foreground">{c.title}</h1>
        <p className="mt-2 text-muted-foreground">{c.sub}</p>
        {locked && (
          <div className="card-elegant mt-6 flex flex-col items-center p-8 text-center">
            <Lock className="h-7 w-7 text-gold" />
            <h2 className="mt-3 font-display text-2xl text-foreground">{t.upgrade.requestsTitle}</h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">{t.upgrade.requestsSub}</p>
            <Link to="/" hash="pricing" className="btn-gold mt-5 px-6 py-2.5 text-sm">{t.upgrade.cta}</Link>
          </div>
        )}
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
                <RequestDetails details={r.details} lang={lang} />
                {r.status === "clarify" && <p role="status" className="mt-3 rounded-md border border-gold/60 bg-gold/10 px-3 py-2 text-sm font-medium text-foreground">{u.waitingYou}</p>}
                <QuoteThread messages={r.messages} mine="couple" lang={lang} />
                {r.messages?.length ? null : r.reply ? (
                  <div className="mt-4 rounded-md bg-muted p-3 text-sm">
                    <p className="text-xs text-muted-foreground">{c.reply}</p>
                    <p className="mt-1 whitespace-pre-wrap text-foreground">{r.reply}</p>
                    {r.offer_amount !== null && <p className="mt-2 font-medium text-foreground">{c.offer}: {Number(r.offer_amount).toLocaleString(lang)} €</p>}
                  </div>
                ) : <p className="mt-3 text-xs text-muted-foreground">{c.waiting}</p>}
                {r.status === "sent" && r.messages?.length ? <p className="mt-3 text-xs text-muted-foreground">{u.waitingVendor}</p> : null}
                {(r.status === "sent" || r.status === "clarify" || r.status === "answered") && <MessageBox id={r.id} role="couple" lang={lang} />}
                <ContactCard id={r.id} status={r.status} lang={lang} />
                {r.status === "answered" && r.messages?.length && r.offer_amount !== null && <p className="mt-4 font-medium text-foreground">{c.offer}: {Number(r.offer_amount).toLocaleString(lang)} €</p>}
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
