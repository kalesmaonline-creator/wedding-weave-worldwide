import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { OutreachEmailControl } from "@/components/OutreachEmailControl";

type Lead = { id: string; name: string; contact: string; event_type: string | null; event_date: string | null; city: string | null; notes: string | null; created_at: string };

export function AdminLeads() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  useEffect(() => {
    supabase.from("ai_leads").select("*").order("created_at", { ascending: false }).limit(200).then(({ data }) => setLeads((data as Lead[]) ?? []));
  }, []);
  return (
    <section className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)]">
      <h2 className="font-serif text-2xl text-[var(--navy)]">Ενδιαφερόμενα ζευγάρια (Σύμβουλος AI)</h2>
      {leads === null ? <p className="mt-3 text-sm text-muted-foreground">Φόρτωση…</p> : leads.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Δεν υπάρχουν ακόμα αιτήματα.</p> : (
        <div className="mt-4 space-y-3">
          {leads.map((l) => (
            <div key={l.id} className="rounded-md border border-border p-3 text-sm">
              <p className="font-semibold text-foreground">{l.name} · {l.contact}</p>
              <p className="text-muted-foreground">{[l.event_type, l.event_date, l.city].filter(Boolean).join(" · ")} · {new Date(l.created_at).toLocaleString("el-GR")}</p>
              {l.notes && <p className="mt-1 text-foreground">{l.notes}</p>}
              <div className="mt-3"><OutreachEmailControl type="b2c" sourceId={l.id} /></div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
