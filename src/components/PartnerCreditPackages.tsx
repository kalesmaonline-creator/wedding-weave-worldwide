import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/lib/auth";
import { PAYEE, paypalUrl } from "@/lib/payee";
import { createPartnerOrder } from "@/lib/partner-b2b.functions";
import { PARTNER_METHOD_LABEL, PARTNER_PACKAGES, PARTNER_PAYMENT_METHODS, type PartnerPackageKey, type PartnerPaymentMethod } from "@/lib/partner-b2b";

const ERRORS: Record<string, string> = {
  INVALID_AFM: "Το ΑΦΜ πρέπει να έχει 9 ψηφία.",
  INVALID_EMAIL: "Το email δεν είναι έγκυρο.",
  INVALID_FIELDS: "Συμπληρώστε όλα τα πεδία.",
};
const fmt = (n: number) => n.toLocaleString("el-GR");

/** B2B wholesale credit packages with order modal. Manual payment (IRIS / bank / PayPal), confirmed by the admin. */
export function PartnerCreditPackages() {
  const { session } = useSession();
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
      setError(ERRORS[code] ?? "Δεν αποθηκεύτηκε η παραγγελία. Δοκιμάστε ξανά ή γράψτε μας στο WhatsApp.");
    } finally { setBusy(false); }
  };
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  return (
    <section id="b2b" className="px-5 py-14">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center font-display text-3xl sm:text-4xl">Πακέτα Συνεργασίας &amp; Μεταπώλησης B2B για Επαγγελματίες Εκδηλώσεων</h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">Προσφέρετε στους πελάτες σας το πλήρες πακέτο Premium (αξίας 119€) με το δικό σας brand (White-Label) και έκπτωση χονδρικής έως 50%.</p>
        <ul className="mx-auto mt-6 grid max-w-3xl gap-2 text-sm sm:grid-cols-3">
          {["Τα credits δεν λήγουν ποτέ", "Πλήρες Premium: RSVP, Seating Plan, QR Check-in, Live Photo Stream", "White-Label branding με το δικό σας όνομα"].map((t) => (
            <li key={t} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{t}</li>
          ))}
        </ul>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PARTNER_PACKAGES.map((p) => (
            <div key={p.key} className={`relative flex flex-col rounded-2xl border bg-card p-6 text-center ${p.badge ? "border-gold shadow-md" : ""}`}>
              {p.badge && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-foreground">{p.badge}</span>}
              <h3 className="font-display text-2xl">{p.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.credits} Premium Εκδηλώσεις</p>
              <p className="mt-4 font-display text-5xl">{fmt(p.price)}€</p>
              <p className="mt-2 text-sm">{p.perEvent}€ / εκδήλωση — {p.saving}</p>
              <Button className="btn-gold mt-6 min-h-12" onClick={() => { setSelected(p.key); setDone(null); setError(""); }}>Παραγγελία Πακέτου</Button>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={!!pkg} onOpenChange={(o) => { if (!o) close(); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          {pkg && !session ? (
            <>
              <DialogHeader><DialogTitle>{pkg.name}</DialogTitle><DialogDescription>Για να γίνει η παραγγελία και να μπουν τα credits στον λογαριασμό σας, συνδεθείτε ή φτιάξτε δωρεάν λογαριασμό.</DialogDescription></DialogHeader>
              <Button asChild className="btn-gold min-h-12"><Link to="/auth">Σύνδεση / Εγγραφή</Link></Button>
            </>
          ) : pkg && done ? (
            <>
              <DialogHeader><DialogTitle>Η παραγγελία καταχωρήθηκε</DialogTitle><DialogDescription>{done.packageName} — {fmt(done.amount)}€. Τα credits ενεργοποιούνται μόλις επιβεβαιώσουμε την πληρωμή.</DialogDescription></DialogHeader>
              <div className="space-y-2 rounded-lg border bg-muted/40 p-4 text-sm">
                <p><strong>Ποσό:</strong> {fmt(done.amount)}€</p>
                <p><strong>Δικαιούχος:</strong> {PAYEE.name}</p>
                {done.method === "IRIS" && <p><strong>IRIS (κινητό):</strong> {PAYEE.iris}</p>}
                {done.method === "Bank Transfer" && <p><strong>IBAN:</strong> <span className="font-mono">{PAYEE.iban}</span></p>}
                {done.method === "PayPal" && <p><a className="underline" href={paypalUrl(done.amount)} target="_blank" rel="noopener noreferrer">Πληρωμή με PayPal ({fmt(done.amount)}€)</a></p>}
                <p><strong>Αιτιολογία:</strong> Kalesma B2B — {f.company}</p>
              </div>
              <p className="text-xs text-muted-foreground">Το τιμολόγιο εκδίδεται στα στοιχεία που δηλώσατε.</p>
              <Button variant="outline" onClick={close}>Κλείσιμο</Button>
            </>
          ) : pkg ? (
            <form onSubmit={submit} className="space-y-3">
              <DialogHeader><DialogTitle>{pkg.name} — {fmt(pkg.price)}€</DialogTitle><DialogDescription>{pkg.credits} Premium Εκδηλώσεις. Συμπληρώστε τα στοιχεία τιμολόγησης.</DialogDescription></DialogHeader>
              <div><Label htmlFor="b2b-company">Επωνυμία Επιχείρησης</Label><Input id="b2b-company" required maxLength={120} value={f.company} onChange={set("company")} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label htmlFor="b2b-afm">ΑΦΜ</Label><Input id="b2b-afm" required inputMode="numeric" pattern="\d{9}" maxLength={9} value={f.afm} onChange={set("afm")} /></div>
                <div><Label htmlFor="b2b-doy">ΔΟΥ</Label><Input id="b2b-doy" required maxLength={80} value={f.doy} onChange={set("doy")} /></div>
              </div>
              <div><Label htmlFor="b2b-email">Email λογαριασμού</Label><Input id="b2b-email" type="email" required maxLength={160} value={f.email} onChange={set("email")} /></div>
              <div><Label htmlFor="b2b-phone">Τηλέφωνο</Label><Input id="b2b-phone" type="tel" required maxLength={30} value={f.phone} onChange={set("phone")} /></div>
              <div>
                <Label htmlFor="b2b-method">Τρόπος Πληρωμής</Label>
                <select id="b2b-method" className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm" value={f.method} onChange={set("method")}>
                  {PARTNER_PAYMENT_METHODS.map((m) => <option key={m} value={m}>{PARTNER_METHOD_LABEL[m]}</option>)}
                </select>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={busy} className="btn-gold min-h-12 w-full">{busy ? "Αποστολή…" : "Υποβολή Παραγγελίας"}</Button>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
