// Browser-safe copy for the /digital-christening-invitations landing page (EL/EN/IT).
type L = { el: string; en: string; it: string };

export const CHR_INV_PAGE: {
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
    el: "Ψηφιακά Προσκλητήρια Βάπτισης",
    en: "Digital Christening Invitations",
    it: "Inviti di Battesimo Digitali",
  },
  metaTitle: {
    el: "Ψηφιακά Προσκλητήρια Βάπτισης με RSVP & QR — Kalesma",
    en: "Digital Christening Invitations with RSVP & QR — Kalesma",
    it: "Inviti di Battesimo Digitali con RSVP e QR — Kalesma",
  },
  metaDesc: {
    el: "Στείλτε ψηφιακά προσκλητήρια βάπτισης με WhatsApp και email, παρακολουθήστε τις απαντήσεις RSVP και μοιραστείτε χάρτες για την εκκλησία. Δωρεάν έναρξη με το Kalesma.",
    en: "Send digital christening invitations via WhatsApp and email, track RSVP replies and share maps to the church. Start free with Kalesma.",
    it: "Invia inviti di battesimo digitali via WhatsApp ed email, segui le risposte RSVP e condividi le mappe per la chiesa. Inizia gratis con Kalesma.",
  },
  eyebrow: { el: "Προσκλητήρια βάπτισης", en: "Christening invitations", it: "Inviti di battesimo" },
  subtitle: {
    el: "Προσκαλέστε τους αγαπημένους σας στη βάπτιση με ένα όμορφο ψηφιακό προσκλητήριο — άμεσα και χωρίς εκτυπώσεις.",
    en: "Invite your loved ones to the christening with a beautiful digital invitation — instantly, without printing.",
    it: "Invita i tuoi cari al battesimo con un bellissimo invito digitale — subito, senza stampe.",
  },
  features: [
    {
      title: { el: "Αποστολή με WhatsApp & email", en: "WhatsApp & email delivery", it: "Invio con WhatsApp ed email" },
      text: {
        el: "Κάθε καλεσμένος λαμβάνει τον προσωπικό του σύνδεσμο με ένα κλικ — μέσω WhatsApp ή email.",
        en: "Every guest receives their personal link in one click — via WhatsApp or email.",
        it: "Ogni ospite riceve il proprio link personale con un clic — via WhatsApp o email.",
      },
    },
    {
      title: { el: "Απαντήσεις RSVP", en: "RSVP replies", it: "Risposte RSVP" },
      text: {
        el: "Ξέρετε αμέσως ποιος έρχεται στην εκκλησία και στο γλέντι, με παρουσίες και αλλεργίες για κάθε παιδί.",
        en: "Know instantly who is coming to the church and the party, with attendance and allergies for every child.",
        it: "Sai subito chi viene in chiesa e alla festa, con presenze e allergie per ogni bambino.",
      },
    },
    {
      title: { el: "Χάρτες για την εκκλησία", en: "Maps to the church", it: "Mappe per la chiesa" },
      text: {
        el: "Οι καλεσμένοι ανοίγουν τη διαδρομή προς την εκκλησία και τη δεξίωση με Google, Apple Maps ή Waze.",
        en: "Guests open directions to the church and reception with Google, Apple Maps or Waze.",
        it: "Gli ospiti aprono le indicazioni per la chiesa e il ricevimento con Google, Apple Maps o Waze.",
      },
    },
    {
      title: { el: "Ευχές & φωτογραφίες", en: "Wishes & photos", it: "Auguri e foto" },
      text: {
        el: "Οι καλεσμένοι αφήνουν ευχές και ανεβάζουν φωτογραφίες σε ένα ψηφιακό βιβλίο ευχών.",
        en: "Guests leave wishes and upload photos to a digital guestbook.",
        it: "Gli ospiti lasciano auguri e caricano foto in un libro degli auguri digitale.",
      },
    },
  ],
  howTitle: { el: "Πώς λειτουργεί", en: "How it works", it: "Come funziona" },
  steps: [
    { el: "Δημιουργείτε τον λογαριασμό σας και τη λίστα καλεσμένων.", en: "Create your account and guest list.", it: "Crea il tuo account e la lista ospiti." },
    { el: "Στέλνετε τα ψηφιακά προσκλητήρια με ένα κλικ.", en: "Send the digital invitations in one click.", it: "Invia gli inviti digitali con un clic." },
    { el: "Παρακολουθείτε τις απαντήσεις μέχρι τη μέρα της βάπτισης.", en: "Track replies until the christening day.", it: "Segui le risposte fino al giorno del battesimo." },
  ],
  cta: { el: "Ξεκινήστε δωρεάν", en: "Start for free", it: "Inizia gratis" },
};
