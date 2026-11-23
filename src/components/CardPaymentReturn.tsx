import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { useSession } from "@/lib/auth";
import { getStripeEnvironment, isCardPaymentAvailable } from "@/lib/stripe";
import { confirmCardPayment } from "@/utils/payments.functions";

const copy = {
  el: { paid: "Η πληρωμή ολοκληρώθηκε! Το πακέτο σας ενεργοποιήθηκε.", pending: "Η πληρωμή σας καταγράφηκε· το πακέτο θα ενεργοποιηθεί μόλις επιβεβαιωθεί.", close: "Κλείσιμο", next: "Επόμενα βήματα:", n1: "Προσθέστε καλεσμένους", n2: "Ετοιμάστε την πρόσκληση" },
  en: { paid: "Payment complete! Your package is now active.", pending: "Your payment was received; the package will activate once it is confirmed.", close: "Close", next: "Next steps:", n1: "Add your guests", n2: "Prepare your invitation" },
  it: { paid: "Pagamento completato! Il tuo pacchetto è attivo.", pending: "Pagamento ricevuto; il pacchetto si attiverà appena confermato.", close: "Chiudi", next: "Prossimi passi:", n1: "Aggiungi gli invitati", n2: "Prepara l'invito" },
} as const;

/** After card checkout returns to /?paid=card&session_id=…, confirm and show the result. */
export function CardPaymentReturn() {
  const { lang } = useI18n();
  const { session } = useSession();
  const [state, setState] = useState<"idle" | "paid" | "pending">("idle");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("paid") !== "card" || !sessionId || !session || !isCardPaymentAvailable()) return;
    let cancelled = false;
    confirmCardPayment({ data: { sessionId, environment: getStripeEnvironment() } })
      .then((r) => { if (!cancelled) setState("status" in r && r.status === "paid" ? "paid" : "pending"); })
      .catch(() => { if (!cancelled) setState("pending"); });
    return () => { cancelled = true; };
  }, [session]);

  if (state === "idle") return null;
  const c = copy[lang];
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-[110] flex items-center justify-center gap-4 border-b border-gold bg-card px-4 py-3 text-center text-sm text-foreground shadow">
      <span>{state === "paid" ? c.paid : c.pending}</span>
      {state === "paid" && (
        <span className="hidden items-center gap-3 sm:flex">
          <span className="text-muted-foreground">{c.next}</span>
          <Link to="/guests" className="underline">{c.n1}</Link>
          <Link to="/invitation" className="underline">{c.n2}</Link>
        </span>
      )}
      <button type="button" className="underline" onClick={() => { setState("idle"); window.history.replaceState(null, "", window.location.pathname); }}>{c.close}</button>
    </div>
  );
}
