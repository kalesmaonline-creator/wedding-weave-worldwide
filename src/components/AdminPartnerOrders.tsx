import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { approvePartnerOrder, listPartnerOrders } from "@/lib/partner-b2b.functions";
import type { PartnerOrderRow } from "@/lib/partner-b2b";

/** Admin: B2B Partner Orders. One click approves the order, flags the buyer as partner and adds the credits. */
export function AdminPartnerOrders() {
  const load = useServerFn(listPartnerOrders);
  const approve = useServerFn(approvePartnerOrder);
  const [rows, setRows] = useState<PartnerOrderRow[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const refresh = useCallback(() => { load().then((d) => { setRows(d); setError(""); }).catch(() => setError("Δεν φορτώθηκαν οι B2B παραγγελίες.")); }, [load]);
  useEffect(refresh, [refresh]);

  const onApprove = async (o: PartnerOrderRow) => {
    if (!window.confirm(`Έγκριση ${o.package_name} για ${o.company_name}; Θα προστεθούν ${o.credits_amount} credits.`)) return;
    setBusyId(o.id);
    try { await approve({ data: { id: o.id } }); refresh(); }
    catch { setError("Η έγκριση δεν ολοκληρώθηκε (ίσως έχει ήδη εγκριθεί)."); refresh(); }
    finally { setBusyId(""); }
  };

  return (
    <section className="card-elegant mt-8 p-6" aria-labelledby="b2b-orders-title">
      <h2 id="b2b-orders-title" className="font-display text-2xl">B2B Partner Orders</h2>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {rows && rows.length === 0 && <p className="mt-3 text-sm text-muted-foreground">Καμία παραγγελία ακόμα.</p>}
      <ul className="mt-4 space-y-3">
        {(rows ?? []).map((o) => (
          <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background p-3 text-sm">
            <div>
              <p className="font-medium">{o.package_name} — {o.total_price}€ ({o.credits_amount} credits)</p>
              <p className="text-muted-foreground">{o.company_name} · ΑΦΜ {o.afm} · ΔΟΥ {o.doy}</p>
              <p className="text-muted-foreground">{o.email} · {o.phone} · {o.payment_method} · {new Date(o.created_at).toLocaleDateString("el-GR")}</p>
            </div>
            {o.status === "pending"
              ? <Button size="sm" className="btn-gold" disabled={busyId === o.id} onClick={() => void onApprove(o)}>Έγκριση</Button>
              : <span className="text-xs font-medium text-gold">Εγκρίθηκε</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
