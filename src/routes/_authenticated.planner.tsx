import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Heart, Lock, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { Button } from "@/components/ui/button";
import { getMyPlan } from "@/lib/account.functions";
import { useI18n, type Lang } from "@/lib/i18n";
import { generateWeddingPlan, listFavorites, toggleFavorite } from "@/lib/planner.functions";
import { sampleVendors } from "@/lib/vendors";

const copy = {
  el: { title: "Το AI Πλάνο του Γάμου σας", sub: "Συμπληρώστε 4 στοιχεία και λάβετε εξατομικευμένο πλάνο προετοιμασίας.", date: "Ημερομηνία γάμου", region: "Περιοχή", guests: "Αριθμός καλεσμένων", budget: "Προϋπολογισμός (€)", go: "Δημιουργία πλάνου", busy: "Δημιουργείται το πλάνο…", steps: "Επόμενα βήματα", split: "Κατανομή προϋπολογισμού", favs: "Αγαπημένοι επαγγελματίες & σύγκριση", noFavs: "Δεν έχετε αποθηκεύσει ακόμη επαγγελματίες. Πατήστε την καρδιά στον κατάλογο.", browse: "Δείτε τον κατάλογο", cat: "Κατηγορία", loc: "Περιοχή", rating: "Βαθμολογία", remove: "Αφαίρεση", note: "Το πλάνο δημιουργείται από AI και είναι ενδεικτικό.", err: { RATE_LIMIT: "Πολλά αιτήματα. Δοκιμάστε σε λίγο.", NO_CREDITS: "Η υπηρεσία AI δεν είναι διαθέσιμη αυτή τη στιγμή.", AI_ERROR: "Κάτι πήγε στραβά. Δοκιμάστε ξανά." }, favErr: "Οι αγαπημένοι θα είναι διαθέσιμοι μόλις ολοκληρωθεί η ενεργοποίηση." },
  en: { title: "Your AI Wedding Plan", sub: "Fill in 4 details and get a personalized preparation plan.", date: "Wedding date", region: "Region", guests: "Number of guests", budget: "Budget (€)", go: "Create plan", busy: "Creating your plan…", steps: "Next steps", split: "Budget split", favs: "Favorite professionals & comparison", noFavs: "No saved professionals yet. Tap the heart in the directory.", browse: "Browse the directory", cat: "Category", loc: "Location", rating: "Rating", remove: "Remove", note: "This plan is AI-generated and indicative.", err: { RATE_LIMIT: "Too many requests. Try again shortly.", NO_CREDITS: "The AI service is unavailable right now.", AI_ERROR: "Something went wrong. Please try again." }, favErr: "Favorites will be available once activation is complete." },
  it: { title: "Il tuo Piano di Nozze AI", sub: "Inserisci 4 dati e ricevi un piano di preparazione personalizzato.", date: "Data del matrimonio", region: "Zona", guests: "Numero di invitati", budget: "Budget (€)", go: "Crea piano", busy: "Creazione del piano…", steps: "Prossimi passi", split: "Ripartizione del budget", favs: "Professionisti preferiti e confronto", noFavs: "Nessun professionista salvato. Tocca il cuore nell'elenco.", browse: "Esplora l'elenco", cat: "Categoria", loc: "Zona", rating: "Valutazione", remove: "Rimuovi", note: "Il piano è generato dall'AI ed è indicativo.", err: { RATE_LIMIT: "Troppe richieste. Riprova tra poco.", NO_CREDITS: "Il servizio AI non è disponibile al momento.", AI_ERROR: "Qualcosa è andato storto. Riprova." }, favErr: "I preferiti saranno disponibili al termine dell'attivazione." },
} satisfies Record<Lang, unknown>;

