import type { Lang } from "@/lib/i18n";

export const DESTINATION_LABEL = { el: "Γάμοι στην Ελλάδα", en: "Destination Weddings", it: "Matrimoni in Grecia" } as const;
export const DESTINATION_IMAGE = "https://kalesma.online/destination-weddings-greece.jpg";
export const DESTINATION_CATEGORIES = [
  { cat: "venue", icon: "venue" },
  { cat: "photography", icon: "photo" },
  { cat: "wedding-transport", icon: "car" },
  { cat: "wedding-planner", icon: "planner" },
  { cat: "music", icon: "music" },
] as const;

type Copy = { title: string; intro: string; create: string; explore: string; trust: string; alt: string; benefitsTitle: string; benefits: { title: string; text: string }[]; vendorsTitle: string; vendorsText: string; categories: string[]; closing: string };
export const destinationCopy: Record<Lang, Copy> = {
  en: {
    title: "Destination Weddings in Greece",
    intro: "Planning your wedding in Greece? Digital invitations, multilingual RSVP & verified local vendors in one place.",
    create: "Create Your Free Invitation", explore: "Explore Greece Vendors", trust: "No credit card · Free to start",
    alt: "Illustration of a Greek island wedding terrace with a white chapel overlooking the Aegean Sea",
    benefitsTitle: "From the first invitation to the last dance",
    benefits: [
      { title: "An invitation in every guest’s language", text: "Digital invitations in English, Greek and Italian. Share your invitation instantly via WhatsApp or email." },
      { title: "Every RSVP, every detail", text: "Collect attendance, dietary preferences, allergies and plus-ones online, with your guest list in one place." },
      { title: "A warm welcome, wherever they arrive from", text: "Share travel directions, accommodation and transfer details. Google Maps and GPS navigation guide guests to the church and reception venue." },
      { title: "Your day, through their eyes", text: "A live QR photo gallery lets guests share their photos from the celebration and keeps your memories together." },
    ],
    vendorsTitle: "Trusted Local Vendors in Greece", vendorsText: "Explore wedding professionals by category. Team-approved profiles are shown first; sample profiles are clearly marked.",
    categories: ["Venues", "Photographers", "Wedding Cars", "Planners", "Music / DJs"], closing: "Your Greek wedding starts with a Kalesma.",
  },
  el: {
    title: "Γάμοι στην Ελλάδα",
    intro: "Σχεδιάζετε τον γάμο σας στην Ελλάδα; Ψηφιακά προσκλητήρια, πολύγλωσσες απαντήσεις καλεσμένων και εγκεκριμένοι τοπικοί επαγγελματίες σε ένα μέρος.",
    create: "Φτιάξτε δωρεάν το προσκλητήριό σας", explore: "Βρείτε επαγγελματίες στην Ελλάδα", trust: "Χωρίς πιστωτική κάρτα · Δωρεάν έναρξη",
    alt: "Εικονογράφηση γαμήλιας δεξίωσης σε ελληνικό νησί με λευκό εκκλησάκι και θέα στο Αιγαίο",
    benefitsTitle: "Από το πρώτο προσκλητήριο μέχρι τον τελευταίο χορό",
    benefits: [
      { title: "Προσκλητήριο στη γλώσσα κάθε καλεσμένου", text: "Ψηφιακά προσκλητήρια στα ελληνικά, αγγλικά και ιταλικά. Μοιραστείτε τα άμεσα μέσω WhatsApp ή email." },
      { title: "Κάθε απάντηση, κάθε λεπτομέρεια", text: "Συγκεντρώστε επιβεβαιώσεις παρουσίας, διατροφικές προτιμήσεις, αλλεργίες και συνοδούς ηλεκτρονικά, σε μία λίστα καλεσμένων." },
      { title: "Θερμή υποδοχή, από όπου κι αν έρχονται", text: "Μοιραστείτε ταξιδιωτικές οδηγίες, διαμονή και μεταφορές. Χάρτες Google Maps και πλοήγηση GPS οδηγούν τους καλεσμένους στην εκκλησία και στον χώρο δεξίωσης." },
      { title: "Η μέρα σας, μέσα από τα μάτια τους", text: "Η ζωντανή συλλογή φωτογραφιών με QR επιτρέπει στους καλεσμένους να μοιράζονται φωτογραφίες της γιορτής και κρατά τις αναμνήσεις σας μαζί." },
    ],
    vendorsTitle: "Τοπικοί επαγγελματίες γάμου στην Ελλάδα", vendorsText: "Αναζητήστε επαγγελματίες ανά κατηγορία. Τα προφίλ που έχει εγκρίνει η ομάδα εμφανίζονται πρώτα· τα δείγματα έχουν ξεκάθαρη σήμανση.",
    categories: ["Κτήματα & χώροι", "Φωτογράφοι", "Αυτοκίνητα γάμου", "Οργάνωση γάμου", "Μουσική / DJ"], closing: "Ο γάμος σας στην Ελλάδα ξεκινά με ένα Kalesma.",
  },
  it: {
    title: "Matrimoni in Grecia",
    intro: "State organizzando il vostro matrimonio in Grecia? Inviti digitali, RSVP multilingue e professionisti locali verificati in un unico posto.",
    create: "Crea il tuo invito gratuito", explore: "Scopri i professionisti in Grecia", trust: "Nessuna carta di credito · Inizio gratuito",
    alt: "Illustrazione di un ricevimento su un’isola greca con una cappella bianca e vista sul Mar Egeo",
    benefitsTitle: "Dal primo invito all’ultimo ballo",
    benefits: [
      { title: "Un invito nella lingua di ogni ospite", text: "Inviti digitali in inglese, greco e italiano. Condividete il vostro invito subito via WhatsApp o email." },
      { title: "Ogni risposta, ogni dettaglio", text: "Raccogliete conferme, preferenze alimentari, allergie e accompagnatori online, con la lista degli ospiti in un unico posto." },
      { title: "Un caloroso benvenuto, da qualsiasi luogo", text: "Condividete indicazioni di viaggio, alloggi e trasferimenti. Google Maps e la navigazione GPS guidano gli ospiti alla chiesa e al ricevimento." },
      { title: "Il vostro giorno, attraverso i loro occhi", text: "Una galleria fotografica live con QR permette agli ospiti di condividere le foto della festa e raccoglie i vostri ricordi." },
    ],
    vendorsTitle: "Professionisti locali in Grecia", vendorsText: "Esplorate i professionisti per categoria. I profili approvati dal team compaiono per primi; i profili di esempio sono chiaramente indicati.",
    categories: ["Location", "Fotografi", "Auto per matrimoni", "Organizzazione matrimoni", "Musica / DJ"], closing: "Il vostro matrimonio in Grecia inizia con un Kalesma.",
  },
};