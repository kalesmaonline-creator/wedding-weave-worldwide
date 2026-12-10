import { findCoupon } from "@/lib/coupons";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { requestIrisPayment, redeemPromoCode } from "@/lib/admin.functions";
import { isCardPaymentAvailable } from "@/lib/stripe";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { PaymentBadges } from "@/components/PaymentBadges";
import { PAYEE, paypalUrl } from "@/lib/payee";
import { trackMeta } from "@/lib/meta-pixel";
import { trackFunnel } from "@/lib/posthog";
import { TrustBadges } from "@/components/TrustBadges";
import { ADDON_FALLBACK, LPS_SALES_ENABLED, PHOTO_STREAM_COPY } from "@/lib/addons";

const copy = {
  el: { title: "Πληρωμή με IRIS ή κατάθεση", amount: "Ποσό", name: "Δικαιούχος", iris: "IRIS (κινητό)", ref: "Αιτιολογία", scan: "Σκανάρετε με την εφαρμογή της τράπεζάς σας ή πληρώστε μέσω IRIS στο κινητό.", paid: "Έκανα την πληρωμή", sent: "Ευχαριστούμε! Το πακέτο θα ενεργοποιηθεί μόλις επιβεβαιωθεί η πληρωμή.", close: "Κλείσιμο", copy: "Αντιγραφή", fail: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.", partner: "Κουπόνι ή κωδικός συνεργάτη (προαιρετικό)", couponLate: "Έχετε ήδη αίτημα πληρωμής με κλειδωμένη τιμή, οπότε ο κωδικός δεν εφαρμόστηκε. Γράψτε μας στο WhatsApp και θα τον εφαρμόσουμε.", vipOk: "Ο κωδικός VIP30 ενεργοποιήθηκε! Το Premium είναι δικό σας δωρεάν (0€), κερδίζετε 20% για κάθε ζευγάρι και 30% της προμήθειάς μας για κάθε επαγγελματία που συστήνετε. Ο κωδικός συνεργάτη σας: ", vipFull: "Οι 30 θέσεις του VIP30 έχουν καλυφθεί.", discount: "Έκπτωση {percent}% με τον κωδικό! Τελικό ποσό: ", badCode: "Ο κωδικός συνεργάτη δεν είναι έγκυρος. Ελέγξτε τον ή αφήστε το πεδίο κενό.", card: "Πληρωμή με κάρτα", cardNote: "Άμεση ενεργοποίηση με ασφαλή πληρωμή κάρτας.", or: "ή", back: "← Πίσω στις επιλογές πληρωμής", fb: "Η γνώμη σας για την πλατφόρμα (απαιτείται για το δώρο VIP30)", fbShort: "Γράψτε τουλάχιστον 20 χαρακτήρες με τη γνώμη σας.", guestEmail: "Το email σας (για να βρούμε την πληρωμή σας)", guestNote: "Αφού πληρώσετε, συνδεθείτε με το ίδιο email για να ενεργοποιηθεί το πακέτο.", guestBtn: "Πλήρωσα · Ενεργοποίηση πακέτου", cardSignIn: "Σύνδεση για πληρωμή με κάρτα", cardGuestNote: "Συνδεθείτε πρώτα για ασφαλή πληρωμή. Θα επιστρέψετε στις τιμές." },
  en: { title: "Pay with IRIS or bank transfer", amount: "Amount", name: "Beneficiary", iris: "IRIS (mobile)", ref: "Reference", scan: "Scan with your banking app or pay via IRIS to the mobile number.", paid: "I have paid", sent: "Thank you! Your plan will be activated once the payment is confirmed.", close: "Close", copy: "Copy", fail: "Something went wrong. Please try again.", partner: "Coupon or partner code (optional)", couponLate: "You already have a payment request with a locked price, so the code was not applied. Message us on WhatsApp and we will apply it.", vipOk: "VIP30 activated! Premium is yours for free (0€), you earn 20% for every couple and 30% of our commission for every professional you refer. Your partner code: ", vipFull: "All 30 VIP30 spots have been taken.", discount: "{percent}% off with your code! Final amount: ", badCode: "This partner code is not valid. Check it or leave the field empty.", card: "Pay by card", cardNote: "Instant activation with secure card payment.", or: "or", back: "← Back to payment options", fb: "Your feedback on the platform (required for the VIP30 giveaway)", fbShort: "Please write at least 20 characters of feedback.", guestEmail: "Your email (so we can match your payment)", guestNote: "After paying, sign in with the same email to activate your plan.", guestBtn: "I have paid · Activate plan", cardSignIn: "Sign in to pay by card", cardGuestNote: "Sign in first for a secure payment. You will return to pricing." },
  it: { title: "Paga con IRIS o bonifico", amount: "Importo", name: "Beneficiario", iris: "IRIS (cellulare)", ref: "Causale", scan: "Scansiona con l'app della tua banca o paga tramite IRIS al numero di cellulare.", paid: "Ho pagato", sent: "Grazie! Il pacchetto sarà attivato appena confermato il pagamento.", close: "Chiudi", copy: "Copia", fail: "Qualcosa è andato storto. Riprova.", partner: "Coupon o codice partner (facoltativo)", couponLate: "Hai già una richiesta di pagamento con prezzo bloccato, quindi il codice non è stato applicato. Scrivici su WhatsApp e lo applicheremo.", vipOk: "VIP30 attivato! Premium è tuo gratis (0€), guadagni il 20% per ogni coppia e il 30% della nostra commissione per ogni professionista segnalato. Il tuo codice partner: ", vipFull: "I 30 posti VIP30 sono esauriti.", discount: "Sconto {percent}% con il codice! Importo finale: ", badCode: "Il codice partner non è valido. Controllalo o lascia il campo vuoto.", card: "Paga con carta", cardNote: "Attivazione immediata con pagamento sicuro con carta.", or: "oppure", back: "← Torna alle opzioni di pagamento", fb: "Il tuo parere sulla piattaforma (richiesto per il regalo VIP30)", fbShort: "Scrivi almeno 20 caratteri di feedback.", guestEmail: "La tua email (per abbinare il pagamento)", guestNote: "Dopo il pagamento, accedi con la stessa email per attivare il pacchetto.", guestBtn: "Ho pagato · Attiva il pacchetto", cardSignIn: "Accedi per pagare con carta", cardGuestNote: "Accedi prima per un pagamento sicuro. Tornerai ai prezzi." },
} as const;

/** Free plan → sign up. Paid plans → card checkout (when configured) or IRIS / bank transfer confirmed manually by the admin. */
export function PlanButton({ plan, early, label, className, amount }: { plan: "free" | "standard" | "premium"; early: boolean; label: string; className: string; amount?: number | undefined }) {
  const { session } = useSession();
  const { lang } = useI18n();
  const c = copy[lang];
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error" | "badcode" | "vip" | "vipfull" | "fbshort">("idle");
  const [cardOpen, setCardOpen] = useState(false);
  const cardAvailable = isCardPaymentAvailable();
  const [partnerCode, setPartnerCode] = useState("");
  const [vipCode, setVipCode] = useState("");
  const [feedback, setFeedback] = useState("");
  const isGiveaway = /^VIP30-[A-Z0-9]{6}$/.test(partnerCode.trim());
  const isVip = partnerCode.trim() === "VIP30" || isGiveaway;
  const [appliedPercent, setAppliedPercent] = useState<number | null>(null);
  const [finalAmount, setFinalAmount] = useState<number | null>(null);
  const [couponLate, setCouponLate] = useState(false);
  const [bump, setBump] = useState(false);
  const [guestEmail, setGuestEmail] = useState("");

  if (plan === "free") {
    return <Link to="/auth" search={{ plan }} className={className}>{label}</Link>;
  }
  void early;
  const bumpOffered = !!session && LPS_SALES_ENABLED && plan === "standard";
  const lps = PHOTO_STREAM_COPY[lang];
  // Display only: the server locks the real amounts.
  const shownAmount = amount === undefined ? undefined : amount + (bumpOffered && bump ? ADDON_FALLBACK.bump : 0);
  const ref = `KALESMA ${plan.toUpperCase()} ${session?.user.email ?? guestEmail.trim()}`.trim();
  const epc = ["BCD", "002", "1", "SCT", "", PAYEE.name, PAYEE.iban, shownAmount ? `EUR${shownAmount.toFixed(2)}` : "", "", "", ref].join("\n");
  const row = (k: string, v: string) => (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] py-2 text-sm">
      <span className="text-[var(--muted-foreground)]">{k}</span>
      <button type="button" onClick={() => navigator.clipboard?.writeText(v)} title={c.copy} className="text-right font-medium text-[var(--navy)] break-all">{v}</button>
    </div>
  );

  return (
    <>
      <button type="button" className={className} onClick={() => { setOpen(true); setCardOpen(false); setState("idle"); trackFunnel("funnel_plan_clicked", { plan: plan === "standard" ? "basic" : plan, price: amount, signed_in: !!session }); }}>{label}</button>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--navy)]/60 p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-h-[92vh] max-w-md overflow-y-auto rounded-[var(--radius)] bg-[var(--background)] p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            {cardOpen ? (
              <>
                <h3 className="mb-4 font-serif text-2xl text-[var(--navy)]">{c.card}</h3>
                <StripeEmbeddedCheckout plan={plan} />
                <button type="button" onClick={() => setCardOpen(false)} className="mt-4 w-full text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.back}</button>
              </>
            ) : (<>
            <h3 className="font-serif text-2xl text-[var(--navy)]">{c.title}</h3>
            {cardAvailable && session ? (
              <>
                <button
                  type="button"
                  className="mt-4 w-full rounded-[var(--radius)] bg-gold px-4 py-3 text-sm uppercase tracking-[0.15em] text-[var(--navy)]"
                  onClick={() => { setCardOpen(true); trackFunnel("funnel_checkout_started", { plan: plan === "standard" ? "basic" : plan, price: shownAmount, method: "card" }); }}
                >{c.card}</button>
                <p className="mt-1 text-center text-xs text-[var(--muted-foreground)]">{c.cardNote}</p>
                <p className="my-3 text-center text-xs uppercase tracking-[0.2em] text-[var(--muted-foreground)]">{c.or}</p>
              </>
            ) : cardAvailable ? (
              <>
                <Link
                  to="/auth"
                  search={{ plan, next: "/#pricing" }}
                  className="mt-4 flex min-h-12 w-full items-center justify-center rounded-[var(--radius)] bg-gold px-4 py-3 text-center text-sm uppercase tracking-[0.15em] text-[var(--navy)]"
                >{c.cardSignIn}</Link>
                <p className="mt-1 text-center text-xs text-[var(--muted-foreground)]">{c.cardGuestNote}</p>
                <p className="my-3 text-center text-xs uppercase tracking-[0.2em] text-[var(--muted-foreground)]">{c.or}</p>
              </>
            ) : null}
            <div className="my-4 flex justify-center rounded bg-[var(--card)] p-3"><QRCodeSVG value={epc} size={180} /></div>
            <p className="mb-3 text-center text-xs text-[var(--muted-foreground)]">{c.scan}</p>
            {shownAmount !== undefined && row(c.amount, `${shownAmount}€`)}
            {row(c.name, PAYEE.name)}
            {row("IBAN", PAYEE.iban)}
            {row(c.iris, PAYEE.iris)}
            {row(c.ref, ref)}
            {state !== "vip" && (finalAmount ?? shownAmount) !== undefined && (
              <Button asChild variant="outline" className="mt-3 min-h-12 w-full whitespace-normal text-center">
                <a href={paypalUrl((finalAmount ?? shownAmount) as number)} target="_blank" rel="noreferrer" onClick={() => trackFunnel("funnel_checkout_started", { plan: plan === "standard" ? "basic" : plan, price: finalAmount ?? shownAmount, method: "paypal" })}>
                  {lang === "el" ? "Πληρωμή με PayPal" : lang === "it" ? "Paga con PayPal" : "Pay with PayPal"} · {(finalAmount ?? shownAmount)}€
                </a>
              </Button>
            )}
            {state !== "vip" && (finalAmount ?? shownAmount) !== undefined && (
              <div className="mt-2">
                <PaymentBadges label={lang === "el" ? "Τρόποι πληρωμής" : lang === "it" ? "Metodi di pagamento" : "Payment methods"} />
                <p className="mt-2 text-center text-xs text-[var(--muted-foreground)]">
                  {lang === "el" ? "Στο PayPal μπορείτε να πληρώσετε με κάρτα χωρίς λογαριασμό PayPal." : lang === "it" ? "Con PayPal potete pagare con carta senza un account PayPal." : "With PayPal you can pay by card without a PayPal account."}
                </p>
              </div>
            )}
            {bumpOffered && state !== "sent" && state !== "vip" && (
              <label className="mt-4 flex items-start gap-3 rounded-lg border border-[var(--border)] p-3 text-sm">
                <input type="checkbox" className="mt-1" checked={bump} onChange={(e) => setBump(e.target.checked)} />
                <span><strong className="text-[var(--navy)]">{lps.bump.replace("{price}", `${ADDON_FALLBACK.bump}€`)}</strong><span className="block text-xs text-[var(--muted-foreground)]">{lps.bumpSub}</span></span>
              </label>
            )}
            {!session && (
              <>
                <label className="mt-4 block text-sm">
                  <span className="text-[var(--muted-foreground)]">{c.guestEmail}</span>
                  <input type="email" value={guestEmail} maxLength={120} autoComplete="email" onChange={(e) => setGuestEmail(e.target.value)}
                    className="mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus:border-gold" />
                </label>
                <p className="mt-3 text-center text-xs text-[var(--muted-foreground)]">{c.guestNote}</p>
                <Link to="/auth" search={{ plan }} className="mt-4 flex min-h-12 w-full items-center justify-center rounded-[var(--radius)] bg-[var(--navy)] px-4 py-3 text-center text-sm uppercase tracking-[0.15em] text-[var(--primary-foreground)]">{c.guestBtn}</Link>
              </>
            )}
            {session && state !== "sent" && state !== "vip" && (
              <label className="mt-4 block text-sm">
                <span className="text-[var(--muted-foreground)]">{c.partner}</span>
                <input value={partnerCode} maxLength={20} autoCapitalize="characters" autoComplete="off"
                  onChange={(e) => { setPartnerCode(e.target.value.toUpperCase()); if (state === "badcode") setState("idle"); }}
                  className="mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-base uppercase outline-none focus:border-gold" />
              </label>
            )}
            {isGiveaway && state !== "vip" && (
              <label className="mt-3 block text-sm">
                <span className="text-[var(--muted-foreground)]">{c.fb}</span>
                <textarea value={feedback} maxLength={2000} rows={3} onChange={(e) => setFeedback(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-input bg-background p-3 text-base outline-none focus:border-gold" />
              </label>
            )}
            {state === "vip" ? (
              <p role="status" className="mt-4 rounded-lg border border-gold bg-[var(--card)] p-3 text-center text-sm text-[var(--navy)]">{c.vipOk}<strong>{vipCode}</strong></p>
            ) : state === "sent" ? (
              <p className="mt-4 text-center text-sm text-[var(--navy)]">
                {finalAmount !== null && shownAmount !== undefined && finalAmount < shownAmount && <strong className="mb-1 block">{appliedPercent !== null ? c.discount.replace("{percent}", String(appliedPercent)) : `${c.amount}: `}{finalAmount}€</strong>}
                {couponLate && <span className="mb-1 block text-xs text-[var(--muted-foreground)]">{c.couponLate}</span>}
                {c.sent}
              </p>
            ) : !session ? null : (
              <button
                type="button"
                disabled={state === "busy"}
                className="mt-5 w-full rounded-[var(--radius)] bg-[var(--navy)] px-4 py-3 text-sm uppercase tracking-[0.15em] text-[var(--primary-foreground)] disabled:opacity-60"
                onClick={async () => {
                  setState("busy");
                  if (isVip) {
                    if (isGiveaway && feedback.trim().length < 20) { setState("fbshort"); return; }
                    try { const r = await redeemPromoCode({ data: { code: partnerCode.trim(), feedback } }); setVipCode(r.partner_code ?? ""); setState("vip"); }
                    catch (e) { setState(e instanceof Error && e.message.includes("vip30_exhausted") ? "vipfull" : e instanceof Error && /code_used|invalid_promo_code|own_code|already_vip/.test(e.message) ? "badcode" : "error"); }
                    return;
                  }
                  try { const r = await requestIrisPayment({ data: { plan, partnerCode: partnerCode.trim(), bump: bumpOffered && bump } }); setFinalAmount(r.amount); setAppliedPercent(!("couponIgnored" in r && r.couponIgnored === true) && (plan === "standard" || plan === "premium") ? Math.round((findCoupon(partnerCode, plan)?.rate ?? 0) * 100) || null : null); trackMeta("InitiateCheckout", { value: r.amount, currency: "EUR" });
                    { const pn = plan === "standard" ? "basic" : plan; const disc = shownAmount !== undefined && r.amount < shownAmount;
                      if (disc && !("couponIgnored" in r && r.couponIgnored === true)) trackFunnel("funnel_coupon_applied", { plan: pn, discount: Math.round((shownAmount - r.amount) * 100) / 100, price: r.amount });
                      trackFunnel("funnel_checkout_started", { plan: pn, price: r.amount, discount: disc ? Math.round((shownAmount - r.amount) * 100) / 100 : 0, method: "iris_bank" });
                      // The customer says they paid; the order stays pending until the admin (or a verified webhook) approves it.
                      trackFunnel("funnel_payment_confirmed", { plan: pn, price: r.amount, method: "iris_bank", status: "customer_declared_pending" }); } setCouponLate("couponIgnored" in r && r.couponIgnored === true); setState("sent"); } catch (e) { console.error(e); setState(e instanceof Error && e.message.includes("invalid_partner_code") ? "badcode" : "error"); }
                }}
              >{isVip ? "VIP30 ✓" : c.paid}</button>
            )}
            {state === "error" && <p role="alert" className="mt-2 text-center text-xs text-destructive">{c.fail}</p>}
            {state === "vipfull" && <p role="alert" className="mt-2 text-center text-xs text-destructive">{c.vipFull}</p>}
            {state === "fbshort" && <p role="alert" className="mt-2 text-center text-xs text-destructive">{c.fbShort}</p>}
            {state === "badcode" && <p role="alert" className="mt-2 text-center text-xs text-destructive">{c.badCode}</p>}
            <TrustBadges compact className="mt-4" />
            <button type="button" onClick={() => setOpen(false)} className="mt-3 w-full text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.close}</button>
            </>)}
          </div>
        </div>
      )}
    </>
  );
}
