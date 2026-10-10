// Browser-safe copy for the /godparents landing page (EL/EN/IT).
type L = { el: string; en: string; it: string };

export const GODPARENTS_PAGE: {
  title: L;
  metaTitle: L;
  metaDesc: L;
  eyebrow: L;
  subtitle: L;
  features: { title: L; text: L }[];
  howTitle: L;
  steps: L[];
  cta: L;
} = {
  title: {
    el: "Για Νονούς & Νονές",
    en: "For Godparents",
    it: "Per Padrini e Madrine",
  },
  metaTitle: {
    el: "Οδηγός για Νονούς — Πρόσκληση, Τραπέζι & Ευχές — Kalesma",
    en: "Godparents Guide — Invitation, Table & Wishes — Kalesma",
    it: "Guida per Padrini — Invito, Tavolo e Auguri — Kalesma",
  },
  metaDesc: {
    el: "Πώς προσκαλούνται οι νονοί με προσωπικό σύνδεσμο ή QR, πώς βλέπουν το τραπέζι τους και πώς στέλνουν ευχές στο ψηφιακό βιβλίο ευχών. Οδηγός Kalesma.",
    en: "How godparents are invited with a private link or QR, how they see their table and how they send wishes to the digital guestbook. Kalesma guide.",
    it: "Come i padrini ricevono l'invito con link personale o QR, come vedono il loro tavolo e come inviano auguri al libro digitale. Guida Kalesma.",
  },
  eyebrow: { el: "Οδηγός", en: "Guide", it: "Guida" },
  subtitle: {
    el: "Όλα όσα χρειάζονται οι νονοί και οι νονές: η πρόσκλησή τους, το τραπέζι τους και οι ευχές τους — σε ένα μέρος.",
    en: "Everything godparents need: their invitation, their table and their wishes — in one place.",
    it: "Tutto ciò di cui hanno bisogno i padrini: il loro invito, il loro tavolo e i loro auguri — in un unico posto.",
  },
  features: [
    {
      title: { el: "Προσωπική πρόσκληση", en: "Personal invitation", it: "Invito personale" },
      text: {
        el: "Οι νονοί λαμβάνουν τον δικό τους ιδιωτικό σύνδεσμο ή QR — μέσω WhatsApp ή email. Δεν χρειάζεται λογαριασμός.",
        en: "Godparents receive their own private link or QR — via WhatsApp or email. No account needed.",
        it: "I padrini ricevono il proprio link privato o QR — via WhatsApp o email. Nessun account necessario.",
      },
    },
    {
      title: { el: "Επιλογή & θέση τραπεζιού", en: "Table choice & seating", it: "Scelta e posto al tavolo" },
      text: {
        el: "Βλέπουν σε ποιο τραπέζι κάθονται και με ποιους, από το οπτικό πλάνο τραπεζιών της εκδήλωσης.",
        en: "They see which table they sit at and with whom, from the event's visual seating chart.",
        it: "Vedono a quale tavolo siedono e con chi, dalla mappa visuale dei tavoli dell'evento.",
      },
    },
    {
      title: { el: "Ευχές & φωτογραφίες", en: "Wishes & photos", it: "Auguri e foto" },
      text: {
        el: "Σκανάρουν το QR στο τραπέζι και αφήνουν ευχή και φωτογραφίες στο ψηφιακό βιβλίο ευχών.",
        en: "They scan the table QR and leave a wish and photos in the digital guestbook.",
        it: "Scansionano il QR sul tavolo e lasciano un augurio e foto nel libro degli auguri digitale.",
      },
    },
    {
      title: { el: "Οδηγίες & χάρτες", en: "Directions & maps", it: "Indicazioni e mappe" },
      text: {
        el: "Εκκλησία και δεξίωση με πλοήγηση Google Maps, Apple Maps ή Waze με ένα άγγιγμα.",
        en: "Church and reception with Google Maps, Apple Maps or Waze navigation in one tap.",
        it: "Chiesa e ricevimento con navigazione Google Maps, Apple Maps o Waze con un tocco.",
      },
    },
  ],
  howTitle: { el: "Πώς λειτουργεί", en: "How it works", it: "Come funziona" },
  steps: [
    {
      el: "Το ζευγάρι ή οι γονείς προσθέτουν τους νονούς στη λίστα καλεσμένων.",
      en: "The couple or parents add the godparents to the guest list.",
      it: "La coppia o i genitori aggiungono i padrini alla lista degli invitati.",
    },
    {
      el: "Οι νονοί παίρνουν τον προσωπικό τους σύνδεσμο με WhatsApp ή email και απαντούν στο RSVP.",
      en: "Godparents get their personal link via WhatsApp or email and answer the RSVP.",
      it: "I padrini ricevono il loro link personale via WhatsApp o email e rispondono all'RSVP.",
    },
    {
      el: "Βλέπουν το τραπέζι τους, τις οδηγίες και το πρόγραμμα της ημέρας.",
      en: "They see their table, directions and the day's schedule.",
      it: "Vedono il loro tavolo, le indicazioni e il programma della giornata.",
    },
    {
      el: "Την ημέρα της εκδήλωσης σκανάρουν το QR του τραπεζιού και στέλνουν ευχές και φωτογραφίες.",
      en: "On the day, they scan the table QR and send wishes and photos.",
      it: "Il giorno dell'evento scansionano il QR del tavolo e inviano auguri e foto.",
    },
  ],
  cta: { el: "Ξεκινήστε δωρεάν", en: "Start free", it: "Inizia gratis" },
};
