import { Check, Minus } from "lucide-react";
import type { Lang } from "@/lib/i18n";

// Rows reuse only features already promised in the homepage plan descriptions.
const COPY: Record<Lang, { title: string; feature: string; cols: [string, string, string]; rows: [string, (boolean | string)[]][] }> = {
  el: { title: "Αναλυτική σύγκριση πακέτων", feature: "Λειτουργία", cols: ["Δωρεάν", "Basic", "Premium"], rows: [
    ["Καλεσμένοι", ["έως 20", "έως 150", "Απεριόριστοι"]],
    ["Ψηφιακό προσκλητήριο", [true, true, true]],
    ["Αυτόματο RSVP", [true, true, true]],
    ["Διατροφικές προτιμήσεις", [true, true, true]],
    ["Διαδραστικοί χάρτες", [false, false, true]],
    ["Ταξιδιωτικές πληροφορίες", [false, false, true]],
    ["Πληρωμή", ["—", "Εφάπαξ", "Εφάπαξ"]],
    ["Για ποιον είναι", ["Δοκιμή και μικρές εκδηλώσεις", "Γάμοι και βαπτίσεις έως 150 καλεσμένους", "Μεγάλες λίστες και destination γάμοι"]],
  ] },
  en: { title: "Detailed plan comparison", feature: "Feature", cols: ["Free", "Basic", "Premium"], rows: [
    ["Guests", ["up to 20", "up to 150", "Unlimited"]],
    ["Digital invitation", [true, true, true]],
    ["Automatic RSVP", [true, true, true]],
    ["Dietary preferences", [true, true, true]],
    ["Interactive maps", [false, false, true]],
    ["Travel info", [false, false, true]],
    ["Payment", ["—", "One-off", "One-off"]],
    ["Best for", ["Trying it out and small events", "Weddings and christenings up to 150 guests", "Large guest lists and destination weddings"]],
  ] },
  it: { title: "Confronto dettagliato dei piani", feature: "Funzione", cols: ["Gratis", "Basic", "Premium"], rows: [
    ["Invitati", ["fino a 20", "fino a 150", "Illimitati"]],
    ["Invito digitale", [true, true, true]],
    ["RSVP automatico", [true, true, true]],
    ["Preferenze alimentari", [true, true, true]],
    ["Mappe interattive", [false, false, true]],
    ["Info di viaggio", [false, false, true]],
    ["Pagamento", ["—", "Una tantum", "Una tantum"]],
    ["Ideale per", ["Provare e piccoli eventi", "Matrimoni e battesimi fino a 150 invitati", "Liste grandi e matrimoni di destinazione"]],
  ] },
};

export function PlanComparison({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return (
    <div className="mt-10">
      <h3 className="text-center font-display text-2xl">{c.title}</h3>
      <div className="mt-4 overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/40"><th scope="col" className="p-3 text-left">{c.feature}</th>{c.cols.map((h) => <th key={h} scope="col" className="p-3 text-center font-display">{h}</th>)}</tr></thead>
          <tbody>{c.rows.map(([label, vals]) => (
            <tr key={label} className="border-b last:border-0">
              <th scope="row" className="p-3 text-left font-normal">{label}</th>
              {vals.map((v, i) => <td key={i} className="p-3 text-center">{v === true ? <Check className="mx-auto h-4 w-4 text-primary" aria-label="✓" /> : v === false ? <Minus className="mx-auto h-4 w-4 text-muted-foreground" aria-label="—" /> : v}</td>)}
            </tr>))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
