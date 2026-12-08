import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { PaypalProSubscribe } from "@/components/PaypalProSubscribe";
import { PAYEE, paypalUrl } from "@/lib/payee";
import { trackFunnel } from "@/lib/posthog";
import { VENDOR_PRO_MONTH, VENDOR_PRO_YEAR } from "@/lib/vendor-pricing";
import { getMyPro, requestVendorPro, type ProPeriod } from "@/lib/vendor-pro.functions";

const copy = {
  el: { title: "Kalesma PRO", perks: "1η σειρά στον κατάλογο, σήμα επαληθευμένου και προτεραιότητα στα αιτήματα.", active: "Ενεργό έως", month: "Μηνιαίο", year: "Ετήσιο (2 μήνες δωρεάν)", buy: "Θέλω Kalesma PRO", pending: "Αναμένεται επιβεβαίωση της πληρωμής σας. Θα ενεργοποιηθεί αυτόματα μόλις την δούμε.", pay: "Πληρωμή με IRIS, κατάθεση ή PayPal", amount: "Ποσό", name: "Δικαιούχος", ref: "Αιτιολογία", paypal: "Πληρωμή με PayPal", renew: "Ανανέωση", note: "Η ενεργοποίηση γίνεται μετά την επιβεβαίωση της πληρωμής. Χωρίς συμβόλαιο.", err: "Δεν στάλθηκε. Δοκιμάστε ξανά." },
  en: { title: "Kalesma PRO", perks: "Top spot in the directory, verified badge and priority on requests.", active: "Active until", month: "Monthly", year: "Yearly (2 months free)", buy: "I want Kalesma PRO", pending: "Waiting for your payment to be confirmed. It will be activated as soon as we see it.", pay: "Pay with IRIS, bank transfer or PayPal", amount: "Amount", name: "Beneficiary", ref: "Reference", paypal: "Pay with PayPal", renew: "Renew", note: "Activation follows payment confirmation. No contract.", err: "Not sent. Please try again." },
  it: { title: "Kalesma PRO", perks: "Primo posto nell'elenco, badge verificato e priorità sulle richieste.", active: "Attivo fino al", month: "Mensile", year: "Annuale (2 mesi gratis)", buy: "Voglio Kalesma PRO", pending: "In attesa della conferma del pagamento. Verrà attivato appena lo vediamo.", pay: "Paga con IRIS, bonifico o PayPal", amount: "Importo", name: "Beneficiario", ref: "Causale", paypal: "Paga con PayPal", renew: "Rinnova", note: "L'attivazione segue la conferma del pagamento. Nessun contratto.", err: "Non inviato. Riprova." },
} as const;

export function VendorProCard() {
  const { lang } = useI18n();
  const c = copy[lang];
  const getFn = useServerFn(getMyPro);
  const reqFn = useServerFn(requestVendorPro);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["vendor-pro"], queryFn: () => getFn(), retry: false });
  const [period, setPeriod] = useState<ProPeriod>("month");
  const [order, setOrder] = useState<{ amount: number; reference: string } | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const d = q.data;
  if (!d || !d.eligible) return null;
  const start = async () => {
    setBusy(true); setError(false);
    try { setOrder(await reqFn({ data: { period } })); trackFunnel("funnel_plan_clicked", { plan: "pro", price: period === "year" ? VENDOR_PRO_YEAR : VENDOR_PRO_MONTH, period }); qc.invalidateQueries({ queryKey: ["vendor-pro"] }); } catch { setError(true); }
    setBusy(false);
  };
  const row = (k: string, v: string) => <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] py-2 text-sm"><span className="text-[var(--muted-foreground)]">{k}</span><button type="button" onClick={() => navigator.clipboard?.writeText(v)} className="break-all text-right font-medium text-[var(--navy)]">{v}</button></div>;
  const shownAmount = order?.amount ?? (period === "year" ? VENDOR_PRO_YEAR : VENDOR_PRO_MONTH);
  const showPay = order || d.pending;
  return <section className="mt-10 rounded-[var(--radius)] border border-[var(--gold)]/50 bg-[var(--card)] p-5" aria-labelledby="vendor-pro">
    <h2 id="vendor-pro" className="font-serif text-2xl text-[var(--navy)]">{c.title}</h2>
    <p className="mt-1 text-sm text-[var(--muted-foreground)]">{c.perks}</p>
    {d.active && d.proUntil && <p role="status" className="mt-3 text-sm font-medium text-[var(--navy)]">✓ {c.active} {new Date(d.proUntil).toLocaleDateString(lang)}</p>}
    {!showPay && <>
      <div className="mt-4 flex flex-wrap gap-2">{(["month", "year"] as const).map((p) => <Button key={p} type="button" variant={period === p ? "default" : "outline"} aria-pressed={period === p} onClick={() => setPeriod(p)}>{p === "month" ? `${c.month} · ${VENDOR_PRO_MONTH}€` : `${c.year} · ${VENDOR_PRO_YEAR}€`}</Button>)}</div>
      <Button type="button" disabled={busy} onClick={start} className="mt-3 bg-gold text-gold-foreground hover:bg-gold/90">{d.active ? c.renew : c.buy}</Button>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{c.err}</p>}
    </>}
    {showPay && <div className="mt-4">
      <p role="status" className="text-sm text-foreground">{c.pending}</p>
      <h3 className="mt-3 text-sm font-medium text-[var(--navy)]">{c.pay}</h3>
      {row(c.amount, `${order?.amount ?? d.pending?.amount ?? shownAmount}€`)}
      {row(c.name, PAYEE.name)}{row("IBAN", PAYEE.iban)}{row("IRIS", PAYEE.iris)}{row(c.ref, order?.reference ?? `KALESMA PRO ${d.businessName}`)}
      <Button asChild variant="outline" className="mt-3"><a href={paypalUrl(Number(order?.amount ?? d.pending?.amount ?? shownAmount))} target="_blank" rel="noopener noreferrer">{c.paypal}</a></Button>
      {Number(order?.amount ?? d.pending?.amount ?? shownAmount) === VENDOR_PRO_MONTH && <PaypalProSubscribe />}
    </div>}
    <p className="mt-3 text-xs text-[var(--muted-foreground)]">{c.note}</p>
  </section>;
}
