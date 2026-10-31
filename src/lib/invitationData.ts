// Themes, text templates, palettes, i18n.
// Placeholders like [Ημερομηνία] remain user-editable after insert.
export type EventCategory = "wedding" | "baptism" | "party";

export interface LayoutTheme {
  id: string; name: string; category: EventCategory;
  bg: string; fg: string; accent: string; border: string;
  fontHeading: string; fontBody: string; radius: string;
}
export interface TextTemplate { id: string; themeId: string; title: string; body: string }

const mk = (
  category: EventCategory, id: string, name: string,
  bg: string, fg: string, accent: string,
  fontHeading = "'Playfair Display', serif",
  fontBody = "'Inter', sans-serif",
  radius = "0.75rem",
): LayoutTheme => ({ id: `${category}-${id}`, name, category, bg, fg, accent, border: accent, fontHeading, fontBody, radius });

const SCRIPT = "'Great Vibes', cursive";
const SERIF  = "'Cormorant Garamond', serif";
const SANS   = "'Montserrat', sans-serif";

export const LAYOUT_THEMES: LayoutTheme[] = [
  // Γάμος
  mk("wedding","classic-gold","Classic Gold","#FFFBF2","#2B2118","#D4AF37"),
  mk("wedding","modern-minimal","Modern Minimal","#FFFFFF","#1A1A1A","#1A1A1A",SANS,SANS,"0"),
  mk("wedding","boho-earthy","Boho Earthy","#F6EDE3","#4A3728","#B5651D",SERIF),
  mk("wedding","island-summer","Island Summer","#F2FAFD","#0E3B5C","#1E88B5",SANS),
  mk("wedding","vintage-romantic","Vintage Romantic","#FBF1EF","#5B2A35","#B76E79",SCRIPT),
  mk("wedding","elegant-royal","Elegant Royal","#14213D","#F5F0E1","#C9A227",SERIF),
  mk("wedding","rustic-woods","Rustic Woods","#EFE9DD","#33402F","#6B7F4E",SERIF),
  mk("wedding","urban-chic","Urban Chic","#EDEDED","#111111","#8C8C8C",SANS,SANS,"0.25rem"),
  mk("wedding","fairy-tale","Fairy Tale","#F7F0FF","#3F2A5C","#9B7ED9",SCRIPT,SERIF,"1.5rem"),
  mk("wedding","simple-sweet","Simple Sweet","#FFF6F7","#4A3A3D","#E8A0AC",SERIF,SANS,"1rem"),
  // Βάπτιση
  mk("baptism","teddy-bear-pastel","Teddy Bear Pastel","#FFF8EE","#6B4F3A","#E3B98A",SANS,SANS,"1.5rem"),
  mk("baptism","princess-pink","Princess Pink","#FFF0F5","#6A2E45","#F29BB8",SCRIPT,SANS,"1.5rem"),
  mk("baptism","little-sailor","Little Sailor","#F4F9FF","#12324F","#2A6FB0",SANS,SANS,"1rem"),
  mk("baptism","floral-butterflies","Floral Butterflies","#FDF5FA","#59304F","#C77DB0",SCRIPT,SERIF,"1.5rem"),
  mk("baptism","safari-jungle","Safari Jungle","#F5F2E3","#3C4A26","#7C9A3A",SANS,SANS,"1rem"),
  mk("baptism","celestial-stars","Celestial Stars","#101A3A","#F2EBD3","#E9C46A",SERIF),
  mk("baptism","classic-gold","Classic Gold","#FFFBF2","#2B2118","#D4AF37"),
  mk("baptism","boho-rainbow","Boho Rainbow","#FFF7ED","#5C3B2E","#E07A5F",SERIF,SANS,"1.5rem"),
  mk("baptism","sweet-minimal","Sweet Minimal","#FFFFFF","#2E2E2E","#A8C5DA",SANS,SANS,"0.5rem"),
  mk("baptism","little-prince","Little Prince","#EEF3FA","#1F2E52","#D9A441",SCRIPT,SERIF,"1rem"),
  // Party / Save The Date
  mk("party","modern-chic","Modern Chic","#FAFAFA","#161616","#E63946",SANS),
  mk("party","birthday-bash","Birthday Bash","#FFF4D6","#3A1C71","#FF6B6B",SANS,SANS,"1.5rem"),
  mk("party","cocktail-evening","Cocktail Evening","#1B1B2F","#F4EBD0","#E0A458",SERIF),
  mk("party","summer-beach","Summer Beach","#FFF9E8","#0B4F6C","#F4A261",SANS,SANS,"1.25rem"),
  mk("party","anniversary","Anniversary","#FBF4F0","#4B2E2E","#C08497",SCRIPT,SERIF),
  mk("party","house-warming","House Warming","#F7F3EC","#3D3A32","#8D6E63",SERIF,SANS),
  mk("party","baby-shower","Baby Shower","#F3FAFB","#3D5A66","#9AD1D4",SANS,SANS,"1.5rem"),
  mk("party","corporate-launch","Corporate Launch","#0F172A","#E2E8F0","#38BDF8",SANS,SANS,"0.25rem"),
  mk("party","retirement","Retirement","#F8F5EE","#3B3A30","#A67C37",SERIF),
  mk("party","surprise-party","Surprise Party","#1A0B2E","#FDF0FF","#FF4DA6",SANS,SANS,"1.25rem"),
];

