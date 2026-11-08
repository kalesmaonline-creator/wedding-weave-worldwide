import type { Lang } from "@/lib/i18n";

/** Invitation looks. Each one is a self-contained artwork with fixed colours and a decorative motif, independent of the site theme. Ids are persisted: append only, never rename. */
export const THEME_IDS = [
  "navy", "champagne", "olive", "minimal", "pastel", "blush", "sky", "party", "sunny", "gala",
  // Wedding
  "lavender-watercolor", "rose-watercolor", "blue-watercolor", "navy-floral", "blush-floral", "olive-branch",
  "gold-frame", "eucalyptus", "terracotta-boho", "aegean", "lemon-grove", "burgundy-rose", "save-the-date",
  // Girl christening
  "princess-crown", "fairy-garden", "floral-wreath", "butterflies", "lilac-stars", "pink-balloon",
  // Boy christening
  "prince-crown", "hot-air-balloon", "safari", "nautical", "little-stars", "teddy-blue", "mint-leaves", "aviator",
  // Events
  "confetti", "balloons", "art-deco", "golden-anniversary", "starry-night", "garden-party",
] as const;
export type ThemeId = (typeof THEME_IDS)[number];
export type EventKind = "wedding" | "christening" | "kids-party" | "celebration";
export type Motif =
  | "none" | "watercolor" | "floral" | "olive" | "frame" | "crown" | "stars" | "butterflies" | "wreath"
  | "hot-air" | "safari" | "anchor" | "confetti" | "balloons" | "deco" | "lemons" | "plane" | "leaves" | "bear";
export type Palette = { bg: string; fg: string; accent: string; border: string; font: string; motif: Motif; wash?: string[] | undefined };

const SERIF = "var(--font-display, serif)";
const SANS = "var(--font-sans, sans-serif)";
const SCRIPT = "'Great Vibes', 'Parisienne', var(--font-display, serif)";

const p = (bg: string, fg: string, accent: string, motif: Motif, font = SERIF, wash?: string[]): Palette => ({
  bg, fg, accent, border: `${accent}88`, font, motif, wash,
});

