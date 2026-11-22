import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BLACK_FRIDAY } from "@/lib/coupons";
import { useI18n } from "@/lib/i18n";

const COPY = {
  el: { soon: "Black Friday 27–30 Νοεμβρίου: −20% στο Premium με τον κωδικό", live: "Black Friday: −20% στο Premium έως 30 Νοεμβρίου με τον κωδικό", cta: "Δείτε τα πακέτα" },
  en: { soon: "Black Friday 27–30 November: 20% off Premium with code", live: "Black Friday: 20% off Premium until 30 November with code", cta: "See the plans" },
  it: { soon: "Black Friday 27–30 novembre: −20% sul Premium con il codice", live: "Black Friday: −20% sul Premium fino al 30 novembre con il codice", cta: "Vedi i pacchetti" },
} as const;

/**
 * Real, dated offer strip. It exists only until the end of the Black Friday window; the coupon behind it
 * is checked on the server (src/lib/coupons.ts), so the banner never promises a code the checkout rejects.
 * The date check runs after hydration so server and browser markup always match.
 */
export function BlackFridayBanner() {
  const { lang } = useI18n();
  const [state, setState] = useState<"hidden" | "soon" | "live">("hidden");

  useEffect(() => {
    const now = Date.now();
    const from = new Date(BLACK_FRIDAY.from).getTime();
    const until = new Date(BLACK_FRIDAY.until).getTime();
    setState(now >= until ? "hidden" : now >= from ? "live" : "soon");
  }, []);

  if (state === "hidden") return null;
  const c = COPY[lang];
  return (
    <div role="region" aria-label="Black Friday" className="bg-[var(--navy)] px-4 py-2 text-center text-sm text-[var(--primary-foreground)]">
      <span>{state === "live" ? c.live : c.soon} </span>
      <strong className="font-mono tracking-wider">{BLACK_FRIDAY.code}</strong>
      <span aria-hidden="true"> · </span>
      <Link to="/" hash="pricing" className="underline">{c.cta}</Link>
    </div>
  );
}
