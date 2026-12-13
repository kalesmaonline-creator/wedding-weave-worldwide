import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { useServerFn } from "@tanstack/react-start";
import { submitPublicVendorApplication } from "@/lib/vendor-application.functions";
import { vendorApplicationSchema } from "@/lib/vendor-application-schema";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { VENDOR_PRICING } from "@/lib/vendor-pricing";

export const Route = createFileRoute("/vendor-apply")({
  head: ({ match }) => seoHead("/vendor-apply", { lang: langFromSearch(match.search) }),
  component: VendorApplyPage,
});

const CONSENT = {
  el: "Συμφωνώ να επικοινωνήσει μαζί μου η ομάδα Kalesma για την αίτησή μου.",
  en: "I agree that the Kalesma team may contact me about my application.",
  it: "Accetto di essere contattato dal team Kalesma per la mia candidatura.",
} as const;

const PARTNER_OPT = {
  el: "Θέλω να συμμετέχω και στο πρόγραμμα συνεργατών (20% προμήθεια σε κάθε επιβεβαιωμένη πληρωμένη παραγγελία πακέτου) και αποδέχομαι τους όρους του.",
  en: "I also want to join the partner programme (20% commission on every confirmed paid package order) and accept its terms.",
  it: "Voglio partecipare anche al programma partner (20% di commissione su ogni ordine di pacchetto pagato e confermato) e ne accetto i termini.",
} as const;

const TAX = {
  el: "Δηλώνω υπεύθυνα ότι διαθέτω ενεργή έναρξη επαγγελματικής δραστηριότητας στην Εφορία (ΑΦΜ) και ευθύνομαι αποκλειστικά για την έκδοση νόμιμων παραστατικών προς τους πελάτες μου.",
  en: "I declare that I have an active business registration with the tax authority (VAT/Tax ID) and I am solely responsible for issuing legal receipts and invoices to my clients.",
  it: "Dichiaro di avere un'attività registrata presso l'autorità fiscale (Partita IVA) e di essere l'unico responsabile dell'emissione di documenti fiscali ai miei clienti.",
} as const;

