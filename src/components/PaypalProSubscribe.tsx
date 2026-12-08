import { useEffect, useRef, useState } from "react";
import { trackFunnel } from "@/lib/posthog";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

// Public identifiers (safe in the browser). The subscription is activated by the admin after the payment is confirmed in PayPal.
const CLIENT_ID = "BAAPdXKIC7f_1Kfi7dcN1WKekEg6ScC5Gx9pTNMzlbUupnvdbI_qQs497CK8a0sR367chuXVKw0XTEc6UQ";
const PLAN_ID = "P-8MD64619NU039290TNMLONQA"; // Kalesma PRO, 19 EUR / month
const NS = "paypalSub";

type Buttons = { render: (el: HTMLElement) => Promise<void>; close?: () => void };
type Sdk = { Buttons: (o: {
  style: Record<string, string>;
  createSubscription: (d: unknown, a: { subscription: { create: (p: { plan_id: string; custom_id?: string }) => Promise<string> } }) => Promise<string>;
  onApprove: (d: { subscriptionID?: string | null }) => void;
  onError: () => void;
}) => Buttons };

const copy = {
  el: { title: "Μηνιαία συνδρομή με PayPal", note: "Ανανεώνεται κάθε μήνα και ακυρώνεται όποτε θέλετε από το PayPal. Το PRO ενεργοποιείται μόλις επιβεβαιώσουμε την πληρωμή.", ok: "Η συνδρομή καταχωρήθηκε. Θα ενεργοποιήσουμε το PRO μόλις επιβεβαιωθεί. Κωδικός: ", err: "Δεν φορτώθηκε το PayPal. Χρησιμοποιήστε μία από τις άλλες επιλογές." },
  en: { title: "Monthly subscription with PayPal", note: "Renews every month and you can cancel any time in PayPal. PRO is activated as soon as we confirm the payment.", ok: "Subscription received. We will activate PRO once it is confirmed. Reference: ", err: "PayPal did not load. Please use one of the other options." },
  it: { title: "Abbonamento mensile con PayPal", note: "Si rinnova ogni mese e si annulla in qualsiasi momento da PayPal. PRO si attiva appena confermiamo il pagamento.", ok: "Abbonamento registrato. Attiveremo PRO appena confermato. Riferimento: ", err: "PayPal non si è caricato. Usate una delle altre opzioni." },
} as const;

function loadSdk(): Promise<Sdk> {
  const w = window as unknown as Record<string, Sdk | undefined>;
  const ready = w[NS];
  if (ready) return Promise.resolve(ready);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://www.paypal.com/sdk/js?client-id=${CLIENT_ID}&vault=true&intent=subscription`;
    s.setAttribute("data-namespace", NS);
    s.async = true;
    s.onload = () => { const sdk = w[NS]; if (sdk) resolve(sdk); else reject(new Error("paypal")); };
    s.onerror = () => reject(new Error("paypal"));
    document.head.appendChild(s);
  });
}

export function PaypalProSubscribe() {
  const { lang } = useI18n();
  const { session } = useSession();
  const c = copy[lang];
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "error">("idle");
  const [done, setDone] = useState<string | null>(null);
  const uid = session?.user.id;

  useEffect(() => {
    let buttons: Buttons | undefined;
    let cancelled = false;
    loadSdk().then((sdk) => {
      if (cancelled || !box.current) return;
      buttons = sdk.Buttons({
        style: { shape: "rect", color: "gold", layout: "vertical", label: "subscribe" },
        createSubscription: (_d, a) => { trackFunnel("funnel_checkout_started", { plan: "pro", price: 19, method: "paypal_subscription" }); return a.subscription.create({ plan_id: PLAN_ID, ...(uid ? { custom_id: uid } : {}) }); },
        onApprove: (d) => { setDone(d.subscriptionID ?? "—"); trackFunnel("funnel_payment_confirmed", { plan: "pro", price: 19, method: "paypal_subscription", status: "approved_by_payer_pending_activation" }); },
        onError: () => setState("error"),
      });
      void buttons.render(box.current);
    }).catch(() => { if (!cancelled) setState("error"); });
    return () => { cancelled = true; try { buttons?.close?.(); } catch { /* ignore */ } };
  }, [uid]);

  return <div className="mt-4 border-t border-[var(--border)] pt-4">
    <h3 className="text-sm font-medium text-[var(--navy)]">{c.title}</h3>
    {done ? <p role="status" className="mt-2 text-sm text-foreground">{c.ok}<strong>{done}</strong></p> : <div ref={box} className="mt-3 max-w-sm" />}
    {state === "error" && <p role="alert" className="mt-2 text-xs text-destructive">{c.err}</p>}
    <p className="mt-2 text-xs text-[var(--muted-foreground)]">{c.note}</p>
  </div>;
}
