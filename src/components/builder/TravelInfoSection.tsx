import { Plane, BedDouble, ExternalLink, CalendarDays, Plus, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { type Lang, tr } from "@/lib/invitationData";

export type LangText = Partial<Record<Lang, string>>;

export interface ItineraryDay {
  id: string;
  title: LangText;
  dateTime: string;      // ISO date-time string
  location: LangText;
  mapQuery?: string;
  dressCode: LangText;
  rsvpLabel?: LangText;  // optional per-day RSVP label
}

export interface TravelInfo {
  enabled: boolean;
  accommodation: { enabled: boolean; title: LangText; description: LangText; url?: string };
  transport: { enabled: boolean; description: LangText };
  itinerary: { enabled: boolean; days: ItineraryDay[] };
}

export const emptyTravelInfo = (): TravelInfo => ({
  enabled: false,
  accommodation: { enabled: true, title: {}, description: {}, url: "" },
  transport: { enabled: true, description: {} },
  itinerary: {
    enabled: false,
    days: [
      { id: "welcome", title: { el: "Welcome Party", en: "Welcome Party" }, dateTime: "", location: {}, mapQuery: "", dressCode: { el: "Smart Casual" } },
      { id: "wedding", title: { el: "Ημέρα Γάμου", en: "Wedding Day" }, dateTime: "", location: {}, mapQuery: "", dressCode: { el: "Επίσημη Ενδυμασία / Black Tie" } },
      { id: "farewell", title: { el: "Farewell Brunch", en: "Farewell Brunch" }, dateTime: "", location: {}, mapQuery: "", dressCode: { el: "Casual" } },
    ],
  },
});

interface EditorProps { value: TravelInfo; onChange: (v: TravelInfo) => void; lang: Lang }

export function TravelInfoEditor({ value, onChange, lang }: EditorProps) {
  const set = (p: Partial<TravelInfo>) => onChange({ ...value, ...p });

  const setDay = (idx: number, patch: Partial<ItineraryDay>) =>
    set({
      itinerary: {
        ...value.itinerary,
        days: value.itinerary.days.map((d, i) => (i === idx ? { ...d, ...patch } : d)),
      },
    });

  const addDay = () =>
    set({
      itinerary: {
        ...value.itinerary,
        days: [
          ...value.itinerary.days,
          { id: `day-${Date.now()}`, title: {}, dateTime: "", location: {}, mapQuery: "", dressCode: {} },
        ],
      },
    });

  const removeDay = (idx: number) =>
    set({
      itinerary: {
        ...value.itinerary,
        days: value.itinerary.days.filter((_, i) => i !== idx),
      },
    });

  return (
    <div className="space-y-4 rounded-xl border p-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Ταξίδι, Διαμονή &amp; Πρόγραμμα</Label>
        <Switch checked={value.enabled} onCheckedChange={(enabled) => set({ enabled })} />
      </div>

      {value.enabled && (
        <>
          {/* Accommodation */}
          <div className="space-y-2 border-t pt-3">
            <div className="flex items-center justify-between">
              <Label className="font-medium">🏨 Προτεινόμενη Διαμονή</Label>
              <Switch
                checked={value.accommodation.enabled}
                onCheckedChange={(enabled) =>
                  set({ accommodation: { ...value.accommodation, enabled } })
                }
              />
            </div>
            {value.accommodation.enabled && (
              <>
                <Input
                  placeholder="Τίτλος (π.χ. «Ξενοδοχείο Αστήρ»)"
                  value={value.accommodation.title[lang] ?? ""}
                  onChange={(e) =>
                    set({ accommodation: { ...value.accommodation, title: { ...value.accommodation.title, [lang]: e.target.value } } })
                  }
                />
                <Textarea
                  placeholder="Περιγραφή, τιμές, κωδικός έκπτωσης…"
                  value={value.accommodation.description[lang] ?? ""}
                  onChange={(e) =>
                    set({ accommodation: { ...value.accommodation, description: { ...value.accommodation.description, [lang]: e.target.value } } })
                  }
                />
                <Input
                  type="url"
                  placeholder="https://booking-link (προαιρετικό)"
                  value={value.accommodation.url ?? ""}
                  onChange={(e) =>
                    set({ accommodation: { ...value.accommodation, url: e.target.value } })
                  }
                />
              </>
            )}
          </div>

          {/* Transport */}
          <div className="space-y-2 border-t pt-3">
            <div className="flex items-center justify-between">
              <Label className="font-medium">✈️ Μετακίνηση &amp; Transfer</Label>
              <Switch
                checked={value.transport.enabled}
                onCheckedChange={(enabled) =>
                  set({ transport: { ...value.transport, enabled } })
                }
              />
            </div>
            {value.transport.enabled && (
              <Textarea
                placeholder="Δρομολόγια shuttle, ταξί, οδηγίες από αεροδρόμιο…"
                value={value.transport.description[lang] ?? ""}
                onChange={(e) =>
                  set({ transport: { ...value.transport, description: { ...value.transport.description, [lang]: e.target.value } } })
                }
              />
            )}
          </div>

          {/* Multi-day itinerary */}
          <div className="space-y-3 border-t pt-3">
            <div className="flex items-center justify-between">
              <Label className="font-medium">📅 Πολυήμερο Πρόγραμμα</Label>
              <Switch
                checked={value.itinerary.enabled}
                onCheckedChange={(enabled) =>
                  set({ itinerary: { ...value.itinerary, enabled } })
                }
              />
            </div>
            {value.itinerary.enabled && (
              <div className="space-y-4">
                {value.itinerary.days.map((day, idx) => (
                  <div key={day.id} className="rounded-lg border bg-muted/30 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{day.title[lang] || day.title.el || `Ημέρα ${idx + 1}`}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => removeDay(idx)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <Input
                      placeholder="Τίτλος ημέρας (π.χ. Welcome Party)"
                      value={day.title[lang] ?? ""}
                      onChange={(e) => setDay(idx, { title: { ...day.title, [lang]: e.target.value } })}
                    />
                    <Input
                      type="datetime-local"
                      value={day.dateTime}
                      onChange={(e) => setDay(idx, { dateTime: e.target.value })}
                    />
                    <Input
                      placeholder="Τοποθεσία (για εμφάνιση)"
                      value={day.location[lang] ?? ""}
                      onChange={(e) => setDay(idx, { location: { ...day.location, [lang]: e.target.value } })}
                    />
                    <Input
                      placeholder="Google Maps αναζήτηση (για χάρτη)"
                      value={day.mapQuery ?? ""}
                      onChange={(e) => setDay(idx, { mapQuery: e.target.value })}
                    />
                    <Input
                      placeholder="Dress Code"
                      value={day.dressCode[lang] ?? ""}
                      onChange={(e) => setDay(idx, { dressCode: { ...day.dressCode, [lang]: e.target.value } })}
                    />
                  </div>
                ))}
                <Button size="sm" variant="outline" className="w-full" onClick={addDay}>
                  <Plus className="mr-2 h-3.5 w-3.5" />
                  Προσθήκη Ημέρας
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

const pick = (t: LangText, lang: Lang) => t[lang] || t.el || t.en || "";

const fmtDateTime = (iso: string, lang: Lang) => {
  if (!iso) return "";
  try {
    const locale = lang === "el" ? "el-GR" : lang === "it" ? "it-IT" : lang === "de" ? "de-DE" : "en-GB";
    return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  } catch { return iso; }
};

/** Public view rendered inside the invitation. */
export function TravelInfoView({ value, lang }: { value: TravelInfo; lang: Lang }) {
  if (!value?.enabled) return null;
  const a = value.accommodation;
  const t = value.transport;
  const showA = a.enabled && (pick(a.title, lang) || pick(a.description, lang));
  const showT = t.enabled && pick(t.description, lang);
  const itin = value.itinerary;
  const showI = itin?.enabled && (itin.days?.length ?? 0) > 0;

  if (!showA && !showT && !showI) return null;

  const card = "rounded-xl border bg-white/60 p-5 text-left backdrop-blur";
  const style = { borderColor: "var(--invite-accent)" };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Accommodation + Transport row */}
      {(showA || showT) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {showA && (
            <div className={card} style={style}>
              <BedDouble className="mb-2 h-5 w-5" style={{ color: "var(--invite-accent)" }} />
              <h4 className="font-semibold">{pick(a.title, lang) || tr(lang, "stay")}</h4>
              <p className="mt-1 whitespace-pre-line text-sm opacity-80">{pick(a.description, lang)}</p>
              {a.url && /^https?:\/\//.test(a.url) && (
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline">
                  {tr(lang, "book")} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
          {showT && (
            <div className={card} style={style}>
              <Plane className="mb-2 h-5 w-5" style={{ color: "var(--invite-accent)" }} />
              <h4 className="font-semibold">{tr(lang, "transport")}</h4>
              <p className="mt-1 whitespace-pre-line text-sm opacity-80">{pick(t.description, lang)}</p>
            </div>
          )}
        </div>
      )}

      {/* Multi-day itinerary timeline */}
      {showI && (
        <div className={card} style={style}>
          <CalendarDays className="mb-3 h-5 w-5" style={{ color: "var(--invite-accent)" }} />
          <h4 className="mb-4 font-semibold">
            {lang === "el" ? "Πρόγραμμα Εκδηλώσεων" : lang === "it" ? "Programma degli eventi" : "Event Schedule"}
          </h4>
          <ol className="space-y-4">
            {itin.days.map((day, idx) => {
              const dayTitle = pick(day.title, lang);
              const loc = pick(day.location, lang);
              const dress = pick(day.dressCode, lang);
              const mapSrc = day.mapQuery
                ? `https://www.google.com/maps?q=${encodeURIComponent(day.mapQuery)}&output=embed`
                : null;
              return (
                <li key={day.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ background: "var(--invite-accent)" }}
                    >
                      {idx + 1}
                    </span>
                    {idx < itin.days.length - 1 && (
                      <div className="mt-1 h-full w-px" style={{ background: "var(--invite-accent)", opacity: 0.3 }} />
                    )}
                  </div>
                  <div className="pb-4">
                    <p className="font-semibold">{dayTitle}</p>
                    {day.dateTime && (
                      <p className="text-sm opacity-70">{fmtDateTime(day.dateTime, lang)}</p>
                    )}
                    {loc && <p className="text-sm opacity-70">📍 {loc}</p>}
                    {dress && <p className="text-sm opacity-70">👗 {dress}</p>}
                    {mapSrc && (
                      <iframe
                        title={`map-${day.id}`}
                        src={mapSrc}
                        loading="lazy"
                        className="mt-2 h-36 w-full rounded-lg border-0"
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
