// Browser-safe copy for the /digital-invitations landing page (EL/EN/IT).
type L = { el: string; en: string; it: string };

export const INV_PAGE: {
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
    el: "Ψηφιακά Προσκλητήρια Γάμου",
    en: "Digital Wedding Invitations",
    it: "Inviti di Nozze Digitali",
  },
  metaTitle: {
    el: "Ψηφιακά Προσκλητήρια Γάμου με RSVP & QR — Kalesma",
    en: "Digital Wedding Invitations with RSVP & QR — Kalesma",
    it: "Inviti di Nozze Digitali con RSVP e QR — Kalesma",
  },
  metaDesc: {
    el: "Στείλτε ψηφιακά προσκλητήρια γάμου με WhatsApp και email, παρακολουθήστε τις απαντήσεις RSVP σε πραγματικό χρόνο και τυπώστε προσκλήσεις με QR. Δωρεάν έναρξη με το Kalesma.",
    en: "Send digital wedding invitations via WhatsApp and email, track RSVP replies in real time and print QR invitations. Start free with Kalesma.",
    it: "Invia inviti di nozze digitali via WhatsApp ed email, segui le risposte RSVP in tempo reale e stampa inviti con QR. Inizia gratis con Kalesma.",
  },
  eyebrow: { el: "Προσκλητήρια", en: "Invitations", it: "Inviti" },
  subtitle: {
    el: "Το μοντέρνο προσκλητήριο γάμου: όμορφο, άμεσο και με όλες τις απαντήσεις των καλεσμένων σας σε ένα μέρος.",
    en: "The modern wedding invitation: beautiful, instant, with every guest reply in one place.",
    it: "L'invito di nozze moderno: elegante, immediato, con tutte le risposte degli ospiti in un unico posto.",
  },
  features: [
    {
      title: { el: "Αποστολή με WhatsApp & email", en: "WhatsApp & email delivery", it: "Invio con WhatsApp ed email" },
      text: {
        el: "Κάθε καλεσμένος λαμβάνει το προσωπικό του σύνδεσμο με ένα κλικ — μέσω WhatsApp ή email.",
        en: "Every guest receives their personal link in one click — via WhatsApp or email.",
        it: "Ogni ospite riceve il proprio link personale con un clic — via WhatsApp o email.",
      },
    },
    {
      title: { el: "Παρακολούθηση RSVP", en: "RSVP tracking", it: "Monitoraggio RSVP" },
      text: {
        el: "Βλέπετε σε πραγματικό χρόνο ποιος απάντησε, ποιος έρχεται και πόσα άτομα συνολικά.",
        en: "See in real time who replied, who is coming and the total headcount.",
        it: "Vedi in tempo reale chi ha risposto, chi viene e il numero totale degli ospiti.",
      },
    },
    {
      title: { el: "QR κωδικός & εκτύπωση", en: "QR code & print", it: "Codice QR e stampa" },
      text: {
        el: "Πρόσκληση διπλής όψης με QR για εκτύπωση — το χαρτί και το ψηφιακό δουλεύουν μαζί.",
        en: "Two-sided invitation with QR for printing — paper and digital work together.",
        it: "Invito fronte-retro con QR da stampare — carta e digitale insieme.",
      },
    },
    {
      title: { el: "Λίστα γάμου & βιβλίο ευχών", en: "Registry & guestbook", it: "Lista nozze e libro degli auguri" },
      text: {
        el: "Η λίστα γάμου εμφανίζεται μόνο σε όσους επιβεβαιώσουν παρουσία, και οι ευχές μαζεύονται ψηφιακά.",
        en: "The gift registry appears only to guests who confirm, and wishes are collected digitally.",
        it: "La lista nozze appare solo a chi conferma, e gli auguri si raccolgono digitalmente.",
      },
    },
  ],
  howTitle: { el: "Πώς λειτουργεί", en: "How it works", it: "Come funziona" },
  steps: [
    { el: "Δημιουργείτε τον λογαριασμό σας και τη λίστα καλεσμένων.", en: "Create your account and guest list.", it: "Crea il tuo account e la lista ospiti." },
    { el: "Στέλνετε τα ψηφιακά προσκλητήρια με ένα κλικ.", en: "Send the digital invitations in one click.", it: "Invia gli inviti digitali con un clic." },
    { el: "Παρακολουθείτε απαντήσεις, τραπέζια και λεπτομέρειες μέχρι τη μεγάλη μέρα.", en: "Track replies, tables and details until the big day.", it: "Segui risposte, tavoli e dettagli fino al grande giorno." },
  ],
  cta: { el: "Ξεκινήστε δωρεάν", en: "Start for free", it: "Inizia gratis" },
};
