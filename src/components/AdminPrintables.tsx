import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { listPrintableOrdersAdmin, markPrintableOrderPaid, recordPrintableUpload } from "@/lib/printables.functions";
import { PRINTABLE_NAMES, type PrintableFile, type PrintableProduct } from "@/lib/printables";

type Data = Awaited<ReturnType<typeof listPrintableOrdersAdmin>>;

/** Printable PDFs: upload the two private files and confirm paid orders. */
export function AdminPrintables() {
  const load = useServerFn(listPrintableOrdersAdmin);
  const markPaid = useServerFn(markPrintableOrderPaid);
  const record = useServerFn(recordPrintableUpload);
  const [d, setD] = useState<Data | null>(null);
  const [msg, setMsg] = useState("");
  const refresh = () => load().then(setD).catch(() => setMsg("Δεν φορτώθηκαν οι παραγγελίες."));
  useEffect(() => { void refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const upload = async (product: PrintableFile, file: File | undefined) => {
    if (!file) return;
    if (file.type !== "application/pdf") { setMsg("Επιλέξτε αρχείο PDF."); return; }
    setMsg("Μεταφόρτωση…");
    const path = `${product}/${Date.now()}.pdf`;
    const { error } = await supabase.storage.from("printables").upload(path, file, { contentType: "application/pdf" });
    if (error) { setMsg("Η μεταφόρτωση απέτυχε."); return; }
    try { await record({ data: { product, path } }); setMsg("Το αρχείο ανέβηκε."); await refresh(); } catch { setMsg("Η καταχώριση του αρχείου απέτυχε."); }
  };
  const uploaded = (p: PrintableFile) => d?.files.find((f) => f.product === p);
  return <section className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5" id="admin-printables">
    <h2 className="font-serif text-2xl text-[var(--navy)]">Εκτυπώσιμα PDF</h2>
    <div className="mt-3 grid gap-3 md:grid-cols-2">
      {(["planner", "guestbook"] as const).map((p) => <label key={p} className="block rounded border p-3 text-sm">
        <strong>{PRINTABLE_NAMES[p]}</strong>
        <span className="block text-xs text-[var(--muted-foreground)]">{uploaded(p) ? `Ανέβηκε ${new Date(uploaded(p)!.uploaded_at).toLocaleString("el-GR")}` : "Δεν έχει ανέβει — το κουμπί αγοράς είναι κλειστό."}</span>
        <input type="file" accept="application/pdf" className="mt-2 block w-full text-xs" aria-label={`Ανέβασμα ${PRINTABLE_NAMES[p]}`} onChange={(e) => void upload(p, e.target.files?.[0])} />
      </label>)}
    </div>
    {msg && <p role="status" className="mt-2 text-sm">{msg}</p>}
    {!d?.orders.length ? <p className="mt-3 text-sm text-[var(--muted-foreground)]">Καμία παραγγελία ακόμη.</p> : <ul className="mt-4 space-y-2">{d.orders.map((o) => <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 border-t pt-2 text-sm">
      <span><strong>{PRINTABLE_NAMES[o.product as PrintableProduct]}</strong> · {o.amount}€ · {o.email ?? "—"} · {new Date(o.created_at).toLocaleDateString("el-GR")} · συγκατάθεση {new Date(o.consent_at).toLocaleString("el-GR")}</span>
      {o.status === "pending" ? <button type="button" className="rounded-[var(--radius)] border border-[var(--gold)] px-3 py-1 text-xs uppercase tracking-[0.15em]" onClick={async () => { try { await markPaid({ data: { id: o.id } }); await refresh(); } catch { setMsg("Η ενέργεια δεν ολοκληρώθηκε."); } }}>Σήμανση ως πληρωμένη</button>
        : <span className="text-xs uppercase">{o.status === "paid" ? "Πληρώθηκε" : o.status}</span>}
    </li>)}</ul>}
  </section>;
}
