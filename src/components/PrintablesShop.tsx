import { useEffect, useState } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { QRCodeSVG } from "qrcode.react";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { PAYEE, paypalUrl } from "@/lib/payee";
import { PaymentBadges } from "@/components/PaymentBadges";
import { createPrintableOrder, getPrintableAvailability, listMyPrintableOrders } from "@/lib/printables.functions";
import { supabase } from "@/integrations/supabase/client";
import { canSell, filesFor, PRINTABLE_NAMES, PRINTABLE_PRICES, PRINTABLE_PRODUCTS, PRINTABLES_COPY, type PrintableProduct } from "@/lib/printables";

type Avail = { planner: boolean; guestbook: boolean };
type Order = Awaited<ReturnType<typeof listMyPrintableOrders>>[number];

/** Loaded by the /printables route loader so buy buttons are correct in the first HTML. */
export const printableAvailabilityOptions = queryOptions({
  queryKey: ["printables", "availability"],
  queryFn: (): Promise<Avail> => getPrintableAvailability().catch(() => ({ planner: false, guestbook: false })),
});

export function PrintablesShop() {
  const { lang } = useI18n();
  const c = PRINTABLES_COPY[lang];
  const { session } = useSession();
  const { data: avail } = useSuspenseQuery(printableAvailabilityOptions);
  const [buying, setBuying] = useState<PrintableProduct | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const loadMine = useServerFn(listMyPrintableOrders);
  const refresh = () => { if (session) loadMine().then(setOrders).catch(() => undefined); };
  useEffect(refresh, [session?.user.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
    <h1 className="font-display text-4xl leading-tight text-foreground md:text-5xl">{c.title}</h1>
    <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{c.intro}</p>
    <div className="mt-10 grid gap-6 md:grid-cols-3">
      {PRINTABLE_PRODUCTS.map((p) => {
        const ok = canSell(p, avail);
        return <article key={p} className="card-elegant flex flex-col p-6">
          <h2 className="font-display text-2xl text-foreground">{PRINTABLE_NAMES[p]}</h2>
          <p className="mt-1 font-display text-3xl text-gold">{PRINTABLE_PRICES[p]}€</p>
          <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">{p === "bundle" ? "2 × " : ""}{c.pages}</p>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground/90">{c.desc[p]}</p>
          <button type="button" disabled={!ok} onClick={() => setBuying(p)} className="btn-gold mt-5 min-h-12 px-6 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50">{ok ? `${c.buy} · ${PRINTABLE_PRICES[p]}€` : c.unavailable}</button>
        </article>;
      })}
    </div>
    <p className="mt-6 max-w-3xl text-sm text-muted-foreground">{c.exception}</p>
    {session && <section className="card-elegant mt-12 p-6" id="downloads">
      <h2 className="font-display text-2xl text-foreground">{c.mine}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{c.where}</p>
      {orders.length > 0 && <ul className="mt-4 space-y-3">{orders.map((o) => <OrderRow key={o.id} o={o} />)}</ul>}
    </section>}
    {buying && <BuyDialog product={buying} onClose={() => { setBuying(null); refresh(); }} />}
  </div>;
}

function OrderRow({ o }: { o: Order }) {
  const { lang } = useI18n();
  const c = PRINTABLES_COPY[lang];
  const [err, setErr] = useState(false);
  const product = o.product as PrintableProduct;
  const downloadFile = async (f: "planner" | "guestbook") => {
    setErr(false);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) { setErr(true); return; }
      const res = await fetch(`/api/printables/download?orderId=${encodeURIComponent(o.id)}&file=${encodeURIComponent(f)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) { setErr(true); return; }
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `${f}-kalesma.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
    } catch { setErr(true); }
  };
  return <li className="border-t pt-3 text-sm">
    <strong>{PRINTABLE_NAMES[product]}</strong> · {o.amount}€ · {new Date(o.created_at).toLocaleDateString()}
    {o.status === "paid" ? <span className="mt-2 flex flex-wrap gap-2">{filesFor(product).map((f) => <button key={f} type="button" className="min-h-11 rounded-[var(--radius)] border border-gold px-4 text-xs uppercase tracking-[0.15em]"
      onClick={() => { void downloadFile(f); }}>{c.download}: {PRINTABLE_NAMES[f]}</button>)}</span>
      : <span className="block text-muted-foreground">{c.pending}</span>}
    {err && <span role="alert" className="block text-xs text-destructive">{c.fail}</span>}
  </li>;
}

function BuyDialog({ product, onClose }: { product: PrintableProduct; onClose: () => void }) {
  const { lang } = useI18n();
  const c = PRINTABLES_COPY[lang];
  const { session } = useSession();
  const create = useServerFn(createPrintableOrder);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error" | "consent">("idle");
  const amount = PRINTABLE_PRICES[product]; // display only; the server sets the price
  const ref = `KALESMA PDF ${product.toUpperCase()} ${session?.user.email ?? ""}`.trim();
  const epc = ["BCD", "002", "1", "SCT", "", PAYEE.name, PAYEE.iban, `EUR${amount.toFixed(2)}`, "", "", ref].join("\n");
  const row = (k: string, v: string) => <div className="flex items-center justify-between gap-3 border-b py-2 text-sm"><span className="text-muted-foreground">{k}</span><span className="break-all text-right font-medium">{v}</span></div>;
  return <div role="dialog" aria-modal="true" aria-label={PRINTABLE_NAMES[product]} className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/60 p-4" onClick={onClose}>
    <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[var(--radius)] bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
      <h3 className="font-display text-2xl text-foreground">{PRINTABLE_NAMES[product]} · {amount}€</h3>
      {!session ? <Link to="/auth" search={{ next: "/printables" }} className="btn-gold mt-5 flex min-h-12 items-center justify-center px-4 text-sm">{c.signIn}</Link>
      : state === "sent" ? <p role="status" className="mt-4 text-sm text-foreground">{c.sent}</p>
      : <>
        <label className="mt-4 flex items-start gap-3 rounded-lg border p-3 text-sm">
          <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => { setConsent(e.target.checked); if (state === "consent") setState("idle"); }} required />
          <span>{c.consent}</span>
        </label>
        {consent && <>
          <div className="my-4 flex justify-center rounded bg-card p-3"><QRCodeSVG value={epc} size={160} /></div>
          {row("IBAN", PAYEE.iban)}{row("IRIS", PAYEE.iris)}{row(lang === "el" ? "Δικαιούχος" : lang === "it" ? "Beneficiario" : "Beneficiary", PAYEE.name)}{row(lang === "el" ? "Αιτιολογία" : lang === "it" ? "Causale" : "Reference", ref)}
          <a href={paypalUrl(amount)} target="_blank" rel="noreferrer" className="mt-3 flex min-h-12 items-center justify-center rounded-[var(--radius)] border px-4 text-sm">PayPal · {amount}€</a>
          <PaymentBadges label={lang === "el" ? "Τρόποι πληρωμής" : lang === "it" ? "Metodi di pagamento" : "Payment methods"} />
        </>}
        <button type="button" disabled={state === "busy"} className="mt-5 min-h-12 w-full rounded-[var(--radius)] bg-navy px-4 text-sm uppercase tracking-[0.15em] text-primary-foreground disabled:opacity-60"
          onClick={async () => {
            if (!consent) { setState("consent"); return; }
            setState("busy");
            const r = await create({ data: { product, consent: true, lang } }).catch(() => ({ error: "failed" as const }));
            setState("id" in r ? "sent" : "error");
          }}>{c.paid}</button>
        {state === "consent" && <p role="alert" className="mt-2 text-center text-xs text-destructive">{c.consentNeeded}</p>}
        {state === "error" && <p role="alert" className="mt-2 text-center text-xs text-destructive">{c.fail}</p>}
      </>}
      <button type="button" onClick={onClose} className="mt-3 w-full text-xs uppercase tracking-[0.15em] text-muted-foreground">{c.close}</button>
    </div>
  </div>;
}
