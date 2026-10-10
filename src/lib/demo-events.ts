// Browser-safe sample invitations per event type (EL/EN/IT). Used only by demo RSVP tokens.
import type { Lang } from "@/lib/i18n";

type L = Record<Lang, string>;
export type DemoKind = "wedding" | "christening" | "kids-party" | "celebration";

export const DEMO_TOKENS: Record<DemoKind, string> = {
  wedding: "demo-token",
  christening: "demo-christening",
  "kids-party": "demo-kids-party",
  celebration: "demo-celebration",
};

export function demoKindFromToken(token: string): DemoKind {
  const hit = (Object.keys(DEMO_TOKENS) as DemoKind[]).find((k) => DEMO_TOKENS[k] === token);
  return hit ?? "wedding";
}

type Demo = {
  guestbook: string;
  invited?: L; title?: L; date?: L; deadline?: L;
  places?: { label: L; place: L; q: string }[];
  tools: { title: L; items: L[] }[];
};

export const DEMO_EVENTS: Record<DemoKind, Demo> = {
  wedding: {
    guestbook: "maria-nikos",
    tools: [
      { title: { el: "Πλάνο τραπεζιών", en: "Seating plan", it: "Disposizione tavoli" }, items: [
        { el: "Τραπέζι 1 — Κουμπάροι (8 άτομα)", en: "Table 1 — Best man & maid of honour (8)", it: "Tavolo 1 — Testimoni (8)" },
        { el: "Τραπέζι 2 — Οικογένεια νύφης (10 άτομα)", en: "Table 2 — Bride's family (10)", it: "Tavolo 2 — Famiglia della sposa (10)" },
      ] },
      { title: { el: "Check-in & πρόγραμμα ημέρας", en: "Check-in & day timeline", it: "Check-in e programma" }, items: [
        { el: "Αφίξεις: 86 / 120 καλεσμένοι", en: "Arrivals: 86 / 120 guests", it: "Arrivi: 86 / 120 ospiti" },
        { el: "18:30 Τελετή · 20:30 Δεξίωση · 22:00 Πρώτος χορός", en: "18:30 Ceremony · 20:30 Reception · 22:00 First dance", it: "18:30 Cerimonia · 20:30 Ricevimento · 22:00 Primo ballo" },
      ] },
      { title: { el: "Λίστα γάμου", en: "Wedding registry", it: "Lista nozze" }, items: [
        { el: "Το IBAN/IRIS εμφανίζεται μόνο σε όσους απαντήσουν «Θα έρθω».", en: "IBAN/IRIS is shown only to guests who answer “I'll attend”.", it: "IBAN/IRIS visibile solo a chi conferma la presenza." },
      ] },
    ],
  },
  christening: {
    guestbook: "demo-christening",
    invited: { el: "Σας προσκαλούμε στη βάπτιση της κόρης μας", en: "You are invited to our daughter's christening", it: "Siete invitati al battesimo di nostra figlia" },
    title: { el: "Η βάπτιση της μικρής μας", en: "Our little one's christening", it: "Il battesimo della nostra piccola" },
    date: { el: "Κυριακή, 13 Σεπτεμβρίου 2026 στις 12:00", en: "Sunday, 13 September 2026 at 12:00", it: "Domenica 13 settembre 2026 alle 12:00" },
    deadline: { el: "Νονά: Ελένη Παπαδοπούλου · Επιβεβαιώστε έως 30 Αυγούστου 2026.", en: "Godmother: Eleni Papadopoulou · Please reply by 30 August 2026.", it: "Madrina: Eleni Papadopoulou · Rispondete entro il 30 agosto 2026." },
    places: [
      { label: { el: "Εκκλησία", en: "Church", it: "Chiesa" }, place: { el: "Ιερός Ναός Αγίας Παρασκευής, Χαλάνδρι", en: "Church of Agia Paraskevi, Chalandri", it: "Chiesa di Agia Paraskevi, Chalandri" }, q: "Ιερός Ναός Αγίας Παρασκευής Χαλάνδρι" },
      { label: { el: "Δεξίωση", en: "Reception", it: "Ricevimento" }, place: { el: "Κτήμα Ελαιώνας, Γέρακας", en: "Ktima Elaionas, Gerakas", it: "Tenuta Elaionas, Gerakas" }, q: "Γέρακας Αττική" },
    ],
    tools: [
      { title: { el: "Τραπέζι νονών", en: "Godparents' table", it: "Tavolo dei padrini" }, items: [
        { el: "Τραπέζι 1 — Νονά & οικογένεια (6 άτομα)", en: "Table 1 — Godmother & family (6)", it: "Tavolo 1 — Madrina e famiglia (6)" },
        { el: "Τραπέζι 4 — Παιδιά (12 άτομα, παιδικό μενού)", en: "Table 4 — Kids (12, kids' menu)", it: "Tavolo 4 — Bambini (12, menù bimbi)" },
      ] },
      { title: { el: "Παρουσίες & αλλεργίες", en: "Attendance & allergies", it: "Presenze e allergie" }, items: [
        { el: "54 έρχονται · 18 παιδιά · 2 αλλεργίες (ξηροί καρποί)", en: "54 attending · 18 children · 2 allergies (nuts)", it: "54 presenti · 18 bambini · 2 allergie (frutta secca)" },
      ] },
    ],
  },
  "kids-party": {
    guestbook: "demo-kids-party",
    invited: { el: "Ο Αλέξης γίνεται 6 και σε προσκαλεί στο πάρτι του!", en: "Alexis is turning 6 and invites you to his party!", it: "Alexis compie 6 anni e ti invita alla sua festa!" },
    title: { el: "Πάρτι γενεθλίων του Αλέξη", en: "Alexis' birthday party", it: "La festa di compleanno di Alexis" },
    date: { el: "Σάββατο, 17 Οκτωβρίου 2026 στις 17:00", en: "Saturday, 17 October 2026 at 17:00", it: "Sabato 17 ottobre 2026 alle 17:00" },
    deadline: { el: "Πείτε μας για αλλεργίες έως 10 Οκτωβρίου 2026.", en: "Let us know about allergies by 10 October 2026.", it: "Comunicateci eventuali allergie entro il 10 ottobre 2026." },
    places: [
      { label: { el: "Πάρτι", en: "Party", it: "Festa" }, place: { el: "Παιδότοπος Ουράνιο Τόξο, Μαρούσι", en: "Rainbow Play Centre, Marousi", it: "Ludoteca Arcobaleno, Marousi" }, q: "Παιδότοπος Μαρούσι" },
    ],
    tools: [
      { title: { el: "Πρόγραμμα", en: "Timeline", it: "Programma" }, items: [
        { el: "17:00 Παιχνίδια · 18:00 Μάγος · 18:45 Τούρτα", en: "17:00 Games · 18:00 Magician · 18:45 Cake", it: "17:00 Giochi · 18:00 Mago · 18:45 Torta" },
      ] },
      { title: { el: "Λίστα μουσικής", en: "Music list", it: "Playlist" }, items: [
        { el: "Baby Shark · Χρόνια πολλά · Let It Go", en: "Baby Shark · Happy Birthday · Let It Go", it: "Baby Shark · Tanti auguri · Let It Go" },
      ] },
      { title: { el: "Παρουσίες & αλλεργίες", en: "Attendance & allergies", it: "Presenze e allergie" }, items: [
        { el: "14 παιδιά έρχονται · 1 αλλεργία (γλουτένη)", en: "14 children attending · 1 allergy (gluten)", it: "14 bambini presenti · 1 allergia (glutine)" },
      ] },
    ],
  },
  celebration: {
    guestbook: "demo-celebration",
    invited: { el: "Σας προσκαλούμε να γιορτάσουμε μαζί τον αρραβώνα μας", en: "Join us to celebrate our engagement", it: "Festeggiate con noi il nostro fidanzamento" },
    title: { el: "Ελένη & Γιώργος — Αρραβώνας", en: "Eleni & Giorgos — Engagement", it: "Eleni & Giorgos — Fidanzamento" },
    date: { el: "Παρασκευή, 20 Νοεμβρίου 2026 στις 20:30", en: "Friday, 20 November 2026 at 20:30", it: "Venerdì 20 novembre 2026 alle 20:30" },
    deadline: { el: "Παρακαλούμε απαντήστε έως 10 Νοεμβρίου 2026.", en: "Please reply by 10 November 2026.", it: "Rispondete entro il 10 novembre 2026." },
    places: [
      { label: { el: "Γιορτή", en: "Celebration", it: "Festa" }, place: { el: "Εστιατόριο Θάλασσα, Βουλιαγμένη", en: "Thalassa Restaurant, Vouliagmeni", it: "Ristorante Thalassa, Vouliagmeni" }, q: "Βουλιαγμένη" },
    ],
    tools: [
      { title: { el: "Πλάνο τραπεζιών", en: "Seating plan", it: "Disposizione tavoli" }, items: [
        { el: "Τραπέζι 1 — Οικογένειες (10 άτομα)", en: "Table 1 — Families (10)", it: "Tavolo 1 — Famiglie (10)" },
        { el: "Τραπέζι 2 — Φίλοι (8 άτομα)", en: "Table 2 — Friends (8)", it: "Tavolo 2 — Amici (8)" },
      ] },
      { title: { el: "Check-in στην είσοδο", en: "Door check-in", it: "Check-in all'ingresso" }, items: [
        { el: "Αφίξεις: 32 / 40 καλεσμένοι", en: "Arrivals: 32 / 40 guests", it: "Arrivi: 32 / 40 ospiti" },
      ] },
    ],
  },
};

export const DEMO_TOOLS_COPY = {
  heading: { el: "Έτσι το βλέπει ο διοργανωτής", en: "What the host sees", it: "Cosa vede chi organizza" },
  note: { el: "Ενδεικτικά δεδομένα — στον λογαριασμό σας τα στοιχεία είναι δικά σας.", en: "Sample data — in your account everything is your own.", it: "Dati di esempio — nel tuo account i dati sono i tuoi." },
  qr: { el: "QR για εκτύπωση: σκανάρετέ τον και ανοίγει αυτή η πρόσκληση.", en: "Printable QR: scan it to open this invitation.", it: "QR da stampare: scansionalo per aprire questo invito." },
  start: { el: "Φτιάξτε τη δική σας δωρεάν", en: "Create your own for free", it: "Crea il tuo gratis" },
} satisfies Record<string, L>;
