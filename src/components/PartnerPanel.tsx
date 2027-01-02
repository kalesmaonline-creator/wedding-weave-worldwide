import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { getMyPartnerAccount, savePartnerBrand, spendPartnerCredit } from "@/lib/partner-b2b.functions";

const COPY = {
  el: {
    title: "Συνεργάτης B2B", credits: "credits", clientEmail: "Email λογαριασμού πελάτη", activate: "Ενεργοποίηση Premium με 1 Credit (Υπόλοιπο: {n})", own: "Ενεργοποίηση για τον δικό μου λογαριασμό",
    done: "Το Premium ενεργοποιήθηκε για {email}.", brandTitle: "White-Label Branding", brandLabel: "Όνομα Επιχείρησης στο υποσέλιδο - αφήστε κενό για πλήρη απόκρυψη", save: "Αποθήκευση", saved: "Αποθηκεύτηκε.", notSaved: "Δεν αποθηκεύτηκε.",
    CLIENT_UNAVAILABLE: "Δεν βρέθηκε λογαριασμός με αυτό το email ή έχει ήδη Premium. Ο πελάτης πρέπει πρώτα να δημιουργήσει δωρεάν λογαριασμό.", NO_CREDITS: "Δεν έχετε διαθέσιμα credits.", other: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.",
  },
  en: {
    title: "B2B Partner", credits: "credits", clientEmail: "Client account email", activate: "Activate Premium with 1 Credit (Balance: {n})", own: "Activate for my own account",
    done: "Premium was activated for {email}.", brandTitle: "White-Label Branding", brandLabel: "Business name in the footer - leave empty to hide branding completely", save: "Save", saved: "Saved.", notSaved: "Not saved.",
    CLIENT_UNAVAILABLE: "No account was found with this email, or it already has Premium. The client must first create a free account.", NO_CREDITS: "You have no credits left.", other: "Something went wrong. Please try again.",
  },
  it: {
    title: "Partner B2B", credits: "crediti", clientEmail: "Email dell'account del cliente", activate: "Attiva Premium con 1 credito (Saldo: {n})", own: "Attiva per il mio account",
    done: "Premium attivato per {email}.", brandTitle: "White-Label Branding", brandLabel: "Nome dell'attività nel piè di pagina - lasciare vuoto per nascondere completamente il marchio", save: "Salva", saved: "Salvato.", notSaved: "Non salvato.",
    CLIENT_UNAVAILABLE: "Nessun account trovato con questa email, oppure ha già Premium. Il cliente deve prima creare un account gratuito.", NO_CREDITS: "Non hai crediti disponibili.", other: "Qualcosa è andato storto. Riprova.",
  },
} as const;

/** Account-page panel for B2B partners: credit balance, activation by client email, white-label brand name. Renders nothing for everyone else. */
export function PartnerPanel({ ownEmail }: { ownEmail: string }) {
  const qc = useQueryClient();
  const { lang } = useI18n();
  const c = COPY[lang];
  const accountFn = useServerFn(getMyPartnerAccount);
  const creditFn = useServerFn(spendPartnerCredit);
  const brandFn = useServerFn(savePartnerBrand);
  const q = useQuery({ queryKey: ["account", "partner"], queryFn: () => accountFn(), retry: false });
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [brand, setBrand] = useState<string | null>(null);
  const [brandMsg, setBrandMsg] = useState("");
  const acct = q.data;
  if (!acct?.is_partner) return null;
  const balance = acct.premium_credits;
  const brandValue = brand ?? acct.partner_brand_name ?? "";

  const activate = async (target: string) => {
    if (!target.trim()) return;
    setBusy(true); setMsg("");
    try {
      await creditFn({ data: { clientEmail: target } });
      setMsg(c.done.replace("{email}", target.trim()));
      setEmail("");
      await qc.invalidateQueries({ queryKey: ["account"] });
    } catch (err) {
      { const code = err instanceof Error ? err.message : ""; setMsg(code === "CLIENT_UNAVAILABLE" ? c.CLIENT_UNAVAILABLE : code === "NO_CREDITS" ? c.NO_CREDITS : c.other); }
    } finally { setBusy(false); }
  };
  const saveBrand = async (e: FormEvent) => {
    e.preventDefault();
    setBrandMsg("");
    try { await brandFn({ data: { name: brandValue } }); setBrandMsg(c.saved); await qc.invalidateQueries({ queryKey: ["account", "partner"] }); }
    catch { setBrandMsg(c.notSaved); }
  };

  return (
    <div className="card-elegant mt-6 p-6">
      <h2 className="font-display text-xl text-foreground">{c.title}</h2>
      <p className="mt-2 font-display text-3xl text-gold">{balance} {c.credits}</p>
      <form onSubmit={(e) => { e.preventDefault(); void activate(email); }} className="mt-4 space-y-3">
        <Label htmlFor="partner-client-email">{c.clientEmail}</Label>
        <Input id="partner-client-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pelatis@example.com" maxLength={160} />
        <Button type="submit" disabled={busy || balance < 1 || !email.trim()} className="btn-gold min-h-12 w-full whitespace-normal">{c.activate.replace("{n}", String(balance))}</Button>
        <Button type="button" variant="outline" disabled={busy || balance < 1 || !ownEmail} onClick={() => void activate(ownEmail)} className="w-full whitespace-normal">{c.own}</Button>
      </form>
      {msg && <p role="status" className="mt-3 text-sm">{msg}</p>}

      <form onSubmit={saveBrand} className="mt-6 space-y-3 border-t pt-5">
        <h3 className="font-medium text-foreground">{c.brandTitle}</h3>
        <Label htmlFor="partner-brand">{c.brandLabel}</Label>
        <Input id="partner-brand" maxLength={80} value={brandValue} onChange={(e) => setBrand(e.target.value)} />
        <div className="flex items-center gap-3"><Button type="submit" variant="outline">{c.save}</Button>{brandMsg && <span role="status" className="text-sm text-muted-foreground">{brandMsg}</span>}</div>
      </form>
    </div>
  );
}
