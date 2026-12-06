// Targeted questions on the quote-request form, per professional specialty.
// Browser-safe: used by the form (render) and the server (validation + whitelisting of stored keys).
import type { Lang } from "@/lib/i18n";

type L = Record<Lang, string>;
export type QuoteQuestion =
  | { id: string; type: "choice"; label: L; options: { value: string; label: L }[] }
  | { id: string; type: "yesno"; label: L }
  | { id: string; type: "text"; label: L; max: number };

const yes: L = { el: "Ναι", en: "Yes", it: "Sì" };
const no: L = { el: "Όχι", en: "No", it: "No" };
export const YESNO = [{ value: "yes", label: yes }, { value: "no", label: no }];

type Group = "venue" | "photo" | "music" | "other";
const QUESTIONS: Record<Group, QuoteQuestion[]> = {
  venue: [
    { id: "service", type: "choice", label: { el: "Τύπος σερβιρίσματος", en: "Service style", it: "Tipo di servizio" }, options: [
      { value: "plated", label: { el: "Σερβιριστό", en: "Plated", it: "Al piatto" } },
      { value: "buffet", label: { el: "Μπουφές", en: "Buffet", it: "Buffet" } },
    ] },
    { id: "space", type: "choice", label: { el: "Χώρος", en: "Space", it: "Spazio" }, options: [
      { value: "outdoor", label: { el: "Ανοιχτός", en: "Outdoor", it: "All'aperto" } },
      { value: "indoor", label: { el: "Κλειστός", en: "Indoor", it: "Al chiuso" } },
      { value: "both", label: { el: "Και τα δύο", en: "Both", it: "Entrambi" } },
    ] },
    { id: "dietary", type: "text", max: 300, label: { el: "Διατροφικές ανάγκες (προαιρετικά)", en: "Dietary needs (optional)", it: "Esigenze alimentari (facoltativo)" } },
  ],
  photo: [
    { id: "hours", type: "text", max: 60, label: { el: "Ώρες κάλυψης", en: "Hours of coverage", it: "Ore di copertura" } },
    { id: "prep", type: "yesno", label: { el: "Κάλυψη προετοιμασίας", en: "Getting-ready coverage", it: "Copertura preparativi" } },
    { id: "video", type: "yesno", label: { el: "Βίντεο", en: "Video", it: "Video" } },
    { id: "drone", type: "yesno", label: { el: "Drone", en: "Drone", it: "Drone" } },
    { id: "prewedding", type: "yesno", label: { el: "Pre-wedding", en: "Pre-wedding shoot", it: "Servizio pre-wedding" } },
  ],
  music: [
    { id: "hours", type: "text", max: 60, label: { el: "Ώρες κάλυψης", en: "Hours of coverage", it: "Ore di copertura" } },
    { id: "scope", type: "choice", label: { el: "Πού χρειάζεται μουσική", en: "Where music is needed", it: "Dove serve la musica" }, options: [
      { value: "reception", label: { el: "Μόνο δεξίωση", en: "Reception only", it: "Solo ricevimento" } },
      { value: "ceremony_reception", label: { el: "Τελετή και δεξίωση", en: "Ceremony and reception", it: "Cerimonia e ricevimento" } },
    ] },
    { id: "style", type: "text", max: 200, label: { el: "Ύφος μουσικής", en: "Music style", it: "Stile musicale" } },
  ],
  other: [
    { id: "need", type: "text", max: 400, label: { el: "Τι ακριβώς χρειάζεστε;", en: "What exactly do you need?", it: "Di cosa avete bisogno?" } },
  ],
};

// Indexes follow dictionaries[lang].vendors.cats (see VendorDirectory CATEGORY_IDS).
const GROUP_BY_CATEGORY: Record<number, Group | undefined> = {
  0: "photo", 13: "photo", // Photography, Photo Booth
  1: "music", 17: "music", // DJ & Music, Live Music
  2: "venue", 3: "venue", // Venues, Catering
};

export const questionsFor = (categories: number[]): QuoteQuestion[] => {
  for (const c of categories) {
    const group = GROUP_BY_CATEGORY[c];
    if (group) return QUESTIONS[group];
  }
  return QUESTIONS.other;
};

const ALL = Object.values(QUESTIONS).flat();

/** Keeps only known question ids with valid values; returns a small JSON-safe object. */
export function sanitizeDetails(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const q of ALL) {
    const v = (raw as Record<string, unknown>)[q.id];
    if (typeof v !== "string" || !v.trim()) continue;
    if (q.type === "choice" && !q.options.some((o) => o.value === v)) continue;
    if (q.type === "yesno" && v !== "yes" && v !== "no") continue;
    out[q.id] = q.type === "text" ? v.trim().slice(0, q.max) : v;
  }
  return out;
}

/** Human-readable "Label: answer" lines in the viewer's language. */
export function describeDetails(details: Record<string, string> | null | undefined, lang: Lang): { label: string; value: string }[] {
  if (!details) return [];
  const rows: { label: string; value: string }[] = [];
  const seen = new Set<string>();
  for (const q of ALL) {
    if (seen.has(q.id)) continue;
    const v = details[q.id];
    if (!v) continue;
    seen.add(q.id);
    const value = q.type === "choice" ? q.options.find((o) => o.value === v)?.label[lang] ?? v
      : q.type === "yesno" ? (v === "yes" ? yes[lang] : no[lang]) : v;
    rows.push({ label: q.label[lang], value });
  }
  return rows;
}
