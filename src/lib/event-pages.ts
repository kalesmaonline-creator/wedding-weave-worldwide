// Browser-safe event-type page content (EL/EN/IT). Slug order matches t.eventTypes.items.
export const EVENT_SLUGS = ["wedding", "christening", "kids-party", "celebration"] as const;
export type EventSlug = (typeof EVENT_SLUGS)[number];

type L = { el: string; en: string; it: string };
export const EVENT_PAGES: Record<EventSlug, { title: L; points: L[] }> = {
  wedding: {
    title: { el: "Γάμος", en: "Wedding", it: "Matrimonio" },
    points: [
      { el: "Πρόσκληση διπλής όψης με QR και PDF", en: "Two-sided invitation with QR and PDF", it: "Invito fronte-retro con QR e PDF" },
      { el: "Λίστα καλεσμένων με ιδιωτικά links RSVP", en: "Guest list with private RSVP links", it: "Lista ospiti con link RSVP privati" },
      { el: "Πλάνο τραπεζιών, check-in και πρόγραμμα ημέρας", en: "Seating plan, check-in and day timeline", it: "Tavoli, check-in e programma della giornata" },
      { el: "Λίστα γάμου με IBAN/IRIS και βιβλίο ευχών", en: "Registry with IBAN/IRIS and guestbook", it: "Lista nozze con IBAN/IRIS e libro degli auguri" },
    ],
  },
  christening: {
    title: { el: "Βάπτιση", en: "Christening", it: "Battesimo" },
    points: [
      { el: "Πρόσκληση με στοιχεία νονών, εκκλησίας και δεξίωσης", en: "Invitation with godparents, church and reception", it: "Invito con padrini, chiesa e ricevimento" },
      { el: "RSVP και λίστα καλεσμένων", en: "RSVP and guest list", it: "RSVP e lista ospiti" },
      { el: "Χάρτες Google/Apple/Waze για την εκκλησία", en: "Google/Apple/Waze maps to the church", it: "Mappe Google/Apple/Waze per la chiesa" },
      { el: "Ευχές και φωτογραφίες καλεσμένων", en: "Guest wishes and photos", it: "Auguri e foto degli ospiti" },
    ],
  },
  "kids-party": {
    title: { el: "Παιδικό πάρτι", en: "Kids party", it: "Festa per bambini" },
    points: [
      { el: "Γρήγορη πρόσκληση μέσω WhatsApp/Viber", en: "Quick invitation via WhatsApp/Viber", it: "Invito rapido via WhatsApp/Viber" },
      { el: "Παρουσίες και αλλεργίες για κάθε παιδί", en: "Attendance and allergies for every child", it: "Presenze e allergie per ogni bambino" },
      { el: "Πρόγραμμα και λίστα μουσικής", en: "Timeline and music list", it: "Programma e playlist" },
      { el: "Φωτογραφίες από τους γονείς", en: "Photos shared by parents", it: "Foto condivise dai genitori" },
    ],
  },
  celebration: {
    title: { el: "Εκδηλώσεις", en: "Celebrations", it: "Celebrazioni" },
    points: [
      { el: "Αρραβώνες, επέτειοι, γιορτές", en: "Engagements, anniversaries, name days", it: "Fidanzamenti, anniversari, onomastici" },
      { el: "Προσκλήσεις με QR και RSVP", en: "QR invitations and RSVP", it: "Inviti con QR e RSVP" },
      { el: "Πλάνο τραπεζιών και check-in", en: "Seating plan and check-in", it: "Tavoli e check-in" },
      { el: "Επαγγελματίες για κάθε ανάγκη", en: "Professionals for every need", it: "Professionisti per ogni esigenza" },
    ],
  },
};

export const EVENTS_LABEL: L = { el: "Εκδηλώσεις", en: "Events", it: "Eventi" };
export const START_LABEL: L = { el: "Ξεκινήστε δωρεάν", en: "Start for free", it: "Inizia gratis" };