const T = (themeId: string, title: string, body: string): TextTemplate =>
  ({ id: `${themeId}-txt`, themeId, title, body });
const W = (n: string, title: string, body: string) => T(`wedding-${n}`, title, body);
const B = (n: string, title: string, body: string) => T(`baptism-${n}`, title, body);
const P = (n: string, title: string, body: string) => T(`party-${n}`, title, body);
const WD = "[Ημερομηνία] στις [Ώρα]\n[Τοποθεσία]";

export const TEXT_TEMPLATES: TextTemplate[] = [
  W("classic-gold","Κλασικό","Με χαρά σας προσκαλούμε στον γάμο μας.\n\n[Όνομα Νύφης] & [Όνομα Γαμπρού]\n\n"+WD+"\n\nΘα χαρούμε να γιορτάσετε μαζί μας."),
  W("modern-minimal","Μινιμαλ","[Όνομα Νύφης] + [Όνομα Γαμπρού]\nΠαντρεύονται.\n\n"+WD+"\n\nRSVP μέχρι [Προθεσμία RSVP]."),
  W("boho-earthy","Boho","Ανάμεσα στη φύση και στην αγάπη, ξεκινάμε το κοινό μας ταξίδι.\n\n[Όνομα Νύφης] & [Όνομα Γαμπρού]\n"+WD+"\n\nΕλάτε ξυπόλητοι στην καρδιά μας."),
  W("island-summer","Καλοκαίρι","Ένα καλοκαίρι, ένα νησί, ένα «ναι».\n\n[Όνομα Νύφης] & [Όνομα Γαμπρού]\n"+WD+"\n\nΜας περιμένει θάλασσα και γλέντι!"),
  W("vintage-romantic","Ρομαντικό","Όπως στις παλιές ιστορίες αγάπης, σας καλούμε να γίνετε μάρτυρες του γάμου μας.\n\n[Όνομα Νύφης] & [Όνομα Γαμπρού]\n"+WD),
  W("elegant-royal","Βασιλικό","Οι οικογένειες [Επώνυμο Νύφης] και [Επώνυμο Γαμπρού] έχουν την τιμή να σας προσκαλέσουν στον γάμο των παιδιών τους.\n\n"+WD),
  W("rustic-woods","Rustic","Κάτω από τα δέντρα, με τους αγαπημένους μας.\n\n[Όνομα Νύφης] & [Όνομα Γαμπρού]\n"+WD+"\n\nΗ γιορτή θα γίνει σε εξωτερικό χώρο."),
  W("urban-chic","Urban","Σας καλούμε στο πιο όμορφο party της χρονιάς: ο γάμος μας.\n\n[Όνομα Νύφης] & [Όνομα Γαμπρού]\n"+WD+"\n\nDress code: [Dress Code]"),
  W("fairy-tale","Παραμύθι","Μια φορά κι έναν καιρό, δύο καρδιές βρέθηκαν... και ζήσανε αυτοί καλά!\n\n[Όνομα Νύφης] & [Όνομα Γαμπρού]\n"+WD),
  W("simple-sweet","Απλό","Παντρευόμαστε και θέλουμε να είστε δίπλα μας!\n\n[Όνομα Νύφης] & [Όνομα Γαμπρού]\n"+WD),
  B("teddy-bear-pastel","Αρκουδάκι","Ο μικρός μας θησαυρός βαπτίζεται και σας καλεί στη γιορτή του!\n\n[Όνομα Παιδιού]\n"+WD),
  B("princess-pink","Πριγκίπισσα","Η μικρή μας πριγκίπισσα παίρνει το όνομά της και σας περιμένει!\n\n[Όνομα Παιδιού]\n"+WD),
  B("little-sailor","Ναυτάκι","Το μικρό μας ναυτάκι σαλπάρει για τη βάπτιση!\n\n[Όνομα Παιδιού]\n"+WD),
  B("floral-butterflies","Πεταλούδες","Σαν πεταλούδα που ανοίγει τα φτερά της, η [Όνομα Παιδιού] βαπτίζεται.\n"+WD),
  B("safari-jungle","Safari","Ελάτε στη ζούγκλα! Ο μικρός μας εξερευνητής βαπτίζεται.\n\n[Όνομα Παιδιού]\n"+WD),
  B("celestial-stars","Αστέρια","Ένα νέο αστέρι φώτισε τη ζωή μας. Βαπτίζεται το αστεράκι μας.\n\n[Όνομα Παιδιού]\n"+WD),
  B("classic-gold","Κλασικό","Οι γονείς [Όνομα Γονέων] σας προσκαλούν στη βάπτιση του παιδιού τους.\n\n[Όνομα Παιδιού]\n"+WD),
  B("boho-rainbow","Rainbow","Μετά τη βροχή βγήκε το ουράνιο τόξο μας! Σας προσκαλούμε στη βάπτιση.\n\n[Όνομα Παιδιού]\n"+WD),
  B("sweet-minimal","Μινιμαλ","Βάπτιση\n[Όνομα Παιδιού]\n\n"+WD+"\n\nΜε αγάπη, [Όνομα Γονέων]"),
  B("little-prince","Μικρός Πρίγκιπας","«Το ουσιώδες είναι αόρατο στα μάτια». Ο μικρός μας πρίγκιπας βαπτίζεται.\n\n[Όνομα Παιδιού]\n"+WD),
  P("modern-chic","Modern","Σας καλούμε να γιορτάσουμε!\n\n[Τίτλος Εκδήλωσης]\n"+WD),
  P("birthday-bash","Γενέθλια","Γενέθλια! Έρχεται το [Όνομα] στα [Ηλικία] και θέλει εσάς στο party!\n"+WD),
  P("cocktail-evening","Cocktail","Μια βραδιά με cocktails και καλή παρέα.\n\n[Τίτλος Εκδήλωσης]\n"+WD+"\n\nDress code: [Dress Code]"),
  P("summer-beach","Παραλία","Ήλιος, θάλασσα και ωραία μουσική! Ελάτε στο beach party.\n"+WD),
  P("anniversary","Επέτειος","Γιορτάζουμε [Αριθμός] χρόνια αγάπης και σας θέλουμε μαζί μας.\n\n[Ονόματα]\n"+WD),
  P("house-warming","Νέο Σπίτι","Το νέο μας σπίτι ανοίγει τις πόρτες του! Ελάτε να το γνωρίσετε.\n"+WD),
  P("baby-shower","Baby Shower","Ένα μωράκι είναι καθ' οδόν! Σας προσκαλούμε στο baby shower.\n\n[Όνομα]\n"+WD),
  P("corporate-launch","Εταιρικό","Έχουμε την τιμή να σας προσκαλέσουμε στην παρουσίαση του [Προϊόν / Εταιρεία].\n"+WD),
  P("retirement","Συνταξιοδότηση","Μετά από χρόνια προσφοράς, ο/η [Όνομα] συνταξιοδοτείται! Ελάτε να το γιορτάσουμε.\n"+WD),
  P("surprise-party","Έκπληξη","Ψςςς... είναι έκπληξη! Μην πεις τίποτα στον/στην [Όνομα].\n"+WD),
];

