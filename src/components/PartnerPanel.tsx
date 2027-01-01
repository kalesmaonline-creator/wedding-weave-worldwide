import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getMyPartnerAccount, savePartnerBrand, spendPartnerCredit } from "@/lib/partner-b2b.functions";

const ERR: Record<string, string> = {
  CLIENT_UNAVAILABLE: "Δεν βρέθηκε λογαριασμός με αυτό το email ή έχει ήδη Premium. Ο πελάτης πρέπει πρώτα να δημιουργήσει δωρεάν λογαριασμό.",
  NO_CREDITS: "Δεν έχετε διαθέσιμα credits.",
};

/** Account-page panel for B2B partners: credit balance, activation by client email, white-label brand name. Renders nothing for everyone else. */
export function PartnerPanel({ ownEmail }: { ownEmail: string }) {
  const qc = useQueryClient();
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
      setMsg(`Το Premium ενεργοποιήθηκε για ${target.trim()}.`);
      setEmail("");
      await qc.invalidateQueries({ queryKey: ["account"] });
    } catch (err) {
      setMsg(ERR[err instanceof Error ? err.message : ""] ?? "Κάτι πήγε στραβά. Δοκιμάστε ξανά.");
    } finally { setBusy(false); }
  };
  const saveBrand = async (e: FormEvent) => {
    e.preventDefault();
    setBrandMsg("");
    try { await brandFn({ data: { name: brandValue } }); setBrandMsg("Αποθηκεύτηκε."); await qc.invalidateQueries({ queryKey: ["account", "partner"] }); }
    catch { setBrandMsg("Δεν αποθηκεύτηκε."); }
  };

  return (
    <div className="card-elegant mt-6 p-6">
      <h2 className="font-display text-xl text-foreground">Συνεργάτης B2B</h2>
      <p className="mt-2 font-display text-3xl text-gold">{balance} credits</p>
      <form onSubmit={(e) => { e.preventDefault(); void activate(email); }} className="mt-4 space-y-3">
        <Label htmlFor="partner-client-email">Email λογαριασμού πελάτη</Label>
        <Input id="partner-client-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pelatis@example.com" maxLength={160} />
        <Button type="submit" disabled={busy || balance < 1 || !email.trim()} className="btn-gold min-h-12 w-full whitespace-normal">Ενεργοποίηση Premium με 1 Credit (Υπόλοιπο: {balance})</Button>
        <Button type="button" variant="outline" disabled={busy || balance < 1 || !ownEmail} onClick={() => void activate(ownEmail)} className="w-full whitespace-normal">Ενεργοποίηση για τον δικό μου λογαριασμό</Button>
      </form>
      {msg && <p role="status" className="mt-3 text-sm">{msg}</p>}

      <form onSubmit={saveBrand} className="mt-6 space-y-3 border-t pt-5">
        <h3 className="font-medium text-foreground">White-Label Branding</h3>
        <Label htmlFor="partner-brand">Όνομα Επιχείρησης στο υποσέλιδο - αφήστε κενό για πλήρη απόκρυψη</Label>
        <Input id="partner-brand" maxLength={80} value={brandValue} onChange={(e) => setBrand(e.target.value)} />
        <div className="flex items-center gap-3"><Button type="submit" variant="outline">Αποθήκευση</Button>{brandMsg && <span role="status" className="text-sm text-muted-foreground">{brandMsg}</span>}</div>
      </form>
    </div>
  );
}
