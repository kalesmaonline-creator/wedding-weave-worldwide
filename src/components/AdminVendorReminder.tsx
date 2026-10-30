import { useState } from "react";
import { Button } from "@/components/ui/button";
import { previewVendorReminder, sendVendorPhotoReminders } from "@/lib/vendor-reminder.functions";

/** Admin section: send a one-off gentle reminder to approved vendors without a photo or logo.
 *  This is NOT automatic — the admin presses the button each time. */
export function AdminVendorReminder() {
  const [preview, setPreview] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ sent: number; total: number } | null>(null);
  const [err, setErr] = useState("");

  async function loadPreview() {
    setLoading(true); setErr("");
    try { const r = await previewVendorReminder(); setPreview(r.count); }
    catch (e) { setErr(String(e)); }
    finally { setLoading(false); }
  }

  async function send(dryRun: boolean) {
    setLoading(true); setErr("");
    try {
      const r = await sendVendorPhotoReminders({ data: { dryRun } });
      setResult({ sent: r.sent, total: r.total ?? r.sent });
    } catch (e) { setErr(String(e)); }
    finally { setLoading(false); }
  }

  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)]">
      <h2 className="font-serif text-2xl text-[var(--navy)]">Υπενθύμιση φωτογραφίας — επαγγελματίες</h2>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">
        Στέλνει email σε εγκεκριμένους επαγγελματίες που δεν έχουν ανεβάσει φωτογραφία ή λογότυπο.
        Δεν τροποποιεί κανένα προφίλ. Πατήστε «Αποστολή» όταν εσείς το αποφασίσετε.
      </p>

      {result ? (
        <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          ✓ Εστάλη σε {result.sent} από {result.total} επαγγελματίες.
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="outline" disabled={loading} onClick={loadPreview}>
            {loading && preview === null ? "Φόρτωση…" : preview !== null ? `${preview} επαγγελματίες χωρίς φωτογραφία` : "Πόσοι δεν έχουν φωτογραφία;"}
          </Button>
          {preview !== null && preview > 0 && (
            <>
              <Button variant="outline" disabled={loading} onClick={() => void send(true)}>
                {loading ? "…" : "Δοκιμή (χωρίς αποστολή)"}
              </Button>
              <Button disabled={loading} className="bg-[var(--gold)] text-white hover:bg-[var(--gold)]/90"
                onClick={() => void send(false)}>
                {loading ? "Αποστολή…" : `Αποστολή σε ${preview} επαγγελματίες`}
              </Button>
            </>
          )}
          {preview === 0 && <p className="text-sm text-[var(--muted-foreground)]">Όλοι οι επαγγελματίες έχουν ήδη φωτογραφία.</p>}
        </div>
      )}

      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
    </div>
  );
}