export const THEMES: Record<ThemeId, Palette> = {
  navy: { bg: "#101b2d", fg: "#f7f3ea", accent: "#c9a45c", border: "rgba(201,164,92,.5)", font: SERIF, motif: "frame" },
  champagne: { bg: "#fbf7ef", fg: "#3d3528", accent: "#b8955a", border: "rgba(184,149,90,.55)", font: SERIF, motif: "frame" },
  olive: { bg: "#f3f1e7", fg: "#2f3a26", accent: "#6b7a4b", border: "rgba(107,122,75,.5)", font: SERIF, motif: "olive" },
  minimal: { bg: "#ffffff", fg: "#1c1c1c", accent: "#1c1c1c", border: "rgba(28,28,28,.25)", font: SANS, motif: "none" },
  pastel: { bg: "#eef4fb", fg: "#3b4a63", accent: "#e7a9b9", border: "rgba(231,169,185,.7)", font: SERIF, motif: "stars" },
  blush: { bg: "#fdf1f3", fg: "#5a3340", accent: "#d98ca0", border: "rgba(217,140,160,.6)", font: SERIF, motif: "floral" },
  sky: { bg: "#eaf3fb", fg: "#26425f", accent: "#6fa8d6", border: "rgba(111,168,214,.6)", font: SERIF, motif: "stars" },
  party: { bg: "#fff6e5", fg: "#2b2350", accent: "#ff5a7a", border: "rgba(255,90,122,.55)", font: SANS, motif: "confetti" },
  sunny: { bg: "#fff3b0", fg: "#1f3a5f", accent: "#ff8a00", border: "rgba(255,138,0,.6)", font: SANS, motif: "balloons" },
  gala: { bg: "#1a1a1f", fg: "#f5ece6", accent: "#d9a58f", border: "rgba(217,165,143,.55)", font: SERIF, motif: "deco" },

  "lavender-watercolor": p("#fbf9fc", "#4a2a5c", "#9b6fb5", "watercolor", SCRIPT, ["#c9a3dc", "#e7a6c8", "#a9b8e6"]),
  "rose-watercolor": p("#fffafa", "#6b2f3d", "#d4848f", "watercolor", SCRIPT, ["#f3b6bf", "#f7d0c2", "#e9a0b4"]),
  "blue-watercolor": p("#f9fbfd", "#1f3d63", "#5b86b8", "watercolor", SCRIPT, ["#9fc0e6", "#b7d4ea", "#c6b9e4"]),
  "navy-floral": p("#fdfcf8", "#1b2b55", "#27407a", "floral", SCRIPT),
  "blush-floral": p("#fff8f6", "#5b3340", "#d8899c", "floral", SCRIPT),
  "olive-branch": p("#f7f5ec", "#33402a", "#76875a", "olive", SCRIPT),
  "gold-frame": p("#fffdf7", "#3a3022", "#b8913f", "frame", SERIF),
  eucalyptus: p("#f4f7f3", "#2c3e35", "#7d9c8a", "leaves", SCRIPT),
  "terracotta-boho": p("#fbf3ea", "#5a3423", "#c0714c", "leaves", SERIF),
  aegean: p("#f6fafd", "#173a63", "#2f6fae", "olive", SCRIPT),
  "lemon-grove": p("#fffdf2", "#3c4a26", "#e1b52f", "lemons", SCRIPT),
  "burgundy-rose": p("#3b1220", "#fbeee9", "#d9a58f", "floral", SCRIPT),
  "save-the-date": p("#fbf9fc", "#4a2a5c", "#9b6fb5", "watercolor", SCRIPT, ["#e7a6c8", "#c9a3dc", "#b7d4ea"]),

  "princess-crown": p("#fffafb", "#c0587a", "#c9a24a", "crown", SCRIPT),
  "fairy-garden": p("#fbf7fd", "#5d3f73", "#b58bd0", "butterflies", SCRIPT),
  "floral-wreath": p("#fffaf8", "#6b3a47", "#e09aab", "wreath", SCRIPT),
  butterflies: p("#fdf8fb", "#6a3f5c", "#e3a3c4", "butterflies", SERIF),
  "lilac-stars": p("#f8f5fd", "#4d3c6e", "#c9a24a", "stars", SCRIPT),
  "pink-balloon": p("#fff6f8", "#7a3a52", "#ef9fb5", "hot-air", SERIF),

  "prince-crown": p("#f7faff", "#1f3f7a", "#c9a24a", "crown", SCRIPT),
  "hot-air-balloon": p("#f2f8fd", "#2a4766", "#7fb2dc", "hot-air", SERIF),
  safari: p("#f3f8f1", "#34503a", "#8fb38f", "safari", SANS),
  nautical: p("#f8fbff", "#16305c", "#2c5ea8", "anchor", SERIF),
  "little-stars": p("#eef4fb", "#25416b", "#c9a24a", "stars", SCRIPT),
  "teddy-blue": p("#f4f8fc", "#3a4f6b", "#9cbbd9", "bear", SERIF),
  "mint-leaves": p("#f1f9f5", "#28524a", "#7cc3ad", "leaves", SERIF),
  aviator: p("#f6f9fc", "#243a58", "#d08b3e", "plane", SANS),

  confetti: p("#fffaf0", "#2b2350", "#ff5a7a", "confetti", SANS),
  balloons: p("#f5fbff", "#23395d", "#4ba3e3", "balloons", SANS),
  "art-deco": p("#111114", "#f5ead8", "#c9a24a", "deco", SERIF),
  "golden-anniversary": p("#fbf6e9", "#4a3a1c", "#c19a3c", "frame", SCRIPT),
  "starry-night": p("#141c33", "#f2ecdf", "#e3c578", "stars", SERIF),
  "garden-party": p("#f7f9f0", "#3d4a2a", "#e58a9c", "floral", SERIF),
};

type L = Record<Lang, string>;
const l = (el: string, en: string, it: string): L => ({ el, en, it });

