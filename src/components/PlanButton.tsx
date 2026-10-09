import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useSession } from "@/lib/auth";
import { openPlanCheckout } from "@/lib/paddle";
import { useI18n } from "@/lib/i18n";

const failCopy = {
  el: "Η πληρωμή δεν άνοιξε. Δοκιμάστε ξανά.",
  en: "Checkout could not open. Please try again.",
  it: "Impossibile aprire il pagamento. Riprova.",
} as const;

/** Free plan → sign up. Paid plans → card checkout for signed-in users, otherwise sign in first. */
export function PlanButton({ plan, early, label, className }: { plan: "free" | "standard" | "premium"; early: boolean; label: string; className: string }) {
  const { session } = useSession();
  const { lang } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  if (plan === "free" || !session) {
    return <Link to="/auth" search={{ plan }} className={className}>{label}</Link>;
  }
  const priceId = `${plan}_${early ? "early" : "regular"}`;
  return (
    <>
      <button
        type="button"
        disabled={busy}
        className={`${className} disabled:opacity-60`}
        onClick={async () => {
          setBusy(true);
          setError(false);
          try {
            await openPlanCheckout({
              priceId,
              userId: session.user.id,
              email: session.user.email ?? undefined,
              successUrl: `${window.location.origin}/?checkout=success#pricing`,
            });
          } catch (e) {
            console.error(e);
            setError(true);
          } finally {
            setBusy(false);
          }
        }}
      >
        {label}
      </button>
      {error && <p role="alert" className="mt-2 text-center text-xs text-destructive">{failCopy[lang]}</p>}
    </>
  );
}
