import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { generateOutreachEmail, getOutreachPreview, sendOutreachEmail } from "@/lib/outreach.functions";
import { outreachStatusLabel, type OutreachType } from "@/lib/outreach";

const REASONS: Record<string, string> = {
  consent_required: "Δεν υπάρχει συγκατάθεση για αποστολή. Το μήνυμα παραμένει προσχέδιο.",
  daily_cap: "Συμπληρώθηκε το ημερήσιο όριο αποστολών προς επαγγελματίες.",
  known_professional: "Το email υπάρχει ήδη σε επαγγελματία ή συνεργάτη. Η αποστολή παραλείπεται.",
  unsubscribed: "Ο παραλήπτης έχει ζητήσει διαγραφή.", duplicate: "Υπάρχει ήδη επαφή με αυτό το email.",
  busy_or_paused: "Η υπηρεσία εκτελεί άλλο αίτημα ή έχει παύσει. Δείτε την κατάσταση στη διαχείριση.",
  already_sent: "Το μήνυμα έχει ήδη σταλεί. Δεν γίνεται δεύτερη αποστολή.",
  preview_required: "Δημιουργήστε και ελέγξτε πρώτα το προσχέδιο.",
  send_outcome_unknown: "Η αποστολή χρειάζεται έλεγχο στη Resend πριν επιχειρηθεί ξανά.",
};
export function OutreachEmailControl({ type, sourceId, contactId }: { type: OutreachType; sourceId?: string; contactId?: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();
  const previewFn = useServerFn(getOutreachPreview), generateFn = useServerFn(generateOutreachEmail), sendFn = useServerFn(sendOutreachEmail);
  const target = { type, ...(sourceId ? { source_id: sourceId } : {}), ...(contactId ? { id: contactId } : {}) };
  const key = ["outreach-preview", type, sourceId ?? contactId];
  const preview = useQuery({ queryKey: key, queryFn: () => previewFn({ data: target }), enabled: open });
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: key });
    await queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    await queryClient.invalidateQueries({ queryKey: ["admin-outreach-contacts"] });
  };
  const generate = useMutation({ mutationFn: () => generateFn({ data: target }), onSuccess: async (r) => { setMessage(r.reason ? REASONS[r.reason] ?? `Δεν ολοκληρώθηκε: ${r.reason}` : "Το προσχέδιο είναι έτοιμο για έλεγχο."); await refresh(); } });
  const send = useMutation({ mutationFn: () => {
    if (!preview.data?.id) throw new Error("Δημιουργήστε πρώτα το προσχέδιο.");
    return sendFn({ data: { type, id: preview.data.id } });
  }, onSuccess: async (r) => { setMessage(r.status === "email_sent" ? "Η Resend δέχτηκε το email για αποστολή." : REASONS[r.reason ?? ""] ?? `Δεν ολοκληρώθηκε: ${r.reason ?? r.status}`); await refresh(); } });
  const contact = preview.data;
  const pending = generate.isPending || send.isPending;
  const error = preview.error ?? generate.error ?? send.error;
  return <>
    <button type="button" className="min-h-12 rounded-md border border-border px-3 py-2 text-sm" onClick={() => { setMessage(""); setOpen(true); }}>Αποστολή AI Email</button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent closeLabel="Κλείσιμο" className="max-h-[85vh] overflow-y-auto">
        <DialogTitle>Προεπισκόπηση email</DialogTitle>
        <DialogDescription>Ελέγξτε το περιεχόμενο πριν επιβεβαιώσετε την αποστολή. Χωρίς συγκατάθεση δεν στέλνουμε email.</DialogDescription>
        {preview.isPending ? <p>Φόρτωση…</p> : <>
          <p className="text-sm">Κατάσταση: {outreachStatusLabel(contact?.status)}{contact?.email_sent_at ? ` · ${new Date(contact.email_sent_at).toLocaleString("el-GR")}` : ""}</p>
          {contact?.ai_email_subject && <h3 className="font-semibold">{contact.ai_email_subject}</h3>}
          {contact?.ai_email_content && <p className="whitespace-pre-wrap text-sm">{contact.ai_email_content}</p>}
          {contact?.ai_invitation_draft && <p className="whitespace-pre-wrap rounded-md bg-secondary p-3 text-sm">{contact.ai_invitation_draft}</p>}
          {contact?.error && <p role="alert" className="text-sm text-destructive">Δεν ολοκληρώθηκε: {contact.error}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={pending || Boolean(contact?.email_sent_at) || contact?.status === "unsubscribed"} className="min-h-12 rounded-md border border-border px-4 disabled:opacity-50" onClick={() => generate.mutate()}>Δημιουργία προσχεδίου</button>
            <button type="button" disabled={pending || !contact?.ai_email_content || !contact.consent || Boolean(contact.email_sent_at) || contact.status === "unsubscribed"} className="btn-gold min-h-12 px-4 disabled:opacity-50" onClick={() => send.mutate()}>Επιβεβαίωση αποστολής</button>
          </div>
          {contact && !contact.consent && <p className="text-sm text-muted-foreground">Δεν υπάρχει συγκατάθεση. Διαθέσιμη μόνο η προεπισκόπηση.</p>}
        </>}
        {message && <p role="status" className="text-sm">{message}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error instanceof Error ? error.message : "Δεν ολοκληρώθηκε η ενέργεια."}</p>}
      </DialogContent>
    </Dialog>
  </>;
}