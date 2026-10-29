import type { Lang } from "@/lib/i18n";

/** Invitation looks. Each one is a self-contained artwork with fixed colours, independent of the site theme. */
export type ThemeId = "navy" | "champagne" | "olive" | "minimal" | "pastel" | "blush" | "sky" | "party" | "sunny" | "gala";
export type EventKind = "wedding" | "christening" | "kids-party" | "celebration";
export type Palette = { bg: string; fg: string; accent: string; border: string; font: string };

const SERIF = "var(--font-display, serif)";
const SANS = "var(--font-sans, sans-serif)";

export const THEMES: Record<ThemeId, Palette> = {
  navy: { bg: "#101b2d", fg: "#f7f3ea", accent: "#c9a45c", border: "rgba(201,164,92,.5)", font: SERIF },
  champagne: { bg: "#fbf7ef", fg: "#3d3528", accent: "#b8955a", border: "rgba(184,149,90,.55)", font: SERIF },
  olive: { bg: "#f3f1e7", fg: "#2f3a26", accent: "#6b7a4b", border: "rgba(107,122,75,.5)", font: SERIF },
  minimal: { bg: "#ffffff", fg: "#1c1c1c", accent: "#1c1c1c", border: "rgba(28,28,28,.25)", font: SANS },
  pastel: { bg: "#eef4fb", fg: "#3b4a63", accent: "#e7a9b9", border: "rgba(231,169,185,.7)", font: SERIF },
  blush: { bg: "#fdf1f3", fg: "#5a3340", accent: "#d98ca0", border: "rgba(217,140,160,.6)", font: SERIF },
  sky: { bg: "#eaf3fb", fg: "#26425f", accent: "#6fa8d6", border: "rgba(111,168,214,.6)", font: SERIF },
  party: { bg: "#fff6e5", fg: "#2b2350", accent: "#ff5a7a", border: "rgba(255,90,122,.55)", font: SANS },
  sunny: { bg: "#fff3b0", fg: "#1f3a5f", accent: "#ff8a00", border: "rgba(255,138,0,.6)", font: SANS },
  gala: { bg: "#1a1a1f", fg: "#f5ece6", accent: "#d9a58f", border: "rgba(217,165,143,.55)", font: SERIF },
};

export const THEME_LABELS: Record<ThemeId, Record<Lang, string>> = {
  navy: { el: "Navy & Gold", en: "Navy & Gold", it: "Navy & Gold" },
  champagne: { el: "Λευκό & Σαμπάνιας", en: "White & Champagne", it: "Bianco e Champagne" },
  olive: { el: "Ελιά / Botanical", en: "Olive / Botanical", it: "Oliva / Botanico" },
  minimal: { el: "Μινιμαλιστικό", en: "Minimalist", it: "Minimalista" },
  pastel: { el: "Παστέλ Βάπτισης", en: "Christening Pastel", it: "Pastello Battesimo" },
  blush: { el: "Απαλό ροζ", en: "Soft blush", it: "Rosa tenue" },
  sky: { el: "Γαλάζιο ουρανού", en: "Sky blue", it: "Azzurro cielo" },
  party: { el: "Πάρτι", en: "Party", it: "Festa" },
  sunny: { el: "Ηλιόλουστο", en: "Sunny", it: "Solare" },
  gala: { el: "Βραδιά gala", en: "Gala evening", it: "Serata di gala" },
};

/** The looks offered for each event type, first one is the default. */
export const THEMES_BY_KIND: Record<EventKind, ThemeId[]> = {
  wedding: ["navy", "champagne", "olive", "minimal"],
  christening: ["pastel", "blush", "sky", "champagne"],
  "kids-party": ["party", "sunny", "sky", "blush"],
  celebration: ["gala", "navy", "minimal", "champagne"],
};
export const DEFAULT_THEME: Record<EventKind, ThemeId> = {
  wedding: "navy", christening: "pastel", "kids-party": "party", celebration: "gala",
};

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === "string" && v in THEMES;
}