export const THEME_LABELS: Record<ThemeId, L> = {
  navy: l("Navy & Gold", "Navy & Gold", "Navy & Gold"),
  champagne: l("Λευκό & Σαμπάνιας", "White & Champagne", "Bianco e Champagne"),
  olive: l("Ελιά / Botanical", "Olive / Botanical", "Oliva / Botanico"),
  minimal: l("Μινιμαλιστικό", "Minimalist", "Minimalista"),
  pastel: l("Παστέλ Βάπτισης", "Christening Pastel", "Pastello Battesimo"),
  blush: l("Απαλό ροζ", "Soft blush", "Rosa tenue"),
  sky: l("Γαλάζιο ουρανού", "Sky blue", "Azzurro cielo"),
  party: l("Πάρτι", "Party", "Festa"),
  sunny: l("Ηλιόλουστο", "Sunny", "Solare"),
  gala: l("Βραδιά gala", "Gala evening", "Serata di gala"),
  "lavender-watercolor": l("Ακουαρέλα λεβάντας", "Lavender watercolor", "Acquerello lavanda"),
  "rose-watercolor": l("Ακουαρέλα τριαντάφυλλου", "Rose watercolor", "Acquerello rosa"),
  "blue-watercolor": l("Γαλάζια ακουαρέλα", "Blue watercolor", "Acquerello azzurro"),
  "navy-floral": l("Μπλε λουλούδια", "Navy florals", "Fiori blu"),
  "blush-floral": l("Ροζ λουλούδια", "Blush florals", "Fiori rosa"),
  "olive-branch": l("Κλαδί ελιάς", "Olive branch", "Ramo d'ulivo"),
  "gold-frame": l("Χρυσή κορνίζα", "Gold frame", "Cornice dorata"),
  eucalyptus: l("Ευκάλυπτος", "Eucalyptus", "Eucalipto"),
  "terracotta-boho": l("Boho τερακότα", "Terracotta boho", "Boho terracotta"),
  aegean: l("Αιγαίο", "Aegean", "Egeo"),
  "lemon-grove": l("Λεμονιές", "Lemon grove", "Limoneto"),
  "burgundy-rose": l("Μπορντό τριαντάφυλλο", "Burgundy rose", "Rosa bordeaux"),
  "save-the-date": l("Save the Date ακουαρέλα", "Save the Date watercolor", "Save the Date acquerello"),
  "princess-crown": l("Μικρή πριγκίπισσα", "Little princess", "Piccola principessa"),
  "fairy-garden": l("Κήπος νεράιδων", "Fairy garden", "Giardino delle fate"),
  "floral-wreath": l("Στεφάνι λουλουδιών", "Floral wreath", "Ghirlanda floreale"),
  butterflies: l("Πεταλούδες", "Butterflies", "Farfalle"),
  "lilac-stars": l("Λιλά αστεράκια", "Lilac stars", "Stelle lilla"),
  "pink-balloon": l("Ροζ αερόστατο", "Pink hot-air balloon", "Mongolfiera rosa"),
  "prince-crown": l("Μικρός πρίγκιπας", "Little prince", "Piccolo principe"),
  "hot-air-balloon": l("Αερόστατο & σύννεφα", "Hot-air balloon", "Mongolfiera"),
  safari: l("Σαφάρι", "Safari", "Safari"),
  nautical: l("Ναυτικό / Άγκυρα", "Nautical anchor", "Nautico"),
  "little-stars": l("Μπλε αστεράκια", "Little stars", "Stelline"),
  "teddy-blue": l("Αρκουδάκι", "Teddy bear", "Orsetto"),
  "mint-leaves": l("Μέντα & φύλλα", "Mint leaves", "Foglie menta"),
  aviator: l("Αεροπλανάκι", "Little aviator", "Piccolo aviatore"),
  confetti: l("Κομφετί", "Confetti", "Coriandoli"),
  balloons: l("Μπαλόνια", "Balloons", "Palloncini"),
  "art-deco": l("Art Deco", "Art Deco", "Art Déco"),
  "golden-anniversary": l("Χρυσή επέτειος", "Golden anniversary", "Anniversario d'oro"),
  "starry-night": l("Έναστρη βραδιά", "Starry night", "Notte stellata"),
  "garden-party": l("Garden party", "Garden party", "Garden party"),
};

/** The looks offered for each event type, first one is the default. */
export const THEMES_BY_KIND: Record<EventKind, ThemeId[]> = {
  wedding: ["navy", "lavender-watercolor", "navy-floral", "save-the-date", "rose-watercolor", "blue-watercolor", "blush-floral", "olive-branch", "aegean", "lemon-grove", "eucalyptus", "terracotta-boho", "gold-frame", "burgundy-rose", "champagne", "olive", "minimal"],
  christening: ["pastel", "princess-crown", "prince-crown", "fairy-garden", "floral-wreath", "butterflies", "lilac-stars", "pink-balloon", "hot-air-balloon", "safari", "nautical", "little-stars", "teddy-blue", "mint-leaves", "aviator", "blush", "sky", "champagne"],
  "kids-party": ["party", "confetti", "balloons", "safari", "hot-air-balloon", "aviator", "princess-crown", "prince-crown", "sunny", "sky", "blush"],
  celebration: ["gala", "art-deco", "golden-anniversary", "starry-night", "garden-party", "confetti", "navy", "minimal", "champagne"],
};
export const DEFAULT_THEME: Record<EventKind, ThemeId> = {
  wedding: "navy", christening: "pastel", "kids-party": "party", celebration: "gala",
};

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(THEMES, v);
}
