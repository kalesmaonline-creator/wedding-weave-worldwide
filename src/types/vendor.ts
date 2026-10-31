// 19 vendor categories — same as kalesma.online/vendors.
// IMPORTANT: `value` slugs must match existing DB entries — do not rename.
export const VENDOR_CATEGORIES = [
  { value: "photo", label: "Φωτογράφοι" },
  { value: "dj", label: "DJ / Μουσική" },
  { value: "venue", label: "Κτήματα / Venue" },
  { value: "catering", label: "Catering" },
  { value: "flowers", label: "Ανθοστολισμός" },
  { value: "decor", label: "Decor" },
  { value: "beauty", label: "Νυφική ομορφιά" },
  { value: "cakes", label: "Τούρτες & candy bar" },
  { value: "favors", label: "Μπομπονιέρες & δώρα" },
  { value: "hotels", label: "Ξενοδοχεία & διαμονή" },
  { value: "print", label: "Προσκλητήρια & Εκτυπώσεις" },
  { value: "attire", label: "Νυφικά & Κοστούμια" },
  { value: "rings", label: "Βέρες & Κοσμήματα" },
  { value: "photobooth", label: "Photo Booth" },
  { value: "planner", label: "Οργάνωση Γάμου / Wedding Planner" },
  { value: "bar", label: "Cocktail Bar / Κινητό Bar" },
  { value: "cars", label: "Αυτοκίνητα & Μεταφορές Γάμου" },
  { value: "livemusic", label: "Ζωντανή Μουσική / Μπάντες & Σαξόφωνο" },
  { value: "fireworks", label: "Πυροτεχνήματα & Εφέ" },
] as const;

export type VendorCategory = (typeof VENDOR_CATEGORIES)[number]["value"];

export interface Vendor {
  id: string;
  name: string;
  categories: string[]; // replaces legacy category: string
  region?: string;
  email?: string;
  phone?: string;
}

/** Back-compat: read categories from either the new array or the old scalar. */
export const getCategories = (
  v: { categories?: string[]; category?: string },
): string[] =>
  v.categories?.length ? v.categories : v.category ? [v.category] : [];

/** ANY-match (array-contains-any). Empty selection = show all. */
export const matchesCategories = (
  v: { categories?: string[]; category?: string },
  selected: string[],
) =>
  selected.length === 0 ||
  getCategories(v).some((c) => selected.includes(c));