function VendorApplyPage() {
  const { t, lang } = useI18n();
  const [consent, setConsent] = useState(false);
  const [taxOk, setTaxOk] = useState(false);
  const [joinPartner, setJoinPartner] = useState(false);
  const c = t.vendorApply;
  const submitApplication = useServerFn(submitPublicVendorApplication);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const toggleCat = (cat: string) =>
    setSelectedCats(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : prev.length < 5 ? [...prev, cat] : prev
    );
  const [form, setForm] = useState({
    businessName: "",
    city: "",
    description: "",
    phone: "",
    email: "",
    website: "",
    priceFrom: "",
    instagram: "",
    contact: "",
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const parsed = vendorApplicationSchema.safeParse({ ...form, categories: selectedCats, priceFrom: form.priceFrom === "" ? undefined : Number(form.priceFrom), joinPartner });
      if (!parsed.success) { setError(c.required); return; }
      const result = await submitApplication({ data: parsed.data });
      if (!result.ok) { setError(t.auth.genericErr); return; }
      setMessage(c.submitted);
    } catch {
      setError(t.auth.genericErr);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Kalesma</p>
        <h1 className="mt-3 font-serif text-4xl text-[var(--navy)]">{c.title}</h1>
        <p className="mt-2 text-[var(--muted-foreground)]">{c.sub}</p>
        <p className="mt-4 text-sm text-gold">{c.free}</p>
        <div className="mt-4 grid gap-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--secondary)] p-4 sm:grid-cols-2">
          {VENDOR_PRICING[lang].tiers.map((tier) => (
            <div key={tier.name}>
              <p className="text-xs uppercase tracking-[0.15em] text-[var(--gold)]">{tier.badge}</p>
              <p className="mt-1 font-serif text-lg text-[var(--navy)]">{tier.name} · {tier.price}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{tier.period}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">{VENDOR_PRICING[lang].commission}</p>
        <p className="mt-2 text-sm text-muted-foreground">{lang === "el" ? "Θέλετε μόνο να συστήσετε το Kalesma;" : lang === "it" ? "Vuoi solo consigliare Kalesma?" : "Only want to recommend Kalesma?"} <Link to="/partners" className="text-gold underline">{lang === "el" ? "Δείτε το πρόγραμμα συνεργατών" : lang === "it" ? "Scopri il programma partner" : "See the partner programme"}</Link></p>

        {message && (
          <p className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--secondary)] px-4 py-3 text-sm text-[var(--secondary-foreground)]">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--secondary)] px-4 py-3 text-sm text-[var(--secondary-foreground)]">
            {error}
          </p>
        )}

        {!message && <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.business}</span>
            <input required minLength={2} maxLength={120} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.city}</span>
            <input required maxLength={80} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} />
          </label>
          <div className="block sm:col-span-2">
            <span className="mb-2 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">
              {lang === "el" ? "Κατηγορία/ίες υπηρεσίας" : lang === "it" ? "Categoria/e servizio" : "Service category/ies"}
              <span className="ml-1 text-[var(--muted-foreground)] normal-case tracking-normal">
                ({lang === "el" ? "έως 5, τουλάχιστον 1" : lang === "it" ? "fino a 5, almeno 1" : "up to 5, at least 1"})
              </span>
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {t.vendors.cats.map((cat) => (
                <label key={cat} className={`flex cursor-pointer items-center gap-2 rounded-[var(--radius)] border px-3 py-2 text-sm transition-colors ${selectedCats.includes(cat) ? "border-[var(--gold)] bg-[var(--gold)]/10 font-medium text-[var(--gold)]" : "border-[var(--input)] text-[var(--foreground)]"}`}>
                  <input
                    type="checkbox"
                    className="accent-[var(--gold)]"
                    checked={selectedCats.includes(cat)}
                    onChange={() => toggleCat(cat)}
                  />
                  {cat}
                </label>
              ))}
            </div>
            {selectedCats.length === 0 && <p className="mt-1 text-xs text-destructive">{lang === "el" ? "Επιλέξτε τουλάχιστον μία κατηγορία" : lang === "it" ? "Seleziona almeno una categoria" : "Select at least one category"}</p>}
          </div>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.priceFrom}</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.priceFrom}
              onChange={(e) => setForm({ ...form, priceFrom: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.description}</span>
            <textarea
              required
              minLength={20}
              maxLength={2000}
              rows={5}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.phone}</span>
            <input maxLength={30} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.email}</span>
            <input required maxLength={255} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.website}</span>
            <input type="url" maxLength={200} placeholder="https://" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className={inputClass} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs text-muted-foreground">{c.instagram}</span>
            <input maxLength={200} value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} className={inputClass} />
          </label>
          <div hidden aria-hidden="true"><input tabIndex={-1} autoComplete="off" name="contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></div>
          <label className="flex items-start gap-3 text-sm sm:col-span-2"><input type="checkbox" required checked={taxOk} onChange={(e) => setTaxOk(e.target.checked)} className="mt-1 h-5 w-5 accent-[var(--gold)]" /><span>{TAX[lang]}</span></label>
          <label className="flex items-start gap-3 text-sm sm:col-span-2"><input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 accent-[var(--gold)]" /><span>{CONSENT[lang]}</span></label>
          <label className="flex items-start gap-3 text-sm sm:col-span-2"><input type="checkbox" checked={joinPartner} onChange={(e) => setJoinPartner(e.target.checked)} className="mt-1 h-5 w-5 accent-[var(--gold)]" /><span>{PARTNER_OPT[lang]} <Link to="/partner-terms" className="text-gold underline" target="_blank">{lang === "el" ? "Όροι προγράμματος" : lang === "it" ? "Termini del programma" : "Programme terms"}</Link></span></label>
          <p className="text-xs text-[var(--muted-foreground)] sm:col-span-2">{c.privacy}</p>
          <Button type="submit"
            disabled={busy || !consent || !taxOk}
            className="btn-gold h-auto justify-self-start px-6 py-2.5"
          >
            {c.submit}
          </Button>
        </form>}
      </div>
    </PageShell>
  );
}

const inputClass =
  "w-full rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]";
