// Browser-safe event-type page content (EL/EN/IT). Slug order matches t.eventTypes.items.
export const EVENT_SLUGS = ["wedding", "christening", "kids-party", "celebration"] as const;
export type EventSlug = (typeof EVENT_SLUGS)[number];

type L = { el: string; en: string; it: string };
type Point = L & { href: string };
export const EVENT_PAGES: Record<EventSlug, { title: L; points: Point[] }> = {
  wedding: {
    title: { el: "Γάμος", en: "Wedding", it: "Matrimonio" },
    points: [
      { el: "Πρόσκληση διπλής όψης με QR και PDF", en: "Two-sided invitation with QR and PDF", it: "Invito fronte-retro con QR e PDF", href: "/digital-invitations" },
      { el: "Λίστα καλεσμένων με ιδιωτικά links RSVP", en: "Guest list with private RSVP links", it: "Lista ospiti con link RSVP privati", href: "/auth" },
      { el: "Πλάνο τραπεζιών, check-in και πρόγραμμα ημέρας", en: "Seating plan, check-in and day timeline", it: "Tavoli, check-in e programma della giornata", href: "/auth" },
      { el: "Λίστα γάμου με IBAN/IRIS και βιβλίο ευχών", en: "Registry with IBAN/IRIS and guestbook", it: "Lista nozze con IBAN/IRIS e libro degli auguri", href: "/auth" },
    ],
  },
  christening: {
    title: { el: "Βάπτιση", en: "Christening", it: "Battesimo" },
    points: [
      { el: "Πρόσκληση με στοιχεία νονών, εκκλησίας και δεξίωσης", en: "Invitation with godparents, church and reception", it: "Invito con padrini, chiesa e ricevimento", href: "/digital-christening-invitations" },
      { el: "Οδηγός για νονούς: πρόσκληση, τραπέζι και ευχές", en: "Godparents guide: invitation, table and wishes", it: "Guida per i padrini: invito, tavolo e auguri", href: "/godparents" },
      { el: "RSVP και λίστα καλεσμένων", en: "RSVP and guest list", it: "RSVP e lista ospiti", href: "/auth" },
      { el: "Χάρτες Google/Apple/Waze για την εκκλησία", en: "Google/Apple/Waze maps to the church", it: "Mappe Google/Apple/Waze per la chiesa", href: "/auth" },
      { el: "Ευχές και φωτογραφίες καλεσμένων", en: "Guest wishes and photos", it: "Auguri e foto degli ospiti", href: "/auth" },
    ],
  },
  "kids-party": {
    title: { el: "Παιδικό πάρτι", en: "Kids party", it: "Festa per bambini" },
    points: [
      { el: "Γρήγορη πρόσκληση μέσω WhatsApp", en: "Quick invitation via WhatsApp", it: "Invito rapido via WhatsApp", href: "/digital-invitations" },
      { el: "Παρουσίες και αλλεργίες για κάθε παιδί", en: "Attendance and allergies for every child", it: "Presenze e allergie per ogni bambino", href: "/auth" },
      { el: "Πρόγραμμα και λίστα μουσικής", en: "Timeline and music list", it: "Programma e playlist", href: "/auth" },
      { el: "Φωτογραφίες από τους γονείς", en: "Photos shared by parents", it: "Foto condivise dai genitori", href: "/auth" },
    ],
  },
  celebration: {
    title: { el: "Εκδηλώσεις", en: "Celebrations", it: "Celebrazioni" },
    points: [
      { el: "Αρραβώνες, επέτειοι, γιορτές", en: "Engagements, anniversaries, name days", it: "Fidanzamenti, anniversari, onomastici", href: "/auth" },
      { el: "Προσκλήσεις με QR και RSVP", en: "QR invitations and RSVP", it: "Inviti con QR e RSVP", href: "/digital-invitations" },
      { el: "Πλάνο τραπεζιών και check-in", en: "Seating plan and check-in", it: "Tavoli e check-in", href: "/auth" },
      { el: "Επαγγελματίες για κάθε ανάγκη", en: "Professionals for every need", it: "Professionisti per ogni esigenza", href: "/vendors" },
    ],
  },
};

export const EVENTS_LABEL: L = { el: "Εκδηλώσεις", en: "Events", it: "Eventi" };
export const START_LABEL: L = { el: "Ξεκινήστε δωρεάν", en: "Start for free", it: "Inizia gratis" };
