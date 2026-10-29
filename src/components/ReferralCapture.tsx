import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useSession } from "@/lib/auth";
import { useI18n, type Lang } from "@/lib/i18n";
import { claimReferral, trackReferralClick } from "@/lib/referral.functions";
import { clearStoredReferral, getRefConsent, parseRefParam, readStoredReferral, setRefConsent, storeReferral } from "@/lib/referral";

const COPY: Record<Lang, { text: string; yes: string; no: string; more: string }> = {
  el: { text: "Ήρθατε από σύσταση συνεργάτη του Kalesma. Να θυμόμαστε τη σύσταση στη συσκευή σας για να πιστωθεί στον συνεργάτη αν αγοράσετε πακέτο;", yes: "Ναι, να θυμάστε", no: "Όχι", more: "Απόρρητο" },
  en: { text: "You came from a Kalesma partner's recommendation. May we remember it on your device so the partner is credited if you buy a plan?", yes: "Yes, remember", no: "No", more: "Privacy" },
  it: { text: "Sei arrivato dalla segnalazione di un partner Kalesma. Possiamo ricordarla sul tuo dispositivo per attribuire il merito al partner se acquisti un pacchetto?", yes: "Sì, ricorda", no: "No", more: "Privacy" },
};

/** Handles ?ref=CODE: counts the visit, asks once before remembering it, and attaches it to the account after sign-in. */
export function ReferralCapture() {
  const { lang } = useI18n();
  const { session, ready } = useSession();
  const track = useServerFn(trackReferralClick);
  const claim = useServerFn(claimReferral);
  const [pending, setPending] = useState<string | null>(null);
  const claimed = useRef(false);

  useEffect(() => {
    const code = parseRefParam(window.location.search);
    if (!code) return;
    track({ data: { code } }).then((r) => {
      if (!r.valid) return; // unknown, pending or suspended partner: ignore silently
      const consent = getRefConsent();
      if (consent === "yes") storeReferral(code);
      else if (consent === null) setPending(code);
    }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready || !session || claimed.current) return;
    const stored = readStoredReferral();
    if (!stored || getRefConsent() !== "yes") return;
    claimed.current = true;
    claim({ data: { code: stored.code, seenAt: stored.seenAt } })
      .then(() => clearStoredReferral())
      .catch(() => { claimed.current = false; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, session]);

  if (!pending) return null;
  const c = COPY[lang];
  const decide = (v: "yes" | "no") => { setRefConsent(v); if (v === "yes") storeReferral(pending); setPending(null); };
  return (
    <div role="dialog" aria-label={c.text} className="fixed inset-x-0 bottom-0 z-[90] border-t bg-background p-4 shadow-lg">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 text-sm sm:flex-row sm:items-center">
        <p className="flex-1 text-foreground">{c.text} <Link to="/privacy" className="text-gold underline">{c.more}</Link></p>
        <div className="flex gap-2">
          <button type="button" onClick={() => decide("yes")} className="btn-gold min-h-11 px-4">{c.yes}</button>
          <button type="button" onClick={() => decide("no")} className="min-h-11 rounded-md border px-4">{c.no}</button>
        </div>
      </div>
    </div>
  );
}
