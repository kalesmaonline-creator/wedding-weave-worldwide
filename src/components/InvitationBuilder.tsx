import { useMemo, useState } from "react";
import { Palette as PaletteIcon, Globe, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import ThemeToggle from "@/components/ThemeToggle";
import AccentColorPicker, { accentVars } from "@/components/builder/AccentColorPicker";
import {
  TravelInfoEditor,
  TravelInfoView,
  type TravelInfo,
  emptyTravelInfo,
} from "@/components/builder/TravelInfoSection";
import {
  type EventCategory,
  type LayoutTheme,
  type Lang,
  themesFor,
  templateForTheme,
  PALETTES,
  STRUCTURES,
  LANGS,
  tr,
  GREEK_REGIONS,
} from "@/lib/invitationData";

export interface InvitationDraft {
  category: EventCategory;
  themeId: string;
  paletteId: string | null;
  structureId: string;
  accent: string;
  lang: Lang;
  region: string;
  mapQuery: string;
  texts: Partial<Record<Lang, string>>;
  travel: TravelInfo;
}

const CATS: { id: EventCategory; label: string }[] = [
  { id: "wedding",  label: "Γάμος" },
  { id: "baptism",  label: "Βάπτιση" },
  { id: "party",    label: "Party / Save The Date" },
];

const initial = (): InvitationDraft => {
  const t = themesFor("wedding")[0]!;
  return {
    category: "wedding",
    themeId: t.id,
    paletteId: null,
    structureId: "minimal",
    accent: t.accent,
    lang: "el",
    region: "Αχαΐα / Πάτρα",
    mapQuery: "",
    texts: { el: templateForTheme(t.id)?.body ?? "" },
    travel: emptyTravelInfo(),
  };
};

interface Props {
  initialDraft?: Partial<InvitationDraft>;
  onSave?: (d: InvitationDraft) => void;
}

export default function InvitationBuilder({ initialDraft, onSave }: Props) {
  const [d, setD] = useState<InvitationDraft>(() => ({ ...initial(), ...initialDraft }));
  const [panel, setPanel] = useState(false);

  const patch = (p: Partial<InvitationDraft>) => setD((x) => ({ ...x, ...p }));

  const themes = useMemo(() => themesFor(d.category), [d.category]);
  const theme: LayoutTheme = (themes.find((t) => t.id === d.themeId) ?? themes[0])!;
  const palette = PALETTES.find((p) => p.id === d.paletteId);
  const structure = STRUCTURES.find((s) => s.id === d.structureId) ?? STRUCTURES[0];

  const pickCategory = (category: EventCategory) => {
    const t = themesFor(category)[0] ?? themes[0];
    if (!t) return;
    setD((x) => ({
      ...x, category,
      themeId: t.id,
      accent: t.accent,
      paletteId: null,
      texts: { ...x.texts, el: templateForTheme(t.id)?.body ?? "" },
    }));
  };

  const pickTheme = (t: LayoutTheme) =>
    setD((x) => ({
      ...x,
      themeId: t.id,
      accent: t.accent,
      paletteId: null,
      texts: { ...x.texts, el: String(templateForTheme(t.id)?.body ?? x.texts.el ?? "") },
    }));

  const vars = {
    ...accentVars(palette?.primary ?? d.accent),
    ["--invite-bg" as string]:  palette?.surface ?? theme.bg,
    ["--invite-fg" as string]:  palette?.text    ?? theme.fg,
  } as React.CSSProperties;

  const text   = d.texts[d.lang] ?? d.texts.el ?? "";
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(d.mapQuery || d.region)}&output=embed`;

  const Controls = (
    <div className="space-y-5">
      {/* Close button (mobile only) */}
      <button className="absolute right-3 top-3 lg:hidden" onClick={() => setPanel(false)} aria-label="Κλείσιμο">
        <X className="h-5 w-5" />
      </button>

      {/* Category */}
      <div className="flex gap-2">
        {CATS.map((c) => (
          <Button
            key={c.id}
            size="sm"
            variant={d.category === c.id ? "default" : "outline"}
            onClick={() => pickCategory(c.id)}
          >
            {c.label}
          </Button>
        ))}
      </div>

      {/* Theme grid */}
      <div>
        <p className="mb-2 text-sm font-medium">Σχεδιασμός ({themes.length} layouts)</p>
        <div className="grid grid-cols-2 gap-2">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => pickTheme(t)}
              className={`rounded-lg border-2 p-2 text-left text-xs ${
                d.themeId === t.id ? "border-foreground" : "border-transparent ring-1 ring-border"
              }`}
              style={{ background: t.bg, color: t.fg }}
            >
              <span className="mb-1 block h-1.5 w-8 rounded" style={{ background: t.accent }} />
              <span style={{ fontFamily: t.fontHeading }} className="text-sm">{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Structure */}
      <div>
        <p className="mb-2 text-sm font-medium">Δομή</p>
        <div className="flex flex-wrap gap-2">
          {STRUCTURES.map((s) => (
            <Button
              key={s.id}
              size="sm"
              variant={d.structureId === s.id ? "default" : "outline"}
              onClick={() => patch({ structureId: s.id })}
            >
              {s.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Palette */}
      <div>
        <p className="mb-2 text-sm font-medium">Παλέτα χρωμάτων</p>
        <div className="flex flex-wrap gap-2">
          {PALETTES.map((p) => (
            <button
              key={p.id}
              onClick={() => patch({ paletteId: p.id, accent: p.primary })}
              title={p.name}
              className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${
                d.paletteId === p.id ? "border-foreground" : ""
              }`}
            >
              <span className="h-4 w-4 rounded-full" style={{ background: p.primary }} />
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Accent colour */}
      <AccentColorPicker
        value={d.accent}
        onChange={(accent) => patch({ accent, paletteId: null })}
      />

      {/* Language */}
      <div>
        <p className="mb-2 text-sm font-medium">Γλώσσα κειμένου</p>
        <div className="flex gap-2">
          {LANGS.map((l) => (
            <Button
              key={l.code}
              size="sm"
              variant={d.lang === l.code ? "default" : "outline"}
              onClick={() => patch({ lang: l.code })}
            >
              {l.label}
            </Button>
          ))}
        </div>
        <Textarea
          className="mt-2 min-h-[180px]"
          value={text}
          onChange={(e) => patch({ texts: { ...d.texts, [d.lang]: e.target.value } })}
          placeholder={d.lang === "el" ? "Κείμενο προσκλητηρίου" : "Translate the invitation text…"}
        />
      </div>

      {/* Location */}
      <div className="space-y-2">
        <p className="text-sm font-medium">Τοποθεσία (όλη η Ελλάδα)</p>
        <select
          value={d.region}
          onChange={(e) => patch({ region: e.target.value })}
          className="h-10 w-full rounded-md border bg-background px-2 text-sm"
        >
          {GREEK_REGIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
        <Input
          placeholder="Διεύθυνση / όνομα χώρου (Google Maps)"
          value={d.mapQuery}
          onChange={(e) => patch({ mapQuery: e.target.value })}
        />
      </div>

      {/* Travel info */}
      <TravelInfoEditor
        value={d.travel}
        onChange={(travel) => patch({ travel })}
        lang={d.lang}
      />

      {onSave && (
        <Button className="w-full" onClick={() => onSave(d)}>
          Αποθήκευση προσκλητηρίου
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl p-4">
      {/* Top bar */}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Badge variant="secondary" className="gap-1 whitespace-normal text-center">
          <Globe className="h-3.5 w-3.5 shrink-0" />
          Multi-Language Support | Γάμοι &amp; Εκδηλώσεις σε όλη την Ελλάδα &amp; Destination Weddings (GR / EN / DE)
        </Badge>
        <ThemeToggle />
      </header>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Sidebar controls */}
        <div
          className={[
            "space-y-5",
            panel
              ? "fixed inset-x-0 bottom-0 z-50 max-h-[80vh] overflow-y-auto rounded-t-2xl border bg-background p-4 shadow-2xl"
              : "hidden",
            "lg:static lg:block lg:max-h-none lg:rounded-none lg:border-0 lg:p-0 lg:shadow-none",
          ].join(" ")}
        >
          {Controls}
        </div>

        {/* Live preview */}
        <div
          style={{
            ...vars,
            background: "var(--invite-bg)",
            color: "var(--invite-fg)",
            fontFamily: theme.fontBody,
            borderRadius: theme.radius,
          }}
          className="min-h-[600px] overflow-hidden border p-4 sm:p-8"
        >
          <div
            className={`mx-auto max-w-xl px-6 ${structure.cls}`}
            style={{ borderColor: "var(--invite-accent)" }}
          >
            <h2
              style={{ fontFamily: theme.fontHeading, color: "var(--invite-accent)" }}
              className="text-4xl"
            >
              {theme.name}
            </h2>
            <p className="whitespace-pre-line text-lg leading-relaxed">{text}</p>
            <Button
              style={{
                background: "var(--invite-accent)",
                color: "var(--invite-accent-fg)",
                borderRadius: theme.radius,
              }}
              className="h-12 px-8"
            >
              {tr(d.lang, "rsvp")}
            </Button>
          </div>

          <div className="mt-8">
            <TravelInfoView value={d.travel} lang={d.lang} />
          </div>

          {(d.mapQuery || d.region) && (
            <iframe
              title="map"
              src={mapSrc}
              loading="lazy"
              className="mx-auto mt-8 h-60 w-full max-w-xl rounded-lg border-0"
            />
          )}
        </div>
      </div>

      {/* Mobile fab */}
      <Button
        className="fixed bottom-4 right-4 z-40 h-12 rounded-full shadow-lg lg:hidden"
        onClick={() => setPanel(true)}
      >
        <PaletteIcon className="mr-2 h-4 w-4" />
        Προσαρμογή
      </Button>
    </div>
  );
}