export const themesFor = (c: EventCategory) => LAYOUT_THEMES.filter((t) => t.category === c);
export const templateForTheme = (themeId: string) => TEXT_TEMPLATES.find((t) => t.themeId === themeId);

// ── Colour palettes ──────────────────────────────────────────────────────────
export interface Palette { id: string; name: string; primary: string; surface: string; text: string }
export const PALETTES: Palette[] = [
  { id: "aegean",     name: "Aegean Blue",    primary: "#1E6FA8", surface: "#F1F8FC", text: "#0E2B40" },
  { id: "rose",       name: "Romantic Rose",  primary: "#C76B84", surface: "#FFF3F6", text: "#4A2331" },
  { id: "terracotta", name: "Terracotta",     primary: "#C0643F", surface: "#FBF1EA", text: "#4A2A1C" },
  { id: "gold",       name: "Classic Gold",   primary: "#D4AF37", surface: "#FFFBF2", text: "#2B2118" },
  { id: "graphite",   name: "Graphite",       primary: "#2D2F33", surface: "#F4F4F5", text: "#17181A" },
];

export const ACCENT_PRESETS = [
  { name: "Classic Gold",  hex: "#D4AF37" },
  { name: "Pastel Pink",   hex: "#E8C5C8" },
  { name: "Minimal Black", hex: "#1A1A1A" },
  { name: "Emerald",       hex: "#2E5A44" },
  { name: "Sage",          hex: "#8A9A86" },
];

