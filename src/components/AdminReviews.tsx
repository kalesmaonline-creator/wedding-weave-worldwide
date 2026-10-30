import { useState } from "react";
import { Button } from "@/components/ui/button";
import { listPendingReviews, moderateReview, type AdminReview } from "@/lib/reviews.functions";

/** Admin section: approve or reject submitted reviews. */
export function AdminReviews() {
  const [reviews, setReviews] = useState<AdminReview[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});

  async function load() {
    setLoading(true);
    try { setReviews(await listPendingReviews()); } finally { setLoading(false); }
  }

  async function act(id: string, status: "approved" | "rejected") {
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      await moderateReview({ data: { id, status, note: notes[id] } });
      setReviews((prev) => prev?.filter((r) => r.id !== id) ?? null);
    } finally {
      setBusy((b) => ({ ...b, [id]: false }));
    }
  }

  const STARS = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);
  const EVENT_EL: Record<string, string> = {
    wedding: "Γάμος", christening: "Βάπτιση", "kids-party": "Παιδικό πάρτι", celebration: "Εκδήλωση",
  };

  if (!reviews) {
    return (
      <div>
        <h2 className="text-lg font-semibold text-foreground">Κριτικές προς έγκριση</h2>
        <Button variant="outline" className="mt-4" onClick={load} disabled={loading}>
          {loading ? "Φόρτωση…" : "Εμφάνιση κριτικών"}
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">
          Κριτικές προς έγκριση {reviews.length > 0 && <span className="ml-2 rounded-full bg-destructive/10 px-2 py-0.5 text-sm text-destructive">{reviews.length}</span>}
        </h2>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>Ανανέωση</Button>
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Δεν υπάρχουν εκκρεμείς κριτικές.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-xl border bg-background p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-foreground">{r.author_name}</span>
                <span className="text-xs text-muted-foreground">{EVENT_EL[r.event_type] ?? r.event_type}</span>
                <span className="text-sm text-gold">{STARS(r.rating)}</span>
                <span className="ml-auto text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString("el-GR")}</span>
              </div>
              <p className="mt-2 text-sm text-foreground">{r.body}</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  placeholder="Σημείωση (προαιρετικό)"
                  value={notes[r.id] ?? ""}
                  onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))}
                  className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-gold"
                />
                <Button size="sm" onClick={() => act(r.id, "approved")} disabled={busy[r.id]}
                  className="bg-green-600 text-white hover:bg-green-700">Έγκριση</Button>
                <Button size="sm" variant="outline" onClick={() => act(r.id, "rejected")} disabled={busy[r.id]}
                  className="border-destructive text-destructive hover:bg-destructive/10">Απόρριψη</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