export const Route = createFileRoute("/_authenticated/planner")({
  head: () => ({ meta: [{ title: "AI Wedding Planner — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: PlannerPage,
});

type Plan = Awaited<ReturnType<typeof generateWeddingPlan>>;

function PlannerPage() {
  const { t, lang } = useI18n();
  const c = copy[lang];
  const gen = useServerFn(generateWeddingPlan);
  const listFn = useServerFn(listFavorites);
  const toggleFn = useServerFn(toggleFavorite);
  const planFn = useServerFn(getMyPlan);
  const qc = useQueryClient();
  const favs = useQuery({ queryKey: ["favorites"], queryFn: () => listFn({ data: { scope: "mine" } }), retry: false });
  const planQ = useQuery({ queryKey: ["account", "plan"], queryFn: () => planFn(), retry: false });
  // AI Planner unlocks with Premium; admins always have access.
  const locked = Boolean(planQ.data && !planQ.data.isAdmin && planQ.data.plan !== "premium");
  const [form, setForm] = useState({ date: "", region: "", guests: "120", budget: "20000" });
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      setPlan(await gen({ data: { date: form.date, region: form.region.trim(), guests: Number(form.guests), budget: Number(form.budget), lang } }));
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      setError(code.startsWith("PLAN_REQUIRED") ? t.upgrade.plannerTitle : c.err[code as keyof typeof c.err] ?? c.err.AI_ERROR);
    } finally { setBusy(false); }
  }

  const saved = sampleVendors.filter((v) => favs.data?.includes(v.id));
  const field = "mt-1 w-full rounded-md border bg-background px-3 py-2 text-foreground";

  return (
    <PageShell>
      <section className="container mx-auto max-w-4xl px-4 py-12">
        <h1 className="font-display text-4xl text-foreground">{c.title}</h1>
        <p className="mt-2 text-muted-foreground">{c.sub}</p>
        {locked ? (
          <div className="card-elegant mt-8 flex flex-col items-center p-10 text-center">
            <Lock className="h-8 w-8 text-gold" />
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.upgrade.locked}</p>
            <h2 className="mt-3 font-display text-2xl text-foreground">{t.upgrade.plannerTitle}</h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">{t.upgrade.plannerSub}</p>
            <Link to="/" hash="pricing" className="btn-gold mt-5 px-6 py-2.5 text-sm">{t.upgrade.cta}</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 grid gap-4 rounded-lg border bg-card p-6 shadow-soft sm:grid-cols-2">
            <label className="text-sm text-foreground">{c.date}<input required type="date" className={field} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
            <label className="text-sm text-foreground">{c.region}<input required maxLength={120} className={field} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></label>
            <label className="text-sm text-foreground">{c.guests}<input required type="number" min={1} max={2000} className={field} value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })} /></label>
            <label className="text-sm text-foreground">{c.budget}<input required type="number" min={0} className={field} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} /></label>
            <Button type="submit" disabled={busy} className="bg-gold text-gold-foreground hover:bg-gold/90 sm:col-span-2"><Sparkles />{busy ? c.busy : c.go}</Button>
            {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
          </form>
        )}

        {plan && (
          <div className="mt-10 space-y-8">
            {plan.summary && <p className="text-lg leading-relaxed text-foreground">{plan.summary}</p>}
            <div>
              <h2 className="font-display text-2xl text-foreground">{c.steps}</h2>
              <ol className="mt-4 space-y-3">
                {plan.steps.map((s, i) => (
                  <li key={i} className="rounded-lg border bg-card p-4">
                    <p className="text-xs uppercase tracking-wide text-gold">{s.when}</p>
                    <p className="mt-1 font-medium text-foreground">{s.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{s.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
            {plan.budget.length > 0 && (
              <div>
                <h2 className="font-display text-2xl text-foreground">{c.split}</h2>
                <ul className="mt-4 divide-y rounded-lg border bg-card">
                  {plan.budget.map((b, i) => <li key={i} className="flex justify-between p-3 text-sm"><span className="text-foreground">{b.item}</span><span className="text-muted-foreground">{b.amount.toLocaleString(lang)} €</span></li>)}
                </ul>
              </div>
            )}
            <p className="text-xs text-muted-foreground">{c.note}</p>
          </div>
        )}

        <div className="mt-14">
          <h2 className="font-display text-2xl text-foreground">{c.favs}</h2>
          {favs.isError ? <p className="mt-3 text-sm text-muted-foreground">{c.favErr}</p>
            : saved.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{c.noFavs} <Link to="/vendors" className="text-gold underline">{c.browse}</Link></p>
            : (
              <div className="mt-4 overflow-x-auto rounded-lg border bg-card">
                <table className="w-full text-sm">
                  <thead><tr className="border-b text-left text-muted-foreground"><th className="p-3"></th><th className="p-3">{c.cat}</th><th className="p-3">{c.loc}</th><th className="p-3">{c.rating}</th><th className="p-3"></th></tr></thead>
                  <tbody>
                    {saved.map((v) => (
                      <tr key={v.id} className="border-b last:border-0">
                        <td className="p-3 font-medium text-foreground">{v.name}</td>
                        <td className="p-3 text-muted-foreground">{v.categories.map((n) => t.vendors.cats[n]).join(" · ")}</td>
                        <td className="p-3 text-muted-foreground">{v.location[lang]}</td>
                        <td className="p-3 text-muted-foreground">{v.rating}</td>
                        <td className="p-3"><Button variant="ghost" size="sm" onClick={async () => { await toggleFn({ data: { vendorId: v.id, on: false } }); qc.invalidateQueries({ queryKey: ["favorites"] }); }}><Heart className="fill-gold text-gold" />{c.remove}</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </div>
      </section>
    </PageShell>
  );
}
