import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { META_PIXEL_ID, loadMetaPixel, readConsent, saveConsent } from "@/lib/meta-pixel";
import { useI18n } from "@/lib/i18n";

const COPY = {
  el: { text: "Με τη συγκατάθεσή σας, χρησιμοποιούμε το Meta Pixel για να μετράμε τα αποτελέσματα των διαφημίσεών μας. Ο ιστότοπος λειτουργεί κανονικά και αν αρνηθείτε.", ok: "Αποδοχή", no: "Άρνηση", more: "Απόρρητο" },
  en: { text: "With your consent, we use the Meta Pixel to measure the results of our ads. The site works the same if you decline.", ok: "Accept", no: "Decline", more: "Privacy" },
  it: { text: "Con il tuo consenso, usiamo il Meta Pixel per misurare i risultati dei nostri annunci. Il sito funziona allo stesso modo se rifiuti.", ok: "Accetta", no: "Rifiuta", more: "Privacy" },
} as const;

/** Cookie choice for advertising measurement. Renders nothing until a pixel ID is configured. */
export function ConsentBanner() {
  const { lang } = useI18n();
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!META_PIXEL_ID) return;
    const c = readConsent();
    if (c === "granted") loadMetaPixel();
    else if (c === null) setAsk(true);
  }, []);
  if (!ask) return null;
  const c = COPY[lang];
  const choose = (v: "granted" | "denied") => { saveConsent(v); setAsk(false); if (v === "granted") loadMetaPixel(); };
  return (
    <div role="dialog" aria-label="Cookies" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 text-sm shadow-lg">
      <p className="text-[var(--navy)]">{c.text} <Link to="/privacy" className="underline">{c.more}</Link></p>
      <div className="mt-3 flex gap-3">
        <button type="button" onClick={() => choose("granted")} className="min-h-10 rounded-md bg-[var(--navy)] px-4 text-[var(--primary-foreground)]">{c.ok}</button>
        <button type="button" onClick={() => choose("denied")} className="min-h-10 rounded-md border px-4">{c.no}</button>
      </div>
    </div>
  );
}
