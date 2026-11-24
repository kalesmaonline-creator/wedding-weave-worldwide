// Browser-safe: maps a real vendor profile (free-text category and city) onto the local SEO pages.
// Matching is deliberately conservative: when in doubt a vendor is not placed on a page.

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const CITY_RULES: Array<[string, string[]]> = [
  ["athina", ["athin", "αθην", "nea ionia", "νεα ιωνια"]],
  ["thessaloniki", ["thessalon", "θεσσαλον", "kalamaria", "καλαμαρι", "αξιος", "axios"]],
  ["patra", ["patra", "πατρα"]],
  ["irakleio", ["irakli", "heraklion", "ηρακλ"]],
  ["larisa", ["larisa", "λαρισ"]],
  ["volos", ["volos", "βολος", "βολο"]],
  ["ioannina", ["ioannin", "ιωαννιν"]],
  ["chania", ["chania", "hania", "xania", "χανι"]],
  ["kavala", ["kavala", "καβαλ"]],
  ["kalamata", ["kalamata", "καλαματ"]],
  ["rodos", ["rodos", "rhodes", "ροδο"]],
  ["notia-proastia", ["glyfada", "γλυφαδ", "voula", "βουλα", "vouliagmeni", "βουλιαγμενη", "alimos", "αλιμος"]],
];

const CATEGORY_RULES: Array<[string, string[]]> = [
  ["ktimata-choroi-ekdiloseon", ["venue", "κτημα", "κτηματα"]],
  ["fotografoi-videografoi", ["photography", "photographer", "videograph", "φωτογραφ", "βιντεο"]],
  ["dj-ichitiki-kalypsi", ["dj", "ηχητικ"]],
  ["catering-trofodosia", ["catering", "τροφοδοσ"]],
  ["anthostolismos-diakosmisi", ["decor", "flowers", "floral", "λουλουδ", "διακοσμ", "ανθοστολ"]],
  ["zacharoplasteia-tourtes", ["sweet", "cake", "ζαχαροπλαστ", "τουρτ"]],
  ["mpomponieres-prosklitiria", ["favors", "μπομπονιερ", "stationery", "προσκλητηρι"]],
  ["animation-paidika-parti", ["animation", "kids party", "παιδικ"]],
  ["live-mousiki-sygkrotimata", ["live band", "live music", "συγκροτημα"]],
  ["event-planners-diorganosi", ["planner", "planning", "οργανωση γαμου", "διοργανωση"]],
];

export type VendorLike = { category: string; categories: string[] | null; city: string };

export function vendorCitySlug(city: string): string | null {
  const c = fold(city);
  return CITY_RULES.find(([, keys]) => keys.some((k) => c.includes(k)))?.[0] ?? null;
}

export function vendorCategorySlugs(v: Pick<VendorLike, "category" | "categories">): string[] {
  const tokens = [v.category, ...(v.categories ?? [])].map(fold).filter((t) => t && !t.includes("booth"));
  return CATEGORY_RULES.filter(([, keys]) => tokens.some((t) => keys.some((k) => (k === "dj" ? /(^|[^a-z])dj([^a-z]|$)/.test(t) : t.includes(k))))).map(([slug]) => slug);
}

export const vendorMatches = (v: VendorLike, categorySlug: string, citySlug: string) =>
  vendorCitySlug(v.city) === citySlug && vendorCategorySlugs(v).includes(categorySlug);
