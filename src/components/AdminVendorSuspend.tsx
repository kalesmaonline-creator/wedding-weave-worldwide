import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { listVendorProfilesAdmin, setVendorSuspended } from "@/lib/admin.functions";

const COPY = {
  el: { title: "Αναστολή επαγγελματιών", hint: "Η αναστολή κρύβει αμέσως το προφίλ από τον κατάλογο. Μπορείτε να το επαναφέρετε όποτε θέλετε.", none: "Δεν υπάρχουν προφίλ επαγγελματιών ακόμα.", active: "Ενεργό", suspended: "Σε αναστολή", suspend: "Αναστολή", restore: "Επαναφορά", confirm: "Σίγουρα θέλετε να αναστείλετε το προφίλ", error: "Κάτι πήγε στραβά." },
  en: { title: "Suspend professionals", hint: "Suspending hides the profile from the directory immediately. You can restore it any time.", none: "No professional profiles yet.", active: "Active", suspended: "Suspended", suspend: "Suspend", restore: "Restore", confirm: "Are you sure you want to suspend", error: "Something went wrong." },
  it: { title: "Sospendi professionisti", hint: "La sospensione nasconde subito il profilo dalla directory. Puoi ripristinarlo in qualsiasi momento.", none: "Nessun profilo professionale ancora.", active: "Attivo", suspended: "Sospeso", suspend: "Sospendi", restore: "Ripristina", confirm: "Sei sicuro di voler sospendere", error: "Qualcosa è andato storto." },
};

export function AdminVendorSuspend() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const qc = useQueryClient();
  const listFn = useServerFn(listVendorProfilesAdmin);
  const setFn = useServerFn(setVendorSuspended);
  const q = useQuery({ queryKey: ["admin-vendor-profiles"], queryFn: () => listFn({ data: { scope: "vendors" } }), retry: false });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const toggle = async (id: string, name: string, suspended: boolean) => {
    if (suspended && !window.confirm(`${c.confirm} «${name}»;`)) return;
    setBusy(true); setErr("");
    try {
      await setFn({ data: { id, suspended } });
      await qc.invalidateQueries({ queryKey: ["admin-vendor-profiles"] });
    } catch { setErr(c.error); } finally { setBusy(false); }
  };
  return (
    <section className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)]">
      <h2 className="font-serif text-2xl text-[var(--navy)]">{c.title}</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">{c.hint}</p>
      {q.isError && <p className="mt-3 text-sm text-destructive">{c.error}</p>}
      {(q.data?.length ?? 0) === 0 && !q.isError && <p className="mt-3 text-sm text-[var(--muted-foreground)]">{c.none}</p>}
      <ul className="mt-4 divide-y divide-[var(--border)]">
        {q.data?.map((v) => (
          <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="text-sm font-medium text-[var(--navy)]">{v.business_name}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{[v.category, v.city].filter(Boolean).join(" · ")} — {v.approved ? c.active : c.suspended}</p>
            </div>
            {v.approved ? (
              <button disabled={busy} onClick={() => void toggle(v.id, v.business_name, true)} className="rounded-full bg-destructive px-4 py-2 text-sm text-destructive-foreground disabled:opacity-60">{c.suspend}</button>
            ) : (
              <button disabled={busy} onClick={() => void toggle(v.id, v.business_name, false)} className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--foreground)] disabled:opacity-60">{c.restore}</button>
            )}
          </li>
        ))}
      </ul>
      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
    </section>
  );
}
