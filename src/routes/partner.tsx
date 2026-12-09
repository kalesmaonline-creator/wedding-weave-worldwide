import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { applyAsPartner, getMyPartner, partnerApplicationSchema, setMyPayoutIban } from "@/lib/referral.functions";
export const Route = createFileRoute("/partner")({
  head: () => ({ meta: [{ title: "Ο πίνακας συνεργάτη — Kalesma" }, { name: "description", content: "Ο προσωπικός σύνδεσμος, οι άμεσες συστάσεις και οι προμήθειές σας στο Kalesma." }, { property: "og:title", content: "Ο πίνακας συνεργάτη — Kalesma" }, { property: "og:description", content: "Δείτε τις άμεσες συστάσεις και τις προμήθειές σας στο Kalesma." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: PartnerPage,
});

const PUBLIC_COPY = {
  el: { title: "Πρόγραμμα συνεργατών", body: "Συνδεθείτε ή δημιουργήστε λογαριασμό για να κάνετε αίτηση συνεργάτη ή να δείτε τον πίνακά σας.", auth: "Σύνδεση / Εγγραφή", about: "Τι είναι το πρόγραμμα συνεργατών" },
  en: { title: "Partner programme", body: "Sign in or create an account to apply as a partner or view your dashboard.", auth: "Sign in / Sign up", about: "What is the partner programme?" },
  it: { title: "Programma partner", body: "Accedi o crea un account per candidarti come partner o vedere la tua dashboard.", auth: "Accedi / Registrati", about: "Cos’è il programma partner?" },
} as const;

const SERVICE_TYPES = ["Φωτογράφος / βιντεογράφος", "Wedding planner", "Χώρος εκδηλώσεων / κτήμα", "Ανθοπωλείο / στολισμός", "Δημιουργός περιεχομένου", "Άλλο"];
const STATUS_LABEL: Record<string, string> = { hold: "Σε αναμονή", approved: "Εγκεκριμένη", paid: "Πληρωμένη", cancelled: "Ακυρωμένη" };
const PLAN_LABEL: Record<string, string> = { standard: "Basic", premium: "Premium" };
const euro = (n: number) => `${n.toFixed(2).replace(".", ",")}€`;
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("el-GR") : "—");

type Dash = {
  partner: { status: string; code: string; businessName: string; rate: number; payoutIban: string | null } | null;
  stats?: { clicks: number; signups: number; orders: number };
  totals?: { hold: number; approved: number; paid: number; cancelled: number };
  minPayout?: number;
  holdDays?: number;
  creator?: { referredVendors: number; discountUses: number; vipCodes: Array<{ code: string; createdAt: string; redeemedAt: string | null }> };
  commissions?: Array<{ order_no: number; plan: string; amount: number; status: string; created_at: string; paid_out_at: string | null; payout_reference: string | null; tier?: number }>;
};

function PartnerPage() {
  const { session, ready } = useSession();
  const { lang } = useI18n();
  const publicCopy = PUBLIC_COPY[lang];
  const load = useServerFn(getMyPartner);
  const [dash, setDash] = useState<Dash | null>(null);
  const [error, setError] = useState(false);

  const refresh = useCallback(() => {
    setError(false);
    load({ data: { scope: "me" } }).then((d) => setDash(d as Dash)).catch(() => setError(true));
  }, [load]);
  useEffect(() => { if (ready && session) refresh(); }, [ready, session, refresh]);


  return (
    <PageShell>
      <div className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="font-display text-4xl text-foreground">{publicCopy.title}</h1>
        {!ready ? <p className="mt-6 text-muted-foreground">Φόρτωση…</p>
          : !session ? (
            <div className="card-elegant mt-8 p-6 text-center">
              <p className="text-foreground">{publicCopy.body}</p>
              <Link to="/auth" search={{ next: "/partner" }} className="btn-gold mt-5 inline-block px-6 py-3">{publicCopy.auth}</Link>
              <p className="mt-4 text-sm"><Link to="/partners" className="text-gold underline">{publicCopy.about}</Link></p>
            </div>
          ) : error ? <p role="alert" className="mt-6 text-destructive">Κάτι πήγε στραβά. Δοκιμάστε ξανά αργότερα.</p>
            : !dash ? <p className="mt-6 text-muted-foreground">Φόρτωση…</p>
              : !dash.partner ? <ApplyForm email={session.user.email ?? ""} onDone={refresh} />
                : dash.partner.status === "approved" ? <Dashboard d={dash} onChange={refresh} />
                  : <StatusCard status={dash.partner.status} />}
      </div>
    </PageShell>
  );
}

function StatusCard({ status }: { status: string }) {
  const text = status === "pending" ? "Η αίτησή σας ελήφθη και εξετάζεται από την ομάδα μας. Θα ενημερωθείτε στο email σας μόλις εγκριθεί."
    : status === "rejected" ? "Η αίτησή σας δεν εγκρίθηκε αυτή τη φορά. Για περισσότερες πληροφορίες γράψτε μας στο kalesmaonline@gmail.com."
      : "Η συμμετοχή σας στο πρόγραμμα έχει ανασταλεί. Για περισσότερες πληροφορίες γράψτε μας στο kalesmaonline@gmail.com.";
  return <div role="status" className="card-elegant mt-8 p-6 text-foreground">{text}</div>;
}

function ApplyForm({ email, onDone }: { email: string; onDone: () => void }) {
  const apply = useServerFn(applyAsPartner);
  const [f, setF] = useState({ contactName: "", businessName: "", serviceType: SERVICE_TYPES[0] ?? "Άλλο", website: "", instagram: "", email, phone: "" });
  const [accept, setAccept] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg("");
    const parsed = partnerApplicationSchema.safeParse({ ...f, acceptTerms: accept });
    if (!parsed.success) { setMsg("Συμπληρώστε όλα τα υποχρεωτικά πεδία και αποδεχθείτε τους όρους. Το site πρέπει να ξεκινά με https://"); return; }
    setBusy(true);
    try {
      const r = await apply({ data: parsed.data });
      if (!r.ok) { setMsg("Κάτι πήγε στραβά. Δοκιμάστε ξανά."); return; }
      onDone();
    } catch { setMsg("Κάτι πήγε στραβά. Δοκιμάστε ξανά."); } finally { setBusy(false); }
  };
  const field = "mt-1 h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-gold";
  return (
    <form onSubmit={submit} className="card-elegant mt-8 space-y-4 p-6">
      <p className="text-muted-foreground">Συμπληρώστε τα στοιχεία σας. Η ομάδα μας θα εξετάσει την αίτηση και θα σας ενημερώσει στο email σας. Δεν χρειάζεται να είστε στον κατάλογο επαγγελματιών.</p>
      <label className="block"><span className="text-sm text-muted-foreground">Ονοματεπώνυμο *</span><input className={field} value={f.contactName} maxLength={120} onChange={(e) => set("contactName", e.target.value)} required /></label>
      <label className="block"><span className="text-sm text-muted-foreground">Επωνυμία / όνομα δραστηριότητας *</span><input className={field} value={f.businessName} maxLength={120} onChange={(e) => set("businessName", e.target.value)} required /></label>
      <label className="block"><span className="text-sm text-muted-foreground">Είδος υπηρεσίας *</span>
        <select className={field} value={f.serviceType} onChange={(e) => set("serviceType", e.target.value)}>{SERVICE_TYPES.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label className="block"><span className="text-sm text-muted-foreground">Ιστοσελίδα (με https://)</span><input className={field} value={f.website} maxLength={200} inputMode="url" onChange={(e) => set("website", e.target.value)} /></label>
      <label className="block"><span className="text-sm text-muted-foreground">Instagram (σύνδεσμος ή όνομα)</span><input className={field} value={f.instagram} maxLength={200} onChange={(e) => set("instagram", e.target.value)} /></label>
      <label className="block"><span className="text-sm text-muted-foreground">Email *</span><input type="email" className={field} value={f.email} maxLength={255} onChange={(e) => set("email", e.target.value)} required /></label>
      <label className="block"><span className="text-sm text-muted-foreground">Τηλέφωνο *</span><input type="tel" className={field} value={f.phone} maxLength={30} onChange={(e) => set("phone", e.target.value)} required /></label>

      <label className="flex items-start gap-3 text-sm text-foreground">
        <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[var(--gold)]" />
        <span>Διάβασα και αποδέχομαι τους <Link to="/partner-terms" className="text-gold underline" target="_blank">όρους του προγράμματος συνεργατών</Link>. *</span>
      </label>
      {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
      <button type="submit" disabled={busy} className="btn-gold min-h-12 w-full disabled:opacity-60">Κάνε αίτηση</button>
    </form>
  );
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setDone(true); window.setTimeout(() => setDone(false), 2000); } catch { setDone(false); }
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] py-3">
      <div className="min-w-0"><p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p><p className="break-all font-medium text-foreground">{value}</p></div>
      <button type="button" onClick={copy} className="min-h-10 rounded-md border px-4 text-sm hover:bg-muted">{done ? "Αντιγράφηκε!" : "Αντιγραφή"}</button>
    </div>
  );
}

function Dashboard({ d, onChange }: { d: Dash; onChange: () => void }) {
  const p = d.partner;
  const setIban = useServerFn(setMyPayoutIban);
  const [iban, setIbanValue] = useState("");
  const [ibanMsg, setIbanMsg] = useState("");
  const saveIban = async () => {
    setIbanMsg("");
    try { await setIban({ data: { iban } }); setIbanValue(""); setIbanMsg("Αποθηκεύτηκε."); onChange(); } catch { setIbanMsg("Μη έγκυρο IBAN."); }
  };
  if (!p) return null;
  const link = `https://kalesma.online/?ref=${p.code}`;
  const t = d.totals ?? { hold: 0, approved: 0, paid: 0, cancelled: 0 };
  const stats = d.stats ?? { clicks: 0, signups: 0, orders: 0 };
  return (
    <div className="mt-8 space-y-8">
      <section className="card-elegant p-6">
        <h2 className="font-display text-2xl text-foreground">Ο σύνδεσμος και ο κωδικός σας</h2>
        <CopyRow label="Προσωπικός σύνδεσμος" value={link} />
        <CopyRow label="Κωδικός συνεργάτη" value={p.code} />
        <p className="mt-3 text-sm text-muted-foreground">Ποσοστό προμήθειας: {(p.rate * 100).toLocaleString("el-GR", { maximumFractionDigits: 2 })}% σε κάθε επιβεβαιωμένη πληρωμένη παραγγελία πακέτου Basic ή Premium.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {([["Κλικ", stats.clicks], ["Εγγραφές", stats.signups], ["Παραγγελίες", stats.orders]] as const).map(([k, v]) => (
          <div key={k} className="card-elegant p-5 text-center"><p className="font-display text-4xl text-foreground">{v}</p><p className="text-sm text-muted-foreground">{k}</p></div>
        ))}
      </section>


      <section className="card-elegant p-6">
        <h2 className="font-display text-2xl text-foreground">Πίνακας δημιουργού</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex justify-between rounded-lg border p-3"><dt className="text-muted-foreground">Επαγγελματίες από σύσταση</dt><dd className="font-medium text-foreground">{d.creator?.referredVendors ?? 0}</dd></div>
          <div className="flex justify-between rounded-lg border p-3"><dt className="text-muted-foreground">Χρήσεις κωδικού -15%</dt><dd className="font-medium text-foreground">{d.creator?.discountUses ?? 0}</dd></div>
          <div className="flex justify-between rounded-lg border p-3"><dt className="text-muted-foreground">Προμήθεια 20% σε αναμονή</dt><dd className="font-medium text-foreground">{euro(t.hold + t.approved)}</dd></div>
        </dl>
        <h3 className="mt-5 font-medium text-foreground">Δώρο VIP30 για τους ακόλουθούς σας</h3>
        {(d.creator?.vipCodes ?? []).length === 0
          ? <p className="mt-2 text-sm text-muted-foreground">Δεν σας έχει αποδοθεί ακόμα κωδικός VIP30. Η ομάδα Kalesma τον αποδίδει σε επιλεγμένους δημιουργούς.</p>
          : (d.creator?.vipCodes ?? []).map((v) => (
            <div key={v.code}>
              <CopyRow label={v.redeemedAt ? `Εξαργυρώθηκε ${day(v.redeemedAt)}` : "Ενεργός · μία χρήση"} value={v.code} />
            </div>
          ))}
        <p className="mt-2 text-xs text-muted-foreground">Ο νικητής εισάγει τον κωδικό στην πληρωμή, γράφει τη γνώμη του για την πλατφόρμα και παίρνει το Premium δωρεάν.</p>
      </section>

      <section className="card-elegant p-6">
        <h2 className="font-display text-2xl text-foreground">Προμήθειες ανά κατάσταση</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {([["hold", t.hold], ["approved", t.approved], ["paid", t.paid], ["cancelled", t.cancelled]] as const).map(([k, v]) => (
            <div key={k} className="flex justify-between rounded-lg border p-3"><dt className="text-muted-foreground">{STATUS_LABEL[k]}</dt><dd className="font-medium text-foreground">{euro(v)}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-muted-foreground">
          Κάθε προμήθεια μένει σε αναμονή {d.holdDays ?? 14} ημέρες (περίοδος επιστροφών) και μετά εγκρίνεται. Η πληρωμή γίνεται με τραπεζική μεταφορά όταν το εγκεκριμένο υπόλοιπο φτάσει τα {euro(d.minPayout ?? 30)}.
        </p>
      </section>

      <section className="card-elegant p-6">
        <h2 className="font-display text-2xl text-foreground">IBAN για την πληρωμή σας</h2>
        <p className="mt-2 text-sm text-muted-foreground">{p.payoutIban ? `Αποθηκευμένο: ${p.payoutIban}` : "Δεν έχετε δηλώσει IBAN ακόμα."}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input value={iban} onChange={(e) => setIbanValue(e.target.value)} placeholder="GR…" maxLength={40} autoComplete="off" className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-base outline-none focus:border-gold" />
          <button type="button" onClick={saveIban} className="btn-gold min-h-11 px-5">Αποθήκευση</button>
        </div>
        {ibanMsg && <p role="status" className="mt-2 text-sm text-muted-foreground">{ibanMsg}</p>}
      </section>

      <section className="card-elegant overflow-x-auto p-6">
        <h2 className="font-display text-2xl text-foreground">Ιστορικό παραγγελιών και πληρωμών</h2>
        {(d.commissions ?? []).length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Δεν υπάρχουν ακόμα παραγγελίες από τη σύστασή σας.</p> : (
          <table className="mt-4 w-full min-w-[560px] text-left text-sm">
            <thead className="text-muted-foreground"><tr><th className="py-2 pr-3">Παραγγελία</th><th className="pr-3">Πακέτο</th><th className="pr-3">Από</th><th className="pr-3">Προμήθεια</th><th className="pr-3">Κατάσταση</th><th className="pr-3">Ημερομηνία</th><th>Πληρωμή</th></tr></thead>
            <tbody>
              {(d.commissions ?? []).map((c) => (
                <tr key={`${c.order_no}-${c.tier ?? 1}`} className="border-t">
                  <td className="py-2 pr-3">#{c.order_no}</td><td className="pr-3">{PLAN_LABEL[c.plan] ?? c.plan}</td><td className="pr-3">{c.tier === 2 ? "Παλαιά προμήθεια" : "Δική σας σύσταση"}</td><td className="pr-3">{euro(Number(c.amount))}</td>
                  <td className="pr-3">{STATUS_LABEL[c.status] ?? c.status}</td><td className="pr-3">{day(c.created_at)}</td>
                  <td>{c.paid_out_at ? `${day(c.paid_out_at)}${c.payout_reference ? ` · ${c.payout_reference}` : ""}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

