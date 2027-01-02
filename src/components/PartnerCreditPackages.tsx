import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { PAYEE, paypalUrl } from "@/lib/payee";
import { createPartnerOrder } from "@/lib/partner-b2b.functions";
import { PARTNER_PACKAGES, PARTNER_PAYMENT_METHODS, type PartnerPackageKey, type PartnerPaymentMethod } from "@/lib/partner-b2b";


const COPY = {
  el: {
    title: "Πακέτα Συνεργασίας & Μεταπώλησης B2B για Επαγγελματίες Εκδηλώσεων",
    sub: "Προσφέρετε στους πελάτες σας το πλήρες πακέτο Premium (αξίας 119€) με το δικό σας brand (White-Label) και έκπτωση χονδρικής έως 50%.",
    bullets: ["Τα credits δεν λήγουν ποτέ", "Πλήρες Premium: RSVP, Seating Plan, QR Check-in, Live Photo Stream", "White-Label branding με το δικό σας όνομα"],
    events: "Premium Εκδηλώσεις", per: "€ / εκδήλωση", order: "Παραγγελία Πακέτου",
    badge: "Πιο Δημοφιλές", saving: { starter: "Όφελος 200€", pro: "Όφελος 795€", agency: "Έκπτωση 50%" },
    loginDesc: "Για να γίνει η παραγγελία και να μπουν τα credits στον λογαριασμό σας, συνδεθείτε ή φτιάξτε δωρεάν λογαριασμό.", login: "Σύνδεση / Εγγραφή",
    doneTitle: "Η παραγγελία καταχωρήθηκε", doneDesc: "Τα credits ενεργοποιούνται μόλις επιβεβαιώσουμε την πληρωμή.",
    amount: "Ποσό", payee: "Δικαιούχος", iris: "IRIS (κινητό)", paypal: "Πληρωμή με PayPal", ref: "Αιτιολογία", invoice: "Το τιμολόγιο εκδίδεται στα στοιχεία που δηλώσατε.", close: "Κλείσιμο",
    formDesc: "Συμπληρώστε τα στοιχεία τιμολόγησης.", company: "Επωνυμία Επιχείρησης", afm: "ΑΦΜ", doy: "ΔΟΥ", email: "Email λογαριασμού", phone: "Τηλέφωνο", method: "Τρόπος Πληρωμής",
    methods: { IRIS: "IRIS", "Bank Transfer": "Τραπεζική Κατάθεση", PayPal: "PayPal" }, submit: "Υποβολή Παραγγελίας", sending: "Αποστολή…",
    errors: { INVALID_AFM: "Το ΑΦΜ πρέπει να έχει 9 ψηφία.", INVALID_EMAIL: "Το email δεν είναι έγκυρο.", INVALID_FIELDS: "Συμπληρώστε όλα τα πεδία.", other: "Δεν αποθηκεύτηκε η παραγγελία. Δοκιμάστε ξανά ή γράψτε μας στο WhatsApp." },
  },
  en: {
    title: "B2B Partnership & Resale Packages for Event Professionals",
    sub: "Offer your clients the full Premium package (worth €119) under your own brand (White-Label) with a wholesale discount of up to 50%.",
    bullets: ["Credits never expire", "Full Premium: RSVP, Seating Plan, QR Check-in, Live Photo Stream", "White-Label branding with your own name"],
    events: "Premium events", per: "€ / event", order: "Order this package",
    badge: "Most popular", saving: { starter: "Save €200", pro: "Save €795", agency: "50% off" },
    loginDesc: "To place the order and receive the credits on your account, sign in or create a free account.", login: "Sign in / Sign up",
    doneTitle: "Your order has been recorded", doneDesc: "Credits are activated as soon as we confirm your payment.",
    amount: "Amount", payee: "Beneficiary", iris: "IRIS (mobile)", paypal: "Pay with PayPal", ref: "Reference", invoice: "The invoice is issued to the details you entered.", close: "Close",
    formDesc: "Enter your invoicing details.", company: "Company name", afm: "VAT number (AFM)", doy: "Tax office (DOY)", email: "Account email", phone: "Phone", method: "Payment method",
    methods: { IRIS: "IRIS", "Bank Transfer": "Bank transfer", PayPal: "PayPal" }, submit: "Submit order", sending: "Sending…",
    errors: { INVALID_AFM: "The VAT number must have 9 digits.", INVALID_EMAIL: "The email is not valid.", INVALID_FIELDS: "Please fill in all fields.", other: "The order was not saved. Try again or message us on WhatsApp." },
  },
  it: {
    title: "Pacchetti di Collaborazione e Rivendita B2B per Professionisti degli Eventi",
    sub: "Offrite ai vostri clienti il pacchetto Premium completo (valore 119€) con il vostro marchio (White-Label) e uno sconto all'ingrosso fino al 50%.",
    bullets: ["I crediti non scadono mai", "Premium completo: RSVP, Seating Plan, QR Check-in, Live Photo Stream", "Branding White-Label con il vostro nome"],
    events: "eventi Premium", per: "€ / evento", order: "Ordina il pacchetto",
    badge: "Il più scelto", saving: { starter: "Risparmi 200€", pro: "Risparmi 795€", agency: "Sconto 50%" },
    loginDesc: "Per effettuare l'ordine e ricevere i crediti sul vostro account, accedete o create un account gratuito.", login: "Accedi / Registrati",
    doneTitle: "Ordine registrato", doneDesc: "I crediti vengono attivati non appena confermiamo il pagamento.",
    amount: "Importo", payee: "Beneficiario", iris: "IRIS (cellulare)", paypal: "Paga con PayPal", ref: "Causale", invoice: "La fattura viene emessa con i dati indicati.", close: "Chiudi",
    formDesc: "Inserite i dati di fatturazione.", company: "Ragione sociale", afm: "Partita IVA (AFM)", doy: "Ufficio fiscale (DOY)", email: "Email dell'account", phone: "Telefono", method: "Metodo di pagamento",
    methods: { IRIS: "IRIS", "Bank Transfer": "Bonifico bancario", PayPal: "PayPal" }, submit: "Invia ordine", sending: "Invio…",
    errors: { INVALID_AFM: "La partita IVA deve avere 9 cifre.", INVALID_EMAIL: "L'email non è valida.", INVALID_FIELDS: "Compilate tutti i campi.", other: "L'ordine non è stato salvato. Riprovate o scriveteci su WhatsApp." },
  },
} as const;
const fmt = (n: number) => n.toLocaleString("el-GR");