// ── Layout structures ────────────────────────────────────────────────────────
export const STRUCTURES = [
  { id: "minimal",  name: "Minimal",  cls: "text-center space-y-6 py-16" },
  { id: "boho",     name: "Boho",     cls: "text-center space-y-5 py-12 border-4 border-double" },
  { id: "rustic",   name: "Rustic",   cls: "text-left space-y-4 py-12 border-l-8 pl-8" },
  { id: "elegant",  name: "Elegant",  cls: "text-center space-y-8 py-20 border" },
] as const;

// ── i18n ─────────────────────────────────────────────────────────────────────
export type Lang = "el" | "en" | "de" | "it";
export const LANGS: { code: Lang; label: string }[] = [
  { code: "el", label: "GR" },
  { code: "en", label: "EN" },
  { code: "de", label: "DE" },
  { code: "it", label: "IT" },
];

export const DICT: Record<Lang, Record<string, string>> = {
  el: { rsvp: "Θα έρθετε;", yes: "Ναι, θα είμαι εκεί", no: "Δυστυχώς δεν μπορώ", name: "Ονοματεπώνυμο", menu: "Επιλογή μενού", allergies: "Αλλεργίες / Διατροφικοί περιορισμοί", guests: "Αριθμός συνοδών", send: "Αποστολή", date: "Ημερομηνία", time: "Ώρα", place: "Τοποθεσία", stay: "Προτεινόμενη διαμονή", transport: "Μετακίνηση & Transfer", book: "Κράτηση" },
  en: { rsvp: "Will you attend?", yes: "Yes, I'll be there", no: "Sorry, I can't make it", name: "Full name", menu: "Menu choice", allergies: "Allergies / Dietary restrictions", guests: "Number of companions", send: "Send", date: "Date", time: "Time", place: "Location", stay: "Suggested accommodation", transport: "Transportation & transfer", book: "Book" },
  de: { rsvp: "Kommen Sie?", yes: "Ja, ich komme", no: "Leider nicht", name: "Vollständiger Name", menu: "Menüauswahl", allergies: "Allergien / Ernährungseinschränkungen", guests: "Anzahl Begleiter", send: "Senden", date: "Datum", time: "Uhrzeit", place: "Ort", stay: "Unterkunftsempfehlung", transport: "Transport & Transfer", book: "Buchen" },
  it: { rsvp: "Verrai?", yes: "Sì, ci sarò", no: "Purtroppo non posso", name: "Nome completo", menu: "Scelta del menu", allergies: "Allergie / Restrizioni alimentari", guests: "Numero di accompagnatori", send: "Invia", date: "Data", time: "Ora", place: "Luogo", stay: "Alloggio consigliato", transport: "Trasporti e transfer", book: "Prenota" },
};
export const tr = (lang: Lang, key: string) => DICT[lang]?.[key] ?? DICT.el[key] ?? key;

export const GREEK_REGIONS = [
  "Αττική", "Θεσσαλονίκη", "Κυκλάδες", "Ιόνιο", "Πελοπόννησος",
  "Κρήτη", "Δωδεκάνησα", "Μακεδονία", "Θεσσαλία", "Ήπειρος",
  "Στερεά Ελλάδα", "Βόρειο Αιγαίο", "Θράκη", "Αχαΐα / Πάτρα",
  "Destination Wedding (εξωτερικό)",
];
