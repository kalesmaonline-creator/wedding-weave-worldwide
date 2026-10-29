import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { useI18n, type Lang } from "@/lib/i18n";
import { clearDraft, loadDraft, loadDraftTheme, track } from "@/lib/draft";
import { isThemeId } from "@/lib/invitation-themes";

export const Route = createFileRoute("/_authenticated/space")({
  head: () => ({ meta: [{ title: "Ο χώρος μας — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: SpacePage,
});

type To = "/invitation" | "/guests" | "/planner" | "/vendors" | "/day" | "/requests";
type Tool = { to: To; t: string; d: string };
const P: Record<Lang, { step: string; of: string; next: string; phases: { t: string; tools: Tool[] }[] }> = {
  el: { step: "Βήμα", of: "από 4", next: "Επόμενο βήμα", phases: [
    { t: "Προσκλητήριο", tools: [{ to: "/invitation", t: "Προσκλητήριο", d: "Σχέδιο, αποστολή σε WhatsApp/email, QR & PDF." }] },
    { t: "Καλεσμένοι & RSVP", tools: [{ to: "/guests", t: "Καλεσμένοι", d: "Λίστα, προσωπικά links και απαντήσεις." }] },
    { t: "Οργάνωση", tools: [
      { to: "/day", t: "Θέσεις τραπεζιών", d: "Τοποθετήστε τους καλεσμένους στα τραπέζια." },
      { to: "/planner", t: "AI Planner & προϋπολογισμός", d: "Πλάνο, κόστη και καθήκοντα." },
      { to: "/vendors", t: "Επαγγελματίες", d: "Βρείτε συνεργάτες και ζητήστε προσφορά." },
      { to: "/requests", t: "Αιτήματα προσφορών", d: "Οι απαντήσεις των επαγγελματιών." }] },
    { t: "Η μέρα του γάμου", tools: [{ to: "/day", t: "Check-in, DJ & catering", d: "Είσοδος, μουσική λίστα και εξαγωγή μενού." }] },
  ] },
  en: { step: "Step", of: "of 4", next: "Next step", phases: [
    { t: "Invitation", tools: [{ to: "/invitation", t: "Invitation", d: "Design, send via WhatsApp/email, QR & PDF." }] },
    { t: "Guests & RSVP", tools: [{ to: "/guests", t: "Guests", d: "List, personal links and replies." }] },
    { t: "Planning", tools: [
      { to: "/day", t: "Seating", d: "Place your guests at tables." },
      { to: "/planner", t: "AI Planner & budget", d: "Plan, costs and tasks." },
      { to: "/vendors", t: "Professionals", d: "Find partners and request quotes." },
      { to: "/requests", t: "Quote requests", d: "Replies from professionals." }] },
    { t: "The wedding day", tools: [{ to: "/day", t: "Check-in, DJ & catering", d: "Door list, music lists and menu export." }] },
  ] },
  it: { step: "Passo", of: "di 4", next: "Passo successivo", phases: [
    { t: "Partecipazione", tools: [{ to: "/invitation", t: "Partecipazione", d: "Design, invio su WhatsApp/email, QR e PDF." }] },
    { t: "Ospiti e RSVP", tools: [{ to: "/guests", t: "Ospiti", d: "Lista, link personali e risposte." }] },
    { t: "Organizzazione", tools: [
      { to: "/day", t: "Tavoli", d: "Assegna gli ospiti ai tavoli." },
      { to: "/planner", t: "AI Planner e budget", d: "Piano, costi e compiti." },
      { to: "/vendors", t: "Professionisti", d: "Trova partner e chiedi preventivi." },
      { to: "/requests", t: "Richieste di preventivo", d: "Le risposte dei professionisti." }] },
    { t: "Il giorno del matrimonio", tools: [{ to: "/day", t: "Check-in, DJ e catering", d: "Ingresso, playlist ed export menù." }] },
  ] },
};

function SpacePage() {
  const { lang } = useI18n();
  const c = P[lang];
  const { session } = useSession();
  const userId = session?.user.id;
  const [current, setCurrent] = useState(0);
  const [view, setView] = useState(0);

  useEffect(() => {
    if (!userId) return;
    track("opened_space");
    (async () => {
      // Link the device draft to the account, without overwriting an existing invitation.
      const draft = loadDraft();
      const { data: inv } = await supabase.from("wedding_invitations").select("names,event_date").eq("user_id", userId).maybeSingle();
      if (draft?.names && !inv?.names) {
        const { error } = await supabase.from("wedding_invitations").upsert({
          user_id: userId, names: draft.names.slice(0, 120), event_date: draft.event_date || null, event_time: draft.event_time || null,
          ceremony: draft.ceremony || null, reception: draft.reception || null, message: draft.message || null, updated_at: new Date().toISOString(),
          ...(isThemeId(loadDraftTheme()) ? { theme: loadDraftTheme() as string } : {}),
        });
        if (!error) clearDraft();
      } else if (draft && inv?.names) clearDraft();
      const hasInv = !!(inv?.names || draft?.names);
      const { count } = await supabase.from("wedding_guests").select("id", { count: "exact", head: true }).eq("user_id", userId);
      const date = inv?.event_date ?? draft?.event_date;
      const soon = date ? new Date(`${date}T12:00:00`).getTime() - Date.now() < 7 * 864e5 : false;
      const step = !hasInv ? 0 : !count ? 1 : soon ? 3 : 2;
      setCurrent(step); setView(step);
    })();
  }, [userId]);

  return (
    <PageShell>
      <div className="mx-auto max-w-xl px-5 py-8">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{c.step} {view + 1} {c.of}</p>
          <button type="button" disabled={view >= 3} onClick={() => setView((v) => Math.min(3, v + 1))} className="btn-gold min-h-12 px-5 disabled:opacity-40">{c.next} →</button>
        </div>
        <ol className="mt-6 space-y-6">
          {c.phases.map((ph, i) => {
            const on = i === view;
            return (
              <li key={ph.t} className={on ? "" : "opacity-50 transition hover:opacity-100"}>
                <button type="button" onClick={() => setView(i)} className="flex min-h-12 w-full items-center gap-3 text-left">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${on ? "bg-gold text-gold-foreground" : "bg-muted text-muted-foreground"}`}>{i < current ? "✓" : i + 1}</span>
                  <span className="font-display text-xl">{ph.t}</span>
                </button>
                <div className="mt-2 space-y-2 pl-12">
                  {ph.tools.map((tool) => (
                    <Link key={tool.t} to={tool.to} className={`block rounded-xl border p-4 ${on ? "border-gold" : ""}`}>
                      <p className="font-medium">{tool.t}</p>
                      <p className="text-sm text-muted-foreground">{tool.d}</p>
                    </Link>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </PageShell>
  );
}
