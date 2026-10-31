import { useMemo, useState } from "react";
import { Leaf, WheatOff, AlertTriangle, Users, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface GuestRsvpRecord {
  guestName: string;
  rsvpStatus: "attending" | "declined" | "pending" | string;
  menuChoice?: string | null;
  allergies?: string | null;
  dietaryRestrictions?: string[] | string | null;
}
interface Props { guests: GuestRsvpRecord[]; className?: string }

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const toList = (d: GuestRsvpRecord["dietaryRestrictions"]): string[] =>
  Array.isArray(d) ? d : typeof d === "string" ? d.split(/[,;]/) : [];
const isAttending = (s: string) =>
  ["attending", "yes", "ναι", "confirmed"].includes(norm(s));
const isVegan = (t: string) => /vegan|νηστισιμ|αυστηρα/.test(t);
const isVeg = (t: string) =>
  !isVegan(t) && /vegetarian|χορτοφαγ|veg\b/.test(t);
const isGluten = (t: string) => /gluten|γλουτεν|κοιλιακ|celiac/.test(t);

export default function DietarySummaryCard({ guests, className = "" }: Props) {
  const [q, setQ] = useState("");

  const stats = useMemo(() => {
    const attending = guests.filter((g) => isAttending(g.rsvpStatus));
    let veg = 0, vegan = 0, gluten = 0;
    const notes: { guestName: string; tags: string[]; note: string }[] = [];
    for (const g of attending) {
      const blob = norm(
        [g.menuChoice ?? "", ...toList(g.dietaryRestrictions)].join(" "),
      );
      const tags: string[] = [];
      if (isVegan(blob)) { vegan++; tags.push("Vegan"); }
      else if (isVeg(blob)) { veg++; tags.push("Χορτοφάγος"); }
      if (isGluten(blob) || isGluten(norm(g.allergies ?? ""))) {
        gluten++;
        tags.push("Χωρίς γλουτένη");
      }
      const note = (g.allergies ?? "").trim();
      const custom = toList(g.dietaryRestrictions)
        .map((s) => s.trim())
        .filter((s) => s && !isVegan(norm(s)) && !isVeg(norm(s)) && !isGluten(norm(s)));
      const all = [note, ...custom].filter(Boolean).join(", ");
      if (tags.length || all) notes.push({ guestName: g.guestName, tags, note: all });
    }
    return { total: attending.length, veg, vegan, gluten, notes };
  }, [guests]);

  const filtered = useMemo(() => {
    const n = norm(q.trim());
    return n
      ? stats.notes.filter((x) =>
          norm(`${x.guestName} ${x.note} ${x.tags.join(" ")}`).includes(n),
        )
      : stats.notes;
  }, [q, stats.notes]);

  const counters = [
    { label: "Χορτοφάγοι", value: stats.veg, Icon: Leaf },
    { label: "Vegan", value: stats.vegan, Icon: Leaf },
    { label: "Χωρίς γλουτένη", value: stats.gluten, Icon: WheatOff },
  ];

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg">
          Διατροφικές ανάγκες &amp; αλλεργίες
        </CardTitle>
        <Badge variant="secondary" className="gap-1">
          <Users className="h-3.5 w-3.5" />
          {stats.total} παρόντες
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {counters.map(({ label, value, Icon }) => (
            <div key={label} className="rounded-lg border p-3 text-center">
              <Icon className="mx-auto mb-1 h-5 w-5 text-muted-foreground" />
              <div className="text-2xl font-bold">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Αναζήτηση καλεσμένου ή αλλεργίας…"
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex items-center gap-2 text-sm font-medium">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          Αλλεργίες &amp; ειδικές σημειώσεις ({filtered.length})
        </div>
        {filtered.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Δεν υπάρχουν καταχωρήσεις.
          </p>
        ) : (
          <ul className="max-h-72 divide-y overflow-y-auto rounded-md border">
            {filtered.map((x, i) => (
              <li
                key={`${x.guestName}-${i}`}
                className="flex flex-col gap-1 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="font-medium">{x.guestName}</span>
                <span className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                  {x.tags.map((t) => (
                    <Badge key={t} variant="outline">{t}</Badge>
                  ))}
                  {x.note && <span>{x.note}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
