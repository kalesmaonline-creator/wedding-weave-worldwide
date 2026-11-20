import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  getReferralAdmin, markCommissionsPaid, reviewCommission, reviewPartner, setPartnerRate, setPartnerSponsor, allocateCreatorVip, getVipSeats, updateReferralSettings,
} from "@/lib/referral.functions";

type Data = Awaited<ReturnType<typeof getReferralAdmin>>;
type PartnerRow = Data["partners"][number];
type CommissionRow = Data["commissions"][number];

const P_STATUS: Record<string, string> = { pending: "Σε αναμονή έγκρισης", approved: "Εγκεκριμένος", rejected: "Απορρίφθηκε", suspended: "Σε αναστολή" };
const C_STATUS: Record<string, string> = { hold: "Σε αναμονή", approved: "Εγκεκριμένη", paid: "Πληρωμένη", cancelled: "Ακυρωμένη" };
const PLAN: Record<string, string> = { standard: "Basic", premium: "Premium" };
const euro = (n: number) => `${n.toFixed(2).replace(".", ",")}€`;
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("el-GR") : "—");
const input = "h-10 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm";
const btn = "min-h-10 rounded-md border border-[var(--border)] px-3 text-sm hover:bg-[var(--muted)] disabled:opacity-50";

/** Spreadsheet programs run cells that start with = + - @ as formulas, so those are neutralised. */
function csvCell(v: string | number | boolean | null): string {
  let s = v === null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function AdminPartners() {
  const load = useServerFn(getReferralAdmin);
  const saveSettings = useServerFn(updateReferralSettings);
  const reviewP = useServerFn(reviewPartner);
  const rateP = useServerFn(setPartnerRate);
  const sponsorP = useServerFn(setPartnerSponsor);
  const reviewC = useServerFn(reviewCommission);
  const payC = useServerFn(markCommissionsPaid);
  const allocVip = useServerFn(allocateCreatorVip);
  const loadVip = useServerFn(getVipSeats);
  const [vip, setVip] = useState<{ left: number; codes: Array<{ code: string; partner_id: string; redeemed_at: string | null; feedback: string | null }> } | null>(null);

  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [pFilter, setPFilter] = useState("all");
  const [cStatus, setCStatus] = useState("all");
  const [cPartner, setCPartner] = useState("all");
  const [cReview, setCReview] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [payRef, setPayRef] = useState("");
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [force, setForce] = useState(false);
  const [rates, setRates] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ rate: "20", window: "60", hold: "14", min: "30", base: "gross", vat: "24", team: "5", teamMonths: "12" });

  const refresh = useCallback(() => {
    setError("");
    load({ data: { scope: "referral-admin" } }).then((d) => {
      setData(d);
      const s = d.settings;
      setForm({ rate: String(+(s.commission_rate * 100).toFixed(2)), window: String(s.attribution_window_days), hold: String(s.hold_days), min: String(s.min_payout), base: s.commission_base, vat: String(+(s.vat_rate * 100).toFixed(2)), team: String(+(s.team_rate * 100).toFixed(2)), teamMonths: String(s.team_months) });
    }).catch(() => setError("Δεν φορτώθηκαν τα δεδομένα συνεργατών."));
  }, [load]);
  useEffect(refresh, [refresh]);
  const refreshVip = useCallback(() => { loadVip({ data: { scope: "vip" } }).then(setVip).catch(() => setVip(null)); }, [loadVip]);
  useEffect(refreshVip, [refreshVip]);

  const run = async (fn: () => Promise<unknown>, ok = "Αποθηκεύτηκε.") => {
    setNote("");
    try { await fn(); setNote(ok); refresh(); } catch (e) {
      const m = e instanceof Error ? e.message : "";
      setNote(m.includes("below_min_payout") ? "Το ποσό είναι κάτω από το ελάχιστο όριο πληρωμής (τσεκάρετε «Πληρωμή κάτω από το όριο» για να το παρακάμψετε)."
        : m.includes("invalid_sponsor") ? "Δεν μπορεί να μπει σε αυτή την ομάδα (ο αρχηγός πρέπει να είναι εγκεκριμένος και χωρίς κύκλο)."
        : m.includes("not_payable") ? "Μόνο εγκεκριμένες προμήθειες χωρίς σήμανση ελέγχου μπορούν να σημειωθούν ως πληρωμένες."
          : "Η ενέργεια απέτυχε. Δοκιμάστε ξανά.");
    }
  };

  const partners = useMemo(() => (data?.partners ?? []).filter((p) => pFilter === "all" || p.status === pFilter), [data, pFilter]);
  const commissions = useMemo(() => (data?.commissions ?? []).filter((c) =>
    (cStatus === "all" || c.status === cStatus) && (cPartner === "all" || c.partnerId === cPartner) && (!cReview || c.needsReview)), [data, cStatus, cPartner, cReview]);
  const payable = commissions.filter((c) => c.status === "approved" && !c.needsReview);

  const exportCsv = () => {
    const head = ["Αρ. παραγγελίας", "Συνεργάτης", "Κωδικός", "Αγοραστής", "Πακέτο", "Βάση", "Ποσοστό %", "Προμήθεια", "Κατάσταση", "Πηγή", "Προς έλεγχο", "Λόγος ελέγχου", "Δημιουργία", "Αναμονή έως", "Ημ. πληρωμής", "Αναφορά πληρωμής", "Επίπεδο"];
    const rows = commissions.map((c) => [c.orderNo, c.partnerName, c.partnerCode, c.buyer, PLAN[c.plan] ?? c.plan, c.base, +(c.rate * 100).toFixed(2), c.amount, C_STATUS[c.status] ?? c.status, c.source === "code" ? "κωδικός" : "σύνδεσμος", c.needsReview ? "ναι" : "όχι", c.reviewReason ?? "", day(c.createdAt), day(c.holdUntil), c.paidOutAt ?? "", c.payoutReference ?? "", c.tier === 2 ? "μπόνους ομάδας" : "άμεση σύσταση"]);
    const csv = "﻿" + [head, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `promitheies-synergaton-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const sel = payable.filter((c) => selected.includes(c.id));
  const selTotal = sel.reduce((a, c) => a + c.amount, 0);

  return (
    <section className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)]">
      <h2 className="font-serif text-2xl text-[var(--navy)]">Πρόγραμμα συνεργατών (referral)</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">Ξεχωριστό από την προμήθεια 5% των κρατήσεων των επαγγελματιών.</p>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {note && <p role="status" className="mt-3 text-sm text-[var(--navy)]">{note}</p>}

      {data && (<>
        <h3 className="mt-6 font-medium">Ρυθμίσεις</h3>
        <p className="text-xs text-[var(--muted-foreground)]">Οι αλλαγές ισχύουν για νέες παραγγελίες. Οι παλιές κρατούν το ποσοστό και το ποσό που είχαν καταγραφεί.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {([["Ποσοστό προμήθειας %", "rate"], ["Ημέρες απόδοσης (attribution)", "window"], ["Ημέρες αναμονής (hold)", "hold"], ["Ελάχιστη πληρωμή €", "min"], ["ΦΠΑ % (αν η βάση είναι χωρίς ΦΠΑ)", "vat"], ["Μπόνους ομάδας % (2ο επίπεδο)", "team"], ["Μήνες μπόνους ομάδας", "teamMonths"]] as const).map(([label, k]) => (
            <label key={k} className="text-sm"><span className="block text-xs text-[var(--muted-foreground)]">{label}</span>
              <input className={`${input} w-full`} inputMode="decimal" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>
          ))}
          <label className="text-sm"><span className="block text-xs text-[var(--muted-foreground)]">Βάση υπολογισμού</span>
            <select className={`${input} w-full`} value={form.base} onChange={(e) => setForm({ ...form, base: e.target.value })}>
              <option value="gross">Ποσό που πλήρωσε το ζευγάρι (με ΦΠΑ)</option><option value="net_of_vat">Ποσό χωρίς ΦΠΑ</option></select></label>
        </div>
        <button type="button" className={`${btn} mt-3`} onClick={() => run(() => saveSettings({ data: {
          commissionRate: Number(form.rate.replace(",", ".")) / 100, attributionWindowDays: Math.round(Number(form.window)), holdDays: Math.round(Number(form.hold)),
          minPayout: Number(form.min.replace(",", ".")), commissionBase: form.base as "gross" | "net_of_vat", vatRate: Number(form.vat.replace(",", ".")) / 100,
          teamRate: Number(form.team.replace(",", ".")) / 100, teamMonths: Math.round(Number(form.teamMonths)) } }))}>Αποθήκευση ρυθμίσεων</button>

        <p className="mt-8 text-sm">Θέσεις VIP30 διαθέσιμες: <strong>{vip?.left ?? "—"}</strong> / 30 (περιλαμβάνονται οι κωδικοί που έχουν αποδοθεί σε δημιουργούς)</p>
        <h3 className="mt-4 font-medium">Αιτήσεις και συνεργάτες ({partners.length})</h3>
        <select className={`${input} mt-2`} value={pFilter} onChange={(e) => setPFilter(e.target.value)} aria-label="Φίλτρο κατάστασης συνεργατών">
          <option value="all">Όλοι</option>{Object.entries(P_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <ul className="mt-3 space-y-3">
          {partners.map((p: PartnerRow) => (
            <li key={p.id} className="rounded-lg border border-[var(--border)] p-3 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">{p.businessName} <span className="font-normal text-[var(--muted-foreground)]">· {p.serviceType} · {p.contactName}</span></p>
                <span className="rounded-full border px-2 py-0.5 text-xs">{P_STATUS[p.status] ?? p.status}</span>
              </div>
              <p className="mt-1 text-[var(--muted-foreground)]">{p.email} · {p.phone}{p.website ? ` · ${p.website}` : ""}{p.instagram ? ` · ${p.instagram}` : ""}</p>
              <p className="text-[var(--muted-foreground)]">Κωδικός {p.code} · {p.clicks} κλικ · {p.signups} εγγραφές · {p.source === "vendor_form" ? "από φόρμα επαγγελματία" : "από φόρμα συνεργάτη"} · αίτηση {day(p.createdAt)}{p.payoutIban ? ` · IBAN ${p.payoutIban}` : ""}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {p.status !== "approved" && <button type="button" className={btn} onClick={() => run(() => reviewP({ data: { id: p.id, status: "approved" } }), "Εγκρίθηκε.")}>Έγκριση</button>}
                {p.status === "pending" && <button type="button" className={btn} onClick={() => run(() => reviewP({ data: { id: p.id, status: "rejected" } }), "Απορρίφθηκε.")}>Απόρριψη</button>}
                {p.status === "approved" && <button type="button" className={btn} onClick={() => run(() => reviewP({ data: { id: p.id, status: "suspended" } }), "Σε αναστολή.")}>Αναστολή</button>}
                {p.status === "approved" && <button type="button" className={btn} onClick={() => run(async () => { const r = await allocVip({ data: { partnerId: p.id } }); refreshVip(); return r; }, "Αποδόθηκε κωδικός VIP30.")}>Απόδοση VIP30 δώρου</button>}
              </div>
              <label className="mt-2 flex flex-wrap items-center gap-2 text-xs">Ομάδα του:
                <select className={input} value={p.sponsorId ?? ""} aria-label={`Αρχηγός ομάδας για ${p.businessName}`}
                  onChange={(e) => { const v = e.target.value || null; void run(() => sponsorP({ data: { id: p.id, sponsorId: v } }), v ? "Μπήκε στην ομάδα." : "Βγήκε από την ομάδα."); }}>
                  <option value="">— Χωρίς ομάδα —</option>
                  {data.partners.filter((o) => o.id !== p.id && o.status === "approved").map((o) => <option key={o.id} value={o.id}>{o.businessName}</option>)}
                </select>
                {p.sponsorSetAt && <span className="text-[var(--muted-foreground)]">από {day(p.sponsorSetAt)}</span>}
                <span className="text-[var(--muted-foreground)]">· μέλη: {data.partners.filter((o) => o.sponsorId === p.id).length}</span>
              </label>
              <div>
                {(vip?.codes ?? []).filter((v) => v.partner_id === p.id).map((v) => (
                  <p key={v.code} className="mt-1 text-xs text-[var(--muted-foreground)]">{v.code} · {v.redeemed_at ? `εξαργυρώθηκε ${day(v.redeemed_at)}${v.feedback ? ` · «${v.feedback}»` : ""}` : "ενεργός"}</p>
                ))}
                <label className="ml-auto flex items-center gap-2 text-xs">Ατομικό ποσοστό %
                  <input className={`${input} w-20`} inputMode="decimal" placeholder={String(+(data.settings.commission_rate * 100).toFixed(2))}
                    value={rates[p.id] ?? (p.rate === null ? "" : String(+(p.rate * 100).toFixed(2)))} onChange={(e) => setRates({ ...rates, [p.id]: e.target.value })} />
                  <button type="button" className={btn} onClick={() => { const v = (rates[p.id] ?? "").trim(); run(() => rateP({ data: { id: p.id, rate: v === "" ? null : Number(v.replace(",", ".")) / 100 } })); }}>Αποθήκευση</button>
                </label>
              </div>
            </li>
          ))}
          {partners.length === 0 && <li className="text-sm text-[var(--muted-foreground)]">Δεν υπάρχουν εγγραφές.</li>}
        </ul>

        <h3 className="mt-8 font-medium">Προμήθειες ({commissions.length})</h3>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select className={input} value={cStatus} onChange={(e) => setCStatus(e.target.value)} aria-label="Φίλτρο κατάστασης προμηθειών">
            <option value="all">Όλες οι καταστάσεις</option>{Object.entries(C_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <select className={input} value={cPartner} onChange={(e) => setCPartner(e.target.value)} aria-label="Φίλτρο συνεργάτη">
            <option value="all">Όλοι οι συνεργάτες</option>{data.partners.map((p) => <option key={p.id} value={p.id}>{p.businessName}</option>)}</select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cReview} onChange={(e) => setCReview(e.target.checked)} /> Μόνο προς έλεγχο</label>
          <button type="button" className={`${btn} ml-auto`} onClick={exportCsv} disabled={commissions.length === 0}>Εξαγωγή CSV</button>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="text-[var(--muted-foreground)]"><tr><th className="py-2 pr-2"></th><th className="pr-3">#</th><th className="pr-3">Συνεργάτης</th><th className="pr-3">Πακέτο</th><th className="pr-3">Βάση</th><th className="pr-3">Προμήθεια</th><th className="pr-3">Κατάσταση</th><th className="pr-3">Αναμονή έως</th><th>Ενέργειες</th></tr></thead>
            <tbody>
              {commissions.map((c: CommissionRow) => (
                <tr key={c.id} className={`border-t ${c.needsReview ? "bg-[var(--secondary)]" : ""}`}>
                  <td className="py-2 pr-2">{c.status === "approved" && !c.needsReview && <input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggle(c.id)} aria-label={`Επιλογή προμήθειας #${c.orderNo}`} />}</td>
                  <td className="pr-3">{c.orderNo}</td>
                  <td className="pr-3">{c.partnerName}{c.tier === 2 && <span className="ml-1 rounded-full border px-1.5 text-xs">μπόνους ομάδας</span>}<span className="block text-xs text-[var(--muted-foreground)]">{c.buyer}</span></td>
                  <td className="pr-3">{PLAN[c.plan] ?? c.plan}</td><td className="pr-3">{euro(c.base)}</td>
                  <td className="pr-3">{euro(c.amount)} <span className="text-xs text-[var(--muted-foreground)]">({+(c.rate * 100).toFixed(2)}%)</span></td>
                  <td className="pr-3">{C_STATUS[c.status] ?? c.status}{c.status === "paid" && <span className="block text-xs text-[var(--muted-foreground)]">{day(c.paidOutAt)} · {c.payoutReference}</span>}
                    {c.needsReview && <span className="block text-xs font-medium text-[var(--gold)]">⚠ {c.reviewReason}</span>}
                    {c.status === "cancelled" && c.cancelReason && <span className="block text-xs text-[var(--muted-foreground)]">{c.cancelReason}</span>}</td>
                  <td className="pr-3">{day(c.holdUntil)}</td>
                  <td className="space-x-1 whitespace-nowrap">
                    {c.needsReview && c.status === "hold" && <button type="button" className={btn} onClick={() => run(() => reviewC({ data: { id: c.id, action: "clear_review" } }), "Εγκρίθηκε ο έλεγχος.")}>Εντάξει</button>}
                    {(c.status === "hold" || c.status === "approved") && <button type="button" className={btn} onClick={() => { if (window.confirm("Να ακυρωθεί αυτή η προμήθεια;")) void run(() => reviewC({ data: { id: c.id, action: "cancel" } }), "Ακυρώθηκε."); }}>Ακύρωση</button>}
                  </td>
                </tr>
              ))}
              {commissions.length === 0 && <tr><td colSpan={9} className="py-3 text-[var(--muted-foreground)]">Δεν υπάρχουν προμήθειες.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-lg border border-[var(--border)] p-3">
          <p className="text-sm font-medium">Σήμανση «πληρώθηκε» ({sel.length} επιλεγμένες · {euro(selTotal)})</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input type="date" className={input} value={payDate} onChange={(e) => setPayDate(e.target.value)} aria-label="Ημερομηνία πληρωμής" />
            <input className={`${input} min-w-[220px] flex-1`} placeholder="Αναφορά πληρωμής (π.χ. αρ. έμβασμα)" value={payRef} maxLength={100} onChange={(e) => setPayRef(e.target.value)} />
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={force} onChange={(e) => setForce(e.target.checked)} /> Πληρωμή κάτω από το όριο</label>
            <button type="button" className={btn} disabled={sel.length === 0 || payRef.trim().length < 2}
              onClick={() => run(async () => { await payC({ data: { ids: sel.map((c) => c.id), reference: payRef.trim(), date: payDate, force } }); setSelected([]); setPayRef(""); }, "Σημειώθηκαν ως πληρωμένες.")}>Σήμανση ως πληρωμένες</button>
          </div>
        </div>
      </>)}
    </section>
  );
}
