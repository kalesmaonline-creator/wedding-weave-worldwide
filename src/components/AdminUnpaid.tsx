import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listUnpaidUsers } from "@/lib/referral.functions";

type Row = Awaited<ReturnType<typeof listUnpaidUsers>>[number];
const EVENT_LABEL: Record<string, string> = { wedding: "Γάμος", christening: "Βάπτιση", "kids-party": "Παιδικό πάρτι", celebration: "Γιορτή / εκδήλωση" };
const dt = (iso: string) => new Date(iso).toLocaleDateString("el-GR");
const input = "h-10 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm";

/**
 * Accounts without a paid package. Read-only on purpose: nothing is ever sent from here.
 * Only people who ticked the marketing opt-in may be contacted for offers, and each gets a personal unsubscribe link.
 */
export function AdminUnpaid() {
  const load = useServerFn(listUnpaidUsers);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  const [onlyConsent, setOnlyConsent] = useState(true);
  const [type, setType] = useState("all");
  const [copied, setCopied] = useState("");

  useEffect(() => { load({ data: { scope: "unpaid" } }).then(setRows).catch(() => setError(true)); }, [load]);
  const shown = useMemo(() => (rows ?? []).filter((r) => (!onlyConsent || r.hasConsent) && (type === "all" || r.eventType === type)), [rows, onlyConsent, type]);

  const copy = async (key: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(key); window.setTimeout(() => setCopied(""), 2000); } catch { setCopied(""); }
  };
  const csv = () => {
    const cell = (v: string) => { const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; return `"${s.replace(/"/g, '""')}"`; };
    const body = shown.map((r) => [r.name, r.email, dt(r.signedUpAt), dt(r.lastActivityAt), r.hasConsent ? "ναι" : "όχι", EVENT_LABEL[r.eventType] ?? r.eventType].map(cell).join(";"));
    const text = "﻿" + [["Όνομα", "Email", "Εγγραφή", "Τελευταία δραστηριότητα", "Συναίνεση", "Είδος εκδήλωσης"].map(cell).join(";"), ...body].join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "xekinisan-den-pliromsan.csv"; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <section className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)]">
      <h2 className="font-serif text-2xl text-[var(--navy)]">Ξεκίνησαν αλλά δεν πλήρωσαν</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">Λογαριασμοί χωρίς πληρωμένο πακέτο. Το σύστημα δεν στέλνει αυτόματα εμπορικά μηνύματα: εσείς αποφασίζετε. Επικοινωνήστε για προσφορές μόνο με όσους έχουν συναίνεση.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyConsent} onChange={(e) => setOnlyConsent(e.target.checked)} /> Μόνο όσοι έχουν συναίνεση</label>
        <select className={input} value={type} onChange={(e) => setType(e.target.value)} aria-label="Είδος εκδήλωσης">
          <option value="all">Όλα τα είδη</option>{Object.entries(EVENT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button type="button" className="min-h-10 rounded-md border px-3 text-sm hover:bg-[var(--muted)] disabled:opacity-50" onClick={csv} disabled={shown.length === 0}>Εξαγωγή CSV</button>
        <span className="ml-auto text-sm text-[var(--muted-foreground)]">{rows ? `${shown.length} από ${rows.length}` : ""}</span>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">Δεν φορτώθηκε η λίστα.</p>}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-[var(--muted-foreground)]"><tr><th className="py-2 pr-3">Όνομα / email</th><th className="pr-3">Εγγραφή</th><th className="pr-3">Τελευταία δραστηριότητα</th><th className="pr-3">Συναίνεση</th><th className="pr-3">Εκδήλωση</th><th>Σύνδεσμος διαγραφής</th></tr></thead>
          <tbody>
            {shown.map((r) => {
              const link = r.unsubscribeToken ? `https://kalesma.online/unsubscribe?t=${r.unsubscribeToken}` : "";
              return (
                <tr key={r.userId} className="border-t">
                  <td className="py-2 pr-3">{r.name || "—"}<span className="block text-xs text-[var(--muted-foreground)]">{r.email}</span></td>
                  <td className="pr-3">{dt(r.signedUpAt)}</td><td className="pr-3">{dt(r.lastActivityAt)}</td>
                  <td className="pr-3">{r.hasConsent ? "✓ ναι" : "όχι"}</td><td className="pr-3">{EVENT_LABEL[r.eventType] ?? (r.eventType || "—")}</td>
                  <td>{link ? <button type="button" className="min-h-9 rounded-md border px-3 text-xs hover:bg-[var(--muted)]" onClick={() => copy(r.userId, link)}>{copied === r.userId ? "Αντιγράφηκε!" : "Αντιγραφή"}</button> : "—"}</td>
                </tr>
              );
            })}
            {rows && shown.length === 0 && <tr><td colSpan={6} className="py-3 text-[var(--muted-foreground)]">Δεν υπάρχουν εγγραφές με αυτά τα φίλτρα.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
