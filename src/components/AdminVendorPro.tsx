import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { decideVendorPro, listVendorProOrders } from "@/lib/vendor-pro.functions";

type Row = Awaited<ReturnType<typeof listVendorProOrders>>[number];
const btn = "rounded-[var(--radius)] border px-3 py-1 text-xs uppercase tracking-[0.15em]";

/** Kalesma PRO orders from professionals. Only pressing «Ενεργοποίηση» here starts the PRO period. */
export function AdminVendorPro() {
  const load = useServerFn(listVendorProOrders);
  const decide = useServerFn(decideVendorPro);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  const refresh = () => load().then(setRows).catch(() => setError(true));
  useEffect(() => { void refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const act = async (id: string, confirm: boolean) => { try { await decide({ data: { id, confirm } }); await refresh(); } catch { setError(true); } };
  if (error && !rows) return null;
  return <section className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5">
    <h2 className="font-serif text-2xl text-[var(--navy)]">Kalesma PRO επαγγελματιών</h2>
    {!rows?.length ? <p className="mt-2 text-sm text-[var(--muted-foreground)]">Κανένα αίτημα ακόμη.</p> : <ul className="mt-3 space-y-2">{rows.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span><strong>{r.business_name}</strong> · {r.period === "year" ? "ετήσιο" : "μηνιαίο"} · {r.amount}€ · {new Date(r.created_at).toLocaleDateString("el-GR")}</span>
      {r.status === "pending" ? <span className="flex gap-2"><button type="button" className={`${btn} border-[var(--gold)]`} onClick={() => void act(r.id, true)}>Ενεργοποίηση (πληρώθηκε)</button><button type="button" className={`${btn} border-[var(--border)]`} onClick={() => void act(r.id, false)}>Απόρριψη</button></span> : <span className="text-[var(--muted-foreground)]">{r.status === "paid" ? "✓ ενεργό" : "απορρίφθηκε"}</span>}
    </li>)}</ul>}
    {error && <p role="alert" className="mt-2 text-sm text-destructive">Η ενέργεια δεν ολοκληρώθηκε.</p>}
  </section>;
}
