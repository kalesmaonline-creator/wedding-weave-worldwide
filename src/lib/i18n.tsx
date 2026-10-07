import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export const LANGS = [
  { code: "el", label: "Ελληνικά", short: "EL", flag: "🇬🇷" },
  { code: "en", label: "English", short: "EN", flag: "🇬🇧" },
  { code: "it", label: "Italiano", short: "IT", flag: "🇮🇹" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];

const en = {
  brand: { tagline: "Wedding Invitation" },
  nav: { features: "Features", pricing: "Pricing", professionals: "Professionals", getStarted: "Get Started", language: "Language" },
  hero: {
    eyebrow: "All-in-one wedding platform",
    subtitle: "The complete event & guest management ecosystem that connects couples, guests, and professionals in one elegant platform.",
    plan: "Plan Your Wedding",
    demo: "View RSVP Demo",
  },
  features: {
    eyebrow: "Everything you need",
    title: "One platform, endless possibilities",
    subtitle: "From guest lists to seating charts, invitations to photo galleries — Kalesma handles it all.",
    items: [
      { t: "Smart Guest List", d: "Track RSVPs, dietary preferences, and plus-ones in real time." },
      { t: "Viber & SMS Invitations", d: "Send messages for free with automatic QR-coded PDFs." },
      { t: "Visual Seating Planner", d: "Drag-and-drop table layout with one-click seating." },
      { t: "Google Maps Integration", d: "Ceremony & reception maps with one-tap GPS navigation." },
      { t: "AI Photos", d: "Live QR gallery where guests upload photos from the event." },
      { t: "Professional Directory", d: "Discover and book venues, DJs, catering, and photographers." },
    ],
  },
  vendors: {
    eyebrow: "For professionals",
    title: "Grow your wedding business",
    subtitle: "Venues, DJs, caterers and photographers can list their services and reach couples planning on Kalesma.",
    cta: "Join as a Professional",
    cats: ["Venues", "DJs & Music", "Catering", "Photography"],
  },
  pricing: {
    eyebrow: "Simple pricing",
    title: "Packages for every wedding",
    early: "Early Bird: Use code FIRST50 for 50% off",
    popular: "Most popular",
    note: "Prices after the first 50 users automatically increase to regular amounts (Standard €158, Premium €298).",
    plans: [
      { name: "Free", price: "0€", cta: "Start Free", f: ["Up to 40 guests", "Guest list management", "Public RSVP page", "Google Maps integration"] },
      { name: "Standard", price: "79€", cta: "Choose Standard", f: ["Up to 150 guests", "Everything in Free", "Viber & SMS sending", "Seating planner", "PDF invitations"] },
      { name: "Premium", price: "149€", cta: "Go Premium", f: ["Unlimited guests", "Everything in Standard", "AI Photos", "Professional directory", "Priority support"] },
    ],
  },
  footer: { terms: "Terms of Service", privacy: "Privacy" },
  auth: {
    signIn: "Sign in", signUp: "Create account", email: "Email", password: "Password", name: "Full name",
    submitIn: "Sign in", submitUp: "Create account", switchToUp: "No account yet? Create one", switchToIn: "Already have an account? Sign in",
    welcome: "Welcome to Kalesma", sub: "Plan every detail of your big day in one place.",
    invalidEmail: "Please enter a valid email", shortPw: "Password must be at least 6 characters", nameReq: "Please enter your name",
    checkEmail: "Almost done! We sent a confirmation link to", signedIn: "You are signed in as", logout: "Sign out", account: "My account", save: "Save", saved: "Saved", badLogin: "Wrong email or password", exists: "This email is already registered", unconfirmed: "Please confirm your email first", genericErr: "Something went wrong. Please try again", loading: "Please wait…", soon: "Accounts are coming soon. We saved your request and will contact you at", back: "Back to home",
  },
  rsvp: {
    invited: "You are invited to the wedding of", date: "Saturday, 12 June 2027", ceremony: "Ceremony", reception: "Reception",
    ceremonyPlace: "Church of Agios Nikolaos, Athens · 18:00", receptionPlace: "Ktima Kalesma, Athens · 20:30",
    directions: "Directions", question: "Will you attend?", yes: "Joyfully accept", no: "Regretfully decline",
    guests: "Number of guests", diet: "Dietary preferences (optional)", send: "Send RSVP", name: "Your name",
    thanksYes: "Thank you! We can't wait to celebrate with you.", thanksNo: "Thank you for letting us know. You will be missed.",
    demo: "Demo invitation", nameReq: "Please enter your name", change: "Change answer",
  },
  legal: {
    termsTitle: "Terms of Service", privacyTitle: "Privacy Policy", updated: "Last updated: October 2026",
    terms: [
      "By using Kalesma you agree to use the platform only for lawful purposes related to planning and managing events.",
      "You are responsible for the content you upload, including guest information and photos, and for having permission to share it.",
      "Paid packages are one-time purchases per event. Early Bird discounts apply only to the first 50 users.",
      "For any question, contact us at kalesmaonline@gmail.com.",
    ],
    privacy: [
      "We collect only the data needed to run your event: your account details and the guest information you enter.",
      "Guest data is used exclusively to send invitations and collect RSVPs. We never sell personal data.",
      "You can request export or deletion of your data at any time by emailing kalesmaonline@gmail.com.",
      "We use essential cookies only, to remember your language and keep you signed in.",
    ],
  },
  notFound: { title: "Page not found", body: "The page you're looking for doesn't exist or has been moved.", home: "Go home" },
};
export type Dict = typeof en;

const el: Dict = {
  brand: { tagline: "Ψηφιακό Προσκλητήριο" },
  nav: { features: "Λειτουργίες", pricing: "Τιμές", professionals: "Επαγγελματίες", getStarted: "Ξεκινήστε", language: "Γλώσσα" },
  hero: {
    eyebrow: "Η ολοκληρωμένη πλατφόρμα γάμου",
    subtitle: "Το πλήρες οικοσύστημα διαχείρισης εκδηλώσεων και καλεσμένων που ενώνει ζευγάρια, καλεσμένους και επαγγελματίες σε μία κομψή πλατφόρμα.",
    plan: "Οργανώστε τον Γάμο σας",
    demo: "Δείτε Demo RSVP",
  },
  features: {
    eyebrow: "Όλα όσα χρειάζεστε",
    title: "Μία πλατφόρμα, άπειρες δυνατότητες",
    subtitle: "Από λίστες καλεσμένων μέχρι πλάνα τραπεζιών, προσκλητήρια και γκαλερί φωτογραφιών — το Kalesma τα αναλαμβάνει όλα.",
    items: [
      { t: "Έξυπνη Λίστα Καλεσμένων", d: "Παρακολουθήστε RSVP, διατροφικές προτιμήσεις και συνοδούς σε πραγματικό χρόνο." },
      { t: "Προσκλήσεις μέσω Viber & SMS", d: "Στείλτε μηνύματα δωρεάν με αυτόματα PDF με κωδικό QR." },
      { t: "Οπτικό Πλάνο Τραπεζιών", d: "Διάταξη τραπεζιών με μεταφορά και απόθεση και τοποθέτηση με ένα κλικ." },
      { t: "Ενσωμάτωση Google Maps", d: "Χάρτες τελετής και δεξίωσης με πλοήγηση GPS με ένα άγγιγμα." },
      { t: "AI Φωτογραφίες", d: "Ζωντανή γκαλερί QR όπου οι καλεσμένοι ανεβάζουν φωτογραφίες από την εκδήλωση." },
      { t: "Κατάλογος Επαγγελματιών", d: "Ανακαλύψτε και κλείστε χώρους, DJ, catering και φωτογράφους." },
    ],
  },
  vendors: {
    eyebrow: "Για επαγγελματίες",
    title: "Αναπτύξτε την επιχείρησή σας",
    subtitle: "Χώροι, DJ, catering και φωτογράφοι μπορούν να προβάλουν τις υπηρεσίες τους σε ζευγάρια που οργανώνουν στο Kalesma.",
    cta: "Εγγραφή Επαγγελματία",
    cats: ["Χώροι", "DJ & Μουσική", "Catering", "Φωτογραφία"],
  },
  pricing: {
    eyebrow: "Απλές τιμές",
    title: "Πακέτα για κάθε γάμο",
    early: "Early Bird: Χρησιμοποιήστε τον κωδικό FIRST50 για 50% έκπτωση",
    popular: "Δημοφιλέστερο",
    note: "Μετά τους πρώτους 50 χρήστες οι τιμές αυξάνονται αυτόματα στις κανονικές (Standard €158, Premium €298).",
    plans: [
      { name: "Δωρεάν", price: "0€", cta: "Ξεκινήστε Δωρεάν", f: ["Έως 40 καλεσμένοι", "Διαχείριση λίστας καλεσμένων", "Δημόσια σελίδα RSVP", "Ενσωμάτωση Google Maps"] },
      { name: "Standard", price: "79€", cta: "Επιλογή Standard", f: ["Έως 150 καλεσμένοι", "Όλα του Δωρεάν", "Αποστολή Viber & SMS", "Πλάνο τραπεζιών", "Προσκλητήρια PDF"] },
      { name: "Premium", price: "149€", cta: "Επιλογή Premium", f: ["Απεριόριστοι καλεσμένοι", "Όλα του Standard", "AI Φωτογραφίες", "Κατάλογος επαγγελματιών", "Προτεραιότητα υποστήριξης"] },
    ],
  },
  footer: { terms: "Όροι Χρήσης", privacy: "Απόρρητο" },
  auth: {
    signIn: "Σύνδεση", signUp: "Δημιουργία λογαριασμού", email: "Email", password: "Κωδικός", name: "Ονοματεπώνυμο",
    submitIn: "Σύνδεση", submitUp: "Δημιουργία λογαριασμού", switchToUp: "Δεν έχετε λογαριασμό; Δημιουργήστε έναν", switchToIn: "Έχετε ήδη λογαριασμό; Συνδεθείτε",
    welcome: "Καλώς ήρθατε στο Kalesma", sub: "Οργανώστε κάθε λεπτομέρεια της μεγάλης σας μέρας σε ένα μέρος.",
    invalidEmail: "Εισάγετε ένα έγκυρο email", shortPw: "Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες", nameReq: "Εισάγετε το όνομά σας",
    checkEmail: "Σχεδόν έτοιμο! Στείλαμε σύνδεσμο επιβεβαίωσης στο", signedIn: "Έχετε συνδεθεί ως", logout: "Αποσύνδεση", account: "Ο λογαριασμός μου", save: "Αποθήκευση", saved: "Αποθηκεύτηκε", badLogin: "Λάθος email ή κωδικός", exists: "Αυτό το email είναι ήδη εγγεγραμμένο", unconfirmed: "Επιβεβαιώστε πρώτα το email σας", genericErr: "Κάτι πήγε στραβά. Δοκιμάστε ξανά", loading: "Παρακαλώ περιμένετε…", soon: "Οι λογαριασμοί έρχονται σύντομα. Καταχωρήσαμε το αίτημά σας και θα επικοινωνήσουμε στο", back: "Επιστροφή στην αρχική",
  },
  rsvp: {
    invited: "Σας προσκαλούμε στον γάμο των", date: "Σάββατο, 12 Ιουνίου 2027", ceremony: "Τελετή", reception: "Δεξίωση",
    ceremonyPlace: "Ι.Ν. Αγίου Νικολάου, Αθήνα · 18:00", receptionPlace: "Κτήμα Kalesma, Αθήνα · 20:30",
    directions: "Οδηγίες", question: "Θα παρευρεθείτε;", yes: "Με χαρά θα έρθω", no: "Δυστυχώς δεν μπορώ",
    guests: "Αριθμός ατόμων", diet: "Διατροφικές προτιμήσεις (προαιρετικά)", send: "Αποστολή RSVP", name: "Το όνομά σας",
    thanksYes: "Ευχαριστούμε! Ανυπομονούμε να γιορτάσουμε μαζί σας.", thanksNo: "Ευχαριστούμε που μας ενημερώσατε. Θα μας λείψετε.",
    demo: "Δοκιμαστική πρόσκληση", nameReq: "Εισάγετε το όνομά σας", change: "Αλλαγή απάντησης",
  },
  legal: {
    termsTitle: "Όροι Χρήσης", privacyTitle: "Πολιτική Απορρήτου", updated: "Τελευταία ενημέρωση: Οκτώβριος 2026",
    terms: [
      "Χρησιμοποιώντας το Kalesma συμφωνείτε να χρησιμοποιείτε την πλατφόρμα μόνο για νόμιμους σκοπούς σχετικούς με την οργάνωση εκδηλώσεων.",
      "Είστε υπεύθυνοι για το περιεχόμενο που ανεβάζετε, συμπεριλαμβανομένων στοιχείων καλεσμένων και φωτογραφιών.",
      "Τα επί πληρωμή πακέτα είναι εφάπαξ αγορές ανά εκδήλωση. Η έκπτωση Early Bird ισχύει μόνο για τους πρώτους 50 χρήστες.",
      "Για οποιαδήποτε ερώτηση, επικοινωνήστε στο kalesmaonline@gmail.com.",
    ],
    privacy: [
      "Συλλέγουμε μόνο τα δεδομένα που απαιτούνται για την εκδήλωσή σας: στοιχεία λογαριασμού και στοιχεία καλεσμένων που καταχωρείτε.",
      "Τα δεδομένα καλεσμένων χρησιμοποιούνται αποκλειστικά για προσκλήσεις και RSVP. Δεν πουλάμε ποτέ προσωπικά δεδομένα.",
      "Μπορείτε να ζητήσετε εξαγωγή ή διαγραφή των δεδομένων σας οποτεδήποτε στο kalesmaonline@gmail.com.",
      "Χρησιμοποιούμε μόνο απαραίτητα cookies, για να θυμόμαστε τη γλώσσα σας και τη σύνδεσή σας.",
    ],
  },
  notFound: { title: "Η σελίδα δεν βρέθηκε", body: "Η σελίδα που αναζητάτε δεν υπάρχει ή έχει μετακινηθεί.", home: "Αρχική" },
};

const it: Dict = {
  brand: { tagline: "Partecipazione di Nozze" },
  nav: { features: "Funzionalità", pricing: "Prezzi", professionals: "Professionisti", getStarted: "Inizia", language: "Lingua" },
  hero: {
    eyebrow: "La piattaforma per matrimoni tutto-in-uno",
    subtitle: "L'ecosistema completo per la gestione di eventi e ospiti che unisce sposi, invitati e professionisti in un'unica elegante piattaforma.",
    plan: "Organizza il tuo Matrimonio",
    demo: "Vedi Demo RSVP",
  },
  features: {
    eyebrow: "Tutto ciò che ti serve",
    title: "Una piattaforma, infinite possibilità",
    subtitle: "Dalle liste degli invitati ai tableau, dalle partecipazioni alle gallerie fotografiche — Kalesma pensa a tutto.",
    items: [
      { t: "Lista Invitati Intelligente", d: "Monitora RSVP, preferenze alimentari e accompagnatori in tempo reale." },
      { t: "Inviti via Viber & SMS", d: "Invia messaggi gratuitamente con PDF automatici con codice QR." },
      { t: "Tableau Visivo", d: "Disposizione dei tavoli drag-and-drop con assegnazione in un clic." },
      { t: "Integrazione Google Maps", d: "Mappe di cerimonia e ricevimento con navigazione GPS in un tocco." },
      { t: "Foto AI", d: "Galleria QR dal vivo dove gli ospiti caricano le foto dell'evento." },
      { t: "Elenco Professionisti", d: "Scopri e prenota location, DJ, catering e fotografi." },
    ],
  },
  vendors: {
    eyebrow: "Per i professionisti",
    title: "Fai crescere la tua attività",
    subtitle: "Location, DJ, catering e fotografi possono presentare i loro servizi agli sposi che organizzano su Kalesma.",
    cta: "Registrati come Professionista",
    cats: ["Location", "DJ & Musica", "Catering", "Fotografia"],
  },
  pricing: {
    eyebrow: "Prezzi semplici",
    title: "Pacchetti per ogni matrimonio",
    early: "Early Bird: usa il codice FIRST50 per il 50% di sconto",
    popular: "Il più scelto",
    note: "Dopo i primi 50 utenti i prezzi aumentano automaticamente agli importi regolari (Standard €158, Premium €298).",
    plans: [
      { name: "Gratis", price: "0€", cta: "Inizia Gratis", f: ["Fino a 40 invitati", "Gestione lista invitati", "Pagina RSVP pubblica", "Integrazione Google Maps"] },
      { name: "Standard", price: "79€", cta: "Scegli Standard", f: ["Fino a 150 invitati", "Tutto del piano Gratis", "Invio Viber & SMS", "Tableau dei tavoli", "Partecipazioni PDF"] },
      { name: "Premium", price: "149€", cta: "Scegli Premium", f: ["Invitati illimitati", "Tutto del piano Standard", "Foto AI", "Elenco professionisti", "Supporto prioritario"] },
    ],
  },
  footer: { terms: "Termini di Servizio", privacy: "Privacy" },
  auth: {
    signIn: "Accedi", signUp: "Crea account", email: "Email", password: "Password", name: "Nome e cognome",
    submitIn: "Accedi", submitUp: "Crea account", switchToUp: "Non hai un account? Creane uno", switchToIn: "Hai già un account? Accedi",
    welcome: "Benvenuti su Kalesma", sub: "Organizza ogni dettaglio del tuo grande giorno in un unico posto.",
    invalidEmail: "Inserisci un'email valida", shortPw: "La password deve avere almeno 6 caratteri", nameReq: "Inserisci il tuo nome",
    checkEmail: "Quasi fatto! Abbiamo inviato un link di conferma a", signedIn: "Hai effettuato l'accesso come", logout: "Esci", account: "Il mio account", save: "Salva", saved: "Salvato", badLogin: "Email o password errati", exists: "Questa email è già registrata", unconfirmed: "Conferma prima la tua email", genericErr: "Qualcosa è andato storto. Riprova", loading: "Attendere…", soon: "Gli account arriveranno presto. Abbiamo registrato la tua richiesta e ti contatteremo a", back: "Torna alla home",
  },
  rsvp: {
    invited: "Siete invitati al matrimonio di", date: "Sabato 12 giugno 2027", ceremony: "Cerimonia", reception: "Ricevimento",
    ceremonyPlace: "Chiesa di Agios Nikolaos, Atene · 18:00", receptionPlace: "Tenuta Kalesma, Atene · 20:30",
    directions: "Indicazioni", question: "Parteciperai?", yes: "Accetto con gioia", no: "Purtroppo non posso",
    guests: "Numero di ospiti", diet: "Preferenze alimentari (facoltativo)", send: "Invia RSVP", name: "Il tuo nome",
    thanksYes: "Grazie! Non vediamo l'ora di festeggiare con te.", thanksNo: "Grazie per avercelo fatto sapere. Ci mancherai.",
    demo: "Invito dimostrativo", nameReq: "Inserisci il tuo nome", change: "Modifica risposta",
  },
  legal: {
    termsTitle: "Termini di Servizio", privacyTitle: "Informativa sulla Privacy", updated: "Ultimo aggiornamento: ottobre 2026",
    terms: [
      "Utilizzando Kalesma accetti di usare la piattaforma solo per scopi leciti legati all'organizzazione di eventi.",
      "Sei responsabile dei contenuti che carichi, inclusi i dati degli invitati e le foto.",
      "I pacchetti a pagamento sono acquisti una tantum per evento. Lo sconto Early Bird vale solo per i primi 50 utenti.",
      "Per qualsiasi domanda, scrivici a kalesmaonline@gmail.com.",
    ],
    privacy: [
      "Raccogliamo solo i dati necessari per il tuo evento: i dati dell'account e le informazioni sugli invitati che inserisci.",
      "I dati degli invitati sono usati esclusivamente per inviti e RSVP. Non vendiamo mai dati personali.",
      "Puoi richiedere l'esportazione o la cancellazione dei tuoi dati in qualsiasi momento a kalesmaonline@gmail.com.",
      "Usiamo solo cookie essenziali, per ricordare la lingua e mantenere l'accesso.",
    ],
  },
  notFound: { title: "Pagina non trovata", body: "La pagina che cerchi non esiste o è stata spostata.", home: "Vai alla home" },
};

export const dictionaries: Record<Lang, Dict> = { en, el, it };
const STORAGE_KEY = "kalesma-lang";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const I18nContext = createContext<Ctx>({ lang: "en", t: en, setLang: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
    if (saved && saved in dictionaries) setLangState(saved);
    else if (navigator.language?.toLowerCase().startsWith("el")) setLangState("el");
    else if (navigator.language?.toLowerCase().startsWith("it")) setLangState("it");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* ignore */ }
  }, []);

  return <I18nContext.Provider value={{ lang, t: dictionaries[lang], setLang }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