/** B2B wholesale credit packages with order modal. Manual payment (IRIS / bank / PayPal), confirmed by the admin. */
export function PartnerCreditPackages() {
  const { session } = useSession();
  const { lang } = useI18n();
  const c = COPY[lang];
  const orderFn = useServerFn(createPartnerOrder);
  const [selected, setSelected] = useState<PartnerPackageKey | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ amount: number; packageName: string; method: PartnerPaymentMethod } | null>(null);
  const [f, setF] = useState({ company: "", afm: "", doy: "", email: "", phone: "", method: "IRIS" as PartnerPaymentMethod });
  const pkg = PARTNER_PACKAGES.find((p) => p.key === selected) ?? null;

  const close = () => { setSelected(null); setDone(null); setError(""); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pkg) return;
    setBusy(true); setError("");
    try {
      const r = await orderFn({ data: { packageKey: pkg.key, company: f.company, afm: f.afm, doy: f.doy, email: f.email, phone: f.phone, method: f.method } });
      setDone({ amount: r.amount, packageName: r.packageName, method: f.method });
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      setError((c.errors as Record<string, string>)[code] ?? c.errors.other);
    } finally { setBusy(false); }
  };
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  return (
    <section id="b2b" className="px-5 py-14">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center font-display text-3xl sm:text-4xl">{c.title}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">{c.sub}</p>
        <ul className="mx-auto mt-6 grid max-w-3xl gap-2 text-sm sm:grid-cols-3">
          {c.bullets.map((t) => (
            <li key={t} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{t}</li>
          ))}
        </ul>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PARTNER_PACKAGES.map((p) => (
            <div key={p.key} className={`relative flex flex-col rounded-2xl border bg-card p-6 text-center ${p.badge ? "border-gold shadow-md" : ""}`}>
              {p.badge && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-foreground">{c.badge}</span>}
              <h3 className="font-display text-2xl">{p.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.credits} {c.events}</p>
              <p className="mt-4 font-display text-5xl">{fmt(p.price)}€</p>
              <p className="mt-2 text-sm">{p.perEvent}{c.per} — {c.saving[p.key]}</p>
              <Button className="btn-gold mt-6 min-h-12" onClick={() => { setSelected(p.key); setDone(null); setError(""); }}>{c.order}</Button>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={!!pkg} onOpenChange={(o) => { if (!o) close(); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          {pkg && !session ? (
            <>
              <DialogHeader><DialogTitle>{pkg.name}</DialogTitle><DialogDescription>{c.loginDesc}</DialogDescription></DialogHeader>
              <Button asChild className="btn-gold min-h-12"><Link to="/auth">{c.login}</Link></Button>
            </>
          ) : pkg && done ? (
            <>
              <DialogHeader><DialogTitle>{c.doneTitle}</DialogTitle><DialogDescription>{done.packageName} — {fmt(done.amount)}€. {c.doneDesc}</DialogDescription></DialogHeader>
              <div className="space-y-2 rounded-lg border bg-muted/40 p-4 text-sm">
                <p><strong>{c.amount}:</strong> {fmt(done.amount)}€</p>
                <p><strong>{c.payee}:</strong> {PAYEE.name}</p>
                {done.method === "IRIS" && <p><strong>{c.iris}:</strong> {PAYEE.iris}</p>}
                {done.method === "Bank Transfer" && <p><strong>IBAN:</strong> <span className="font-mono">{PAYEE.iban}</span></p>}
                {done.method === "PayPal" && <p><a className="underline" href={paypalUrl(done.amount)} target="_blank" rel="noopener noreferrer">{c.paypal} ({fmt(done.amount)}€)</a></p>}
                <p><strong>{c.ref}:</strong> Kalesma B2B — {f.company}</p>
              </div>
              <p className="text-xs text-muted-foreground">{c.invoice}</p>
              <Button variant="outline" onClick={close}>{c.close}</Button>
            </>
          ) : pkg ? (
            <form onSubmit={submit} className="space-y-3">
              <DialogHeader><DialogTitle>{pkg.name} — {fmt(pkg.price)}€</DialogTitle><DialogDescription>{pkg.credits} {c.events}. {c.formDesc}</DialogDescription></DialogHeader>
              <div><Label htmlFor="b2b-company">{c.company}</Label><Input id="b2b-company" required maxLength={120} value={f.company} onChange={set("company")} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label htmlFor="b2b-afm">{c.afm}</Label><Input id="b2b-afm" required inputMode="numeric" pattern="\d{9}" maxLength={9} value={f.afm} onChange={set("afm")} /></div>
                <div><Label htmlFor="b2b-doy">{c.doy}</Label><Input id="b2b-doy" required maxLength={80} value={f.doy} onChange={set("doy")} /></div>
              </div>
              <div><Label htmlFor="b2b-email">{c.email}</Label><Input id="b2b-email" type="email" required maxLength={160} value={f.email} onChange={set("email")} /></div>
              <div><Label htmlFor="b2b-phone">{c.phone}</Label><Input id="b2b-phone" type="tel" required maxLength={30} value={f.phone} onChange={set("phone")} /></div>
              <div>
                <Label htmlFor="b2b-method">{c.method}</Label>
                <select id="b2b-method" className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm" value={f.method} onChange={set("method")}>
                  {PARTNER_PAYMENT_METHODS.map((m) => <option key={m} value={m}>{c.methods[m]}</option>)}
                </select>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={busy} className="btn-gold min-h-12 w-full">{busy ? c.sending : c.submit}</Button>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
