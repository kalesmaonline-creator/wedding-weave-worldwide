import { useState } from "react";
import { requestAddonPayment } from "@/lib/admin.functions";
import { ADDON_FALLBACK, LPS_SALES_ENABLED, PHOTO_STREAM_COPY } from "@/lib/addons";
import { PAYEE } from "@/lib/payee";
import { useI18n } from "@/lib/i18n";

type Product = "live_photo_stream" | "basic_lps";
const SENT = {
  el: { amount: "Ποσό", name: "Δικαιούχος", ref: "Αιτιολογία", note: "Πληρώστε με IRIS ή κατάθεση. Θα ενεργοποιηθεί μόλις επιβεβαιωθεί η πληρωμή.", fail: "Κάτι πήγε στραβά. Δοκιμάστε ξανά." },
  en: { amount: "Amount", name: "Beneficiary", ref: "Reference", note: "Pay with IRIS or bank transfer. It activates once the payment is confirmed.", fail: "Something went wrong. Please try again." },
  it: { amount: "Importo", name: "Beneficiario", ref: "Causale", note: "Paga con IRIS o bonifico. Si attiva appena confermato il pagamento.", fail: "Qualcosa è andato storto. Riprova." },
} as const;

/**
 * Upsell for the Live Photo Stream (and the Basic bundle for free accounts). Renders nothing while sales are
 * switched off (LPS_SALES_ENABLED), for Premium, or when the account already has it. The server locks the price.
 */
export function PhotoStreamOffer({ plan, hasStream, email }: { plan: "free" | "standard" | "premium"; hasStream: boolean; email: string }) {
  const { lang } = useI18n();
  const c = PHOTO_STREAM_COPY[lang];
  const t = SENT[lang];
  const [state, setState] = useState<"idle" | "busy" | "done" | "error" | "unavailable">("idle");
  const [done, setDone] = useState<{ product: Product; amount: number } | null>(null);
  if (!LPS_SALES_ENABLED || plan === "premium" || hasStream) return null;

  const buy = async (product: Product) => {
    setState("busy");
    try {
      const r = await requestAddonPayment({ data: { product } });
      setDone({ product, amount: r.amount });
      setState("done");
    } catch (e) {
      setState(e instanceof Error && e.message.includes("bundle_unavailable") ? "unavailable" : "error");
    }
  };
  const row = (k: string, v: string) => (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] py-2 text-sm"><span className="text-[var(--muted-foreground)]">{k}</span><span className="break-all text-right font-medium text-[var(--navy)]">{v}</span></div>
  );
  const btn = "mt-3 min-h-11 rounded-[var(--radius)] bg-[var(--navy)] px-5 py-2 text-sm uppercase tracking-[0.12em] text-[var(--primary-foreground)] disabled:opacity-60";

  return (
    <section className="mt-8 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5">
      <h2 className="font-serif text-2xl text-[var(--navy)]">{c.name}</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">{c.guestsLockedSub}</p>
      {state === "done" && done ? (
        <div className="mt-4">
          <p className="mb-2 text-sm text-[var(--navy)]">{t.note}</p>
          {row(t.amount, `${done.amount}€`)}{row(t.name, PAYEE.name)}{row("IBAN", PAYEE.iban)}{row("IRIS", PAYEE.iris)}{row(t.ref, `Kalesma ${done.product} ${email}`.trim())}
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap gap-3">
          <button type="button" className={btn} disabled={state === "busy"} onClick={() => void buy("live_photo_stream")}>{c.guestsBuy.replace("{price}", `${ADDON_FALLBACK.standalone}€`)}</button>
          {plan === "free" && <button type="button" className={btn} disabled={state === "busy"} onClick={() => void buy("basic_lps")}>{c.bundleTitle} · {ADDON_FALLBACK.bundle}€</button>}
        </div>
      )}
      {state === "error" && <p role="alert" className="mt-2 text-xs text-destructive">{t.fail}</p>}
      {state === "unavailable" && <p role="alert" className="mt-2 text-xs text-destructive">{c.bundleUnavailable}</p>}
    </section>
  );
}
