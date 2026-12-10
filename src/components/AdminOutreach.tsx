import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getOutreachContacts, getOutreachSetup, resumeOutreach } from "@/lib/outreach.functions";
import { OutreachEmailControl } from "./OutreachEmailControl";
import { outreachStatusLabel } from "@/lib/outreach";

export function AdminOutreach() {
  const setup = useServerFn(getOutreachSetup), resumeFn = useServerFn(resumeOutreach);
  const contactsFn = useServerFn(getOutreachContacts);
  const client = useQueryClient();
  const status = useQuery({ queryKey: ["admin-outreach-setup"], queryFn: () => setup({ data: { scope: "outreach" } }) });
  const contacts = useQuery({ queryKey: ["admin-outreach-contacts"], queryFn: () => contactsFn({ data: { scope: "contacts" } }) });
  const resume = useMutation({ mutationFn: () => resumeFn({ data: { confirm: true } }), onSuccess: () => client.invalidateQueries({ queryKey: ["admin-outreach-setup"] }) });
  return <section className="mt-10 rounded-lg border border-border bg-card p-5">
    <h2 className="font-serif text-2xl">Μηνύματα καλωσορίσματος και προσέγγισης</h2>
    <p className="mt-2 text-sm text-muted-foreground">Μία αποστολή ανά επαφή, μόνο με συγκατάθεση. Η αυτόματη προσέγγιση επαγγελματιών είναι απενεργοποιημένη εξ ορισμού.</p>
    {status.data && <>
      {status.data.missing.length > 0 && <p role="status" className="mt-3 text-sm">Περιμένουν ρύθμιση: {status.data.missing.join(", ")}. Προσθέστε τα στις Ρυθμίσεις έργου → Μυστικά, όχι στη συνομιλία.</p>}
      <p className="mt-2 text-sm">Αυτόματη αποστολή επαγγελματιών: {status.data.autoB2b ? "Ενεργή, μόνο με συγκατάθεση" : "Ανενεργή"}.</p>
      {status.data.paused && <div className="mt-3"><p role="alert">Η υπηρεσία έχει παύσει: {status.data.paused}. Ελέγξτε την πρόσβαση ή την αποστολή στον πάροχο πριν συνεχίσετε.</p>
        <button type="button" disabled={resume.isPending} onClick={() => resume.mutate()} className="mt-2 min-h-12 rounded-md border border-border px-4">Έλεγξα τον πάροχο — Συνέχιση</button></div>}
    </>}
    <p className="mt-3 text-sm text-muted-foreground">Οι νέες επαφές αποθηκεύονται αυτόματα. Για εκτέλεση χωρίς άνοιγμα της διαχείρισης απαιτείται σύνδεση των νέων καταχωρίσεων με το ασφαλές σημείο /api/public/ai-auto-outreach.</p>
    <div className="mt-4 space-y-2">{contacts.data?.map((contact) => <div key={contact.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3">
      <p className="min-w-0 break-all text-sm">{contact.email} · {contact.type === "b2c" ? "Ζευγάρι" : "Επαγγελματίας"} · {outreachStatusLabel(contact.status)}{contact.email_sent_at ? ` · ${new Date(contact.email_sent_at).toLocaleString("el-GR")}` : ""}</p>
      <OutreachEmailControl type={contact.type === "b2b" ? "b2b" : "b2c"} contactId={contact.id} />
    </div>)}</div>
    {(status.error || resume.error) && <p role="alert">Δεν ήταν δυνατή η φόρτωση της υπηρεσίας.</p>}
  </section>;
}