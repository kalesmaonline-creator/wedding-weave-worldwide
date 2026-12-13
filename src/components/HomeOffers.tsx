import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/lib/i18n";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { submitChecklist } from "@/lib/customer-email.functions";
import { MARKETING_LABEL, MARKETING_HINT } from "@/lib/marketing-consent";
import { CONCIERGE, checklistCoupon, waLink } from "@/lib/concierge";
import { OFFERS_COPY } from "@/lib/home-offers-copy";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Email lead magnet: 12-month checklist + 15% coupon. */
export function ChecklistLead({ lang }: { lang: Lang }) {
  const c = OFFERS_COPY[lang].lead;
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [consent, setConsent] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const run = useServerFn(submitChecklist);
  const save = useMutation({ mutationFn: (email: string) => run({ data: { email, lang, consent } }) });
  const notices = {
    el: { failed: "Δεν αποθηκεύτηκε το email. Δοκιμάστε ξανά.", confirm: "Ελέγξτε το email σας και επιβεβαιώστε τις ενημερώσεις. Ελέγξτε και τα ανεπιθύμητα.", pending: "Ο οδηγός είναι διαθέσιμος εδώ. Δεν επιβεβαιώθηκε νέα αποστολή email· οι ενημερώσεις ξεκινούν μόνο μετά την επιβεβαίωση της διεύθυνσης." },
    en: { failed: "Your email could not be saved. Try again.", confirm: "Check your email and confirm updates. Check spam too.", pending: "Your guide is available here. No new email send was confirmed; updates start only after email confirmation." },
    it: { failed: "L’indirizzo non è stato salvato. Riprova.", confirm: "Controlla l’email e conferma gli aggiornamenti. Controlla anche lo spam.", pending: "La guida è disponibile qui. Nessun nuovo invio è stato confermato; gli aggiornamenti iniziano solo dopo la conferma dell’indirizzo." },
  }[lang];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email)) { setErr(c.invalid); return; }
    setErr(""); setBusy(true);
    try {
      const result = await save.mutateAsync(email);
      setConfirmationSent(result.confirmationSent); setDone(result.ok);
    } catch { setErr(notices.failed); }
    finally { setBusy(false); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(checklistCoupon); } catch { /* ignore */ }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="checklist" className="border-y bg-card px-5 py-12">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-center font-display text-3xl">{c.title}</h2>
        {!done ? (
          <>
            <p className="mt-3 text-center text-sm text-muted-foreground">{c.text}</p>
            <form onSubmit={submit} noValidate className="mx-auto mt-6 flex max-w-md flex-col gap-3">
              <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={c.placeholder} aria-label={c.placeholder} className="h-12 w-full rounded-lg border bg-background px-4 outline-none focus:ring-2 focus:ring-gold" />
              <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0" /><span>{MARKETING_LABEL[lang]}<small className="mt-1 block text-muted-foreground">{MARKETING_HINT[lang]}</small></span></label>
              <Button type="submit" disabled={busy} className="btn-gold min-h-12 whitespace-normal px-5">{busy ? c.busy : c.cta}</Button>
            </form>
            {err && <p className="mt-2 text-center text-sm text-red-600">{err}</p>}
          </>
        ) : (
          <div className="mt-6">
            <p role="status" className="text-center font-medium">{c.doneTitle}</p>
            {consent && <p className="mt-3 text-center text-sm">{confirmationSent ? notices.confirm : notices.pending}</p>}
            <p className="mt-1 text-center text-sm text-muted-foreground">{c.doneText}</p>
            <div className="mx-auto mt-4 flex max-w-xs items-center justify-between rounded-lg border-2 border-dashed border-gold bg-background px-4 py-3">
              <span><span className="mr-2 text-xs text-muted-foreground">{c.couponLabel}</span><span className="font-mono text-lg font-bold tracking-wider">{checklistCoupon}</span></span>
              <Button size="sm" variant="ghost" onClick={copy}>{copied ? <><Check className="mr-1 h-4 w-4" />{c.copied}</> : <><Copy className="mr-1 h-4 w-4" />{c.copy}</>}</Button>
            </div>
            <ol className="mt-6 space-y-3">
              {c.months.map(([when, what]) => (
                <li key={when} className="rounded-lg border bg-background p-3 text-sm"><strong className="block">{when}</strong><span className="text-muted-foreground">{what}</span></li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}

/** VIP Concierge: done-for-you setup. Contact happens over WhatsApp. */
export function VipConcierge({ lang }: { lang: Lang }) {
  const c = OFFERS_COPY[lang].vip;
  const price = CONCIERGE.earlyActive ? CONCIERGE.early : CONCIERGE.regular;
  return (
    <section id="concierge" className="px-5 py-12">
      <div className="mx-auto max-w-3xl rounded-2xl border border-gold/50 bg-card p-6 text-center sm:p-10">
        <p className="text-xs font-medium uppercase tracking-widest text-gold">{c.badge}</p>
        <h2 className="mt-2 font-display text-3xl">{c.title}</h2>
        <p className="mt-3 text-sm text-muted-foreground">{c.text}</p>
        <ul className="mx-auto mt-5 max-w-md space-y-2 text-left text-sm">
          {c.items.map((i) => <li key={i} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{i}</li>)}
        </ul>
        <p className="mt-6 font-display text-5xl">
          {price}€
          
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{c.left}</p>
        <Button asChild className="btn-gold mt-6 min-h-12 whitespace-normal px-6">
          <a href={waLink(c.msg)} target="_blank" rel="noopener noreferrer">{c.cta}</a>
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">{c.note}</p>
      </div>
    </section>
  );
}
