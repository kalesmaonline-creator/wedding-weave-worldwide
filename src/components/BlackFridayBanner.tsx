import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { SEASON_OFFER } from "@/lib/coupons";
import { useI18n } from "@/lib/i18n";

const COPY = {
  el: { region: "Προσφορά έναρξης σεζόν 2027", live: "Έναρξη σεζόν 2027: −20% στο Premium (95,20€ αντί 119€) έως 31 Ιανουαρίου με τον κωδικό", cta: "Δείτε τα πακέτα" },
  en: { region: "2027 Season Launch Offer", live: "2027 Season Launch: 20% off Premium (€95.20 instead of €119) until 31 January with code", cta: "See the plans" },
  it: { region: "Offerta avvio stagione 2027", live: "Avvio stagione 2027: −20% sul Premium (95,20€ invece di 119€) fino al 31 gennaio con il codice", cta: "Vedi i pacchetti" },
} as const;

/**
 * Real, dated offer strip. It exists only until the end of the offer window; the coupon behind it
 * is checked on the server (src/lib/coupons.ts), so the banner never promises a code the checkout rejects.
 * The date check runs after hydration so server and browser markup always match.
 */
export function BlackFridayBanner() {
  const { lang } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const now = Date.now();
    const from = new Date(SEASON_OFFER.from).getTime();
    const until = new Date(SEASON_OFFER.until).getTime();
    setVisible(now >= from && now < until);
  }, []);

  if (!visible) return null;
  const c = COPY[lang];
  return (
    <div role="region" aria-label={c.region} className="bg-[var(--navy)] px-4 py-2 text-center text-sm text-[var(--primary-foreground)]">
      <span>{c.live} </span>
      <strong className="font-mono tracking-wider">{SEASON_OFFER.code}</strong>
      <span aria-hidden="true"> · </span>
      <Link to="/" hash="pricing" className="underline">{c.cta}</Link>
    </div>
  );
}
