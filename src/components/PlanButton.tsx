import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { requestIrisPayment } from "@/lib/admin.functions";
import { PAYEE } from "@/lib/payee";
import { TrustBadges } from "@/components/TrustBadges";

const copy = {
  el: { title: "Πληρωμή με IRIS ή κατάθεση", amount: "Ποσό", name: "Δικαιούχος", iris: "IRIS (κινητό)", ref: "Αιτιολογία", scan: "Σκανάρετε με την εφαρμογή της τράπεζάς σας ή πληρώστε μέσω IRIS στο κινητό.", paid: "Έκανα την πληρωμή", sent: "Ευχαριστούμε! Το πακέτο θα ενεργοποιηθεί μόλις επιβεβαιωθεί η πληρωμή.", close: "Κλείσιμο", copy: "Αντιγραφή", fail: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.", partner: "Κωδικός συνεργάτη (προαιρετικό)", badCode: "Ο κωδικός συνεργάτη δεν είναι έγκυρος. Ελέγξτε τον ή αφήστε το πεδίο κενό." },
  en: { title: "Pay with IRIS or bank transfer", amount: "Amount", name: "Beneficiary", iris: "IRIS (mobile)", ref: "Reference", scan: "Scan with your banking app or pay via IRIS to the mobile number.", paid: "I have paid", sent: "Thank you! Your plan will be activated once the payment is confirmed.", close: "Close", copy: "Copy", fail: "Something went wrong. Please try again.", partner: "Partner code (optional)", badCode: "This partner code is not valid. Check it or leave the field empty." },
  it: { title: "Paga con IRIS o bonifico", amount: "Importo", name: "Beneficiario", iris: "IRIS (cellulare)", ref: "Causale", scan: "Scansiona con l'app della tua banca o paga tramite IRIS al numero di cellulare.", paid: "Ho pagato", sent: "Grazie! Il pacchetto sarà attivato appena confermato il pagamento.", close: "Chiudi", copy: "Copia", fail: "Qualcosa è andato storto. Riprova.", partner: "Codice partner (facoltativo)", badCode: "Il codice partner non è valido. Controllalo o lascia il campo vuoto." },
} as const;

/** Free plan → sign up. Paid plans → IRIS / bank transfer details, confirmed manually by the admin. */
export function PlanButton({ plan, early, label, className, amount }: { plan: "free" | "standard" | "premium"; early: boolean; label: string; className: string; amount?: number | undefined }) {
  const { session } = useSession();
  const { lang } = useI18n();
  const c = copy[lang];
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error" | "badcode">("idle");
  const [partnerCode, setPartnerCode] = useState("");

  if (plan === "free" || !session) {
    return <Link to="/auth" search={{ plan }} className={className}>{label}</Link>;
  }
  void early;
  const ref = `KALESMA ${plan.toUpperCase()} ${session.user.email ?? ""}`.trim();
  const epc = ["BCD", "002", "1", "SCT", "", PAYEE.name, PAYEE.iban, amount ? `EUR${amount.toFixed(2)}` : "", "", "", ref].join("\n");
  const row = (k: string, v: string) => (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] py-2 text-sm">
      <span className="text-[var(--muted-foreground)]">{k}</span>
      <button type="button" onClick={() => navigator.clipboard?.writeText(v)} title={c.copy} className="text-right font-medium text-[var(--navy)] break-all">{v}</button>
    </div>
  );

  return (
    <>
      <button type="button" className={className} onClick={() => { setOpen(true); setState("idle"); }}>{label}</button>
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--navy)]/60 p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md rounded-[var(--radius)] bg-[var(--background)] p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif text-2xl text-[var(--navy)]">{c.title}</h3>
            <div className="my-4 flex justify-center rounded bg-[var(--card)] p-3"><QRCodeSVG value={epc} size={180} /></div>
            <p className="mb-3 text-center text-xs text-[var(--muted-foreground)]">{c.scan}</p>
            {amount !== undefined && row(c.amount, `${amount}€`)}
            {row(c.name, PAYEE.name)}
            {row("IBAN", PAYEE.iban)}
            {row(c.iris, PAYEE.iris)}
            {row(c.ref, ref)}
            {state !== "sent" && (
              <label className="mt-4 block text-sm">
                <span className="text-[var(--muted-foreground)]">{c.partner}</span>
                <input value={partnerCode} maxLength={20} autoCapitalize="characters" autoComplete="off"
                  onChange={(e) => { setPartnerCode(e.target.value.toUpperCase()); if (state === "badcode") setState("idle"); }}
                  className="mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 text-base uppercase outline-none focus:border-gold" />
              </label>
            )}
            {state === "sent" ? (
              <p className="mt-4 text-center text-sm text-[var(--navy)]">{c.sent}</p>
            ) : (
              <button
                type="button"
                disabled={state === "busy"}
                className="mt-5 w-full rounded-[var(--radius)] bg-[var(--navy)] px-4 py-3 text-sm uppercase tracking-[0.15em] text-[var(--primary-foreground)] disabled:opacity-60"
                onClick={async () => {
                  setState("busy");
                  try { await requestIrisPayment({ data: { plan, partnerCode: partnerCode.trim() } }); setState("sent"); } catch (e) { console.error(e); setState(e instanceof Error && e.message.includes("invalid_partner_code") ? "badcode" : "error"); }
                }}
              >{c.paid}</button>
            )}
            {state === "error" && <p role="alert" className="mt-2 text-center text-xs text-destructive">{c.fail}</p>}
            {state === "badcode" && <p role="alert" className="mt-2 text-center text-xs text-destructive">{c.badCode}</p>}
            <TrustBadges compact className="mt-4" />
            <button type="button" onClick={() => setOpen(false)} className="mt-3 w-full text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.close}</button>
          </div>
        </div>
      )}
    </>
  );
}
