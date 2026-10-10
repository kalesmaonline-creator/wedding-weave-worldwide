import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { listPendingVendorMedia, reviewVendorMedia } from "@/lib/vendor-media.functions";

const COPY = {
  el: { title: "Φωτογραφίες επαγγελματιών προς έγκριση", none: "Δεν υπάρχουν νέες φωτογραφίες για έλεγχο.", approve: "Έγκριση", reject: "Απόρριψη", logo: "Λογότυπο", error: "Κάτι πήγε στραβά." },
  en: { title: "Professional photos awaiting approval", none: "No new photos to review.", approve: "Approve", reject: "Reject", logo: "Logo", error: "Something went wrong." },
  it: { title: "Foto dei professionisti da approvare", none: "Nessuna nuova foto da controllare.", approve: "Approva", reject: "Rifiuta", logo: "Logo", error: "Qualcosa è andato storto." },
};

export function AdminVendorMedia() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const qc = useQueryClient();
  const listFn = useServerFn(listPendingVendorMedia);
  const reviewFn = useServerFn(reviewVendorMedia);
  const q = useQuery({ queryKey: ["admin-vendor-media"], queryFn: () => listFn(), retry: false });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const act = async (id: string, approve: boolean) => {
    setBusy(true); setErr("");
    try { await reviewFn({ data: { id, approve } }); await qc.invalidateQueries({ queryKey: ["admin-vendor-media"] }); }
    catch { setErr(c.error); } finally { setBusy(false); }
  };
  return (
    <section className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)]">
      <h2 className="font-serif text-2xl text-[var(--navy)]">{c.title}</h2>
      {q.isError && <p className="mt-3 text-sm text-destructive">{c.error}</p>}
      {(q.data?.length ?? 0) === 0 && !q.isError && <p className="mt-3 text-sm text-[var(--muted-foreground)]">{c.none}</p>}
      <ul className="mt-4 space-y-4">
        {q.data?.map((m) => (
          <li key={m.id} className="rounded-[var(--radius)] border border-[var(--border)] p-4">
            <p className="text-sm font-medium text-[var(--navy)]">{m.business_name}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {m.logo && <img src={m.logo} alt={c.logo} className="h-20 w-20 rounded-md border object-contain" />}
              {m.photos.map((u) => <img key={u} src={u} alt="" className="h-20 w-28 rounded-md object-cover" />)}
            </div>
            <div className="mt-3 flex gap-2">
              <button disabled={busy} onClick={() => void act(m.id, true)} className="rounded-full bg-[var(--navy)] px-4 py-2 text-sm text-[var(--navy-foreground)] disabled:opacity-60">{c.approve}</button>
              <button disabled={busy} onClick={() => void act(m.id, false)} className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--foreground)] disabled:opacity-60">{c.reject}</button>
            </div>
          </li>
        ))}
      </ul>
      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
    </section>
  );
}
