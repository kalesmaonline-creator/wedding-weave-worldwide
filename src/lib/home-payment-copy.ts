import type { Lang } from "@/lib/i18n";

export const HOME_PAYMENT_COPY = {
  el: {
    payments: "Τρόποι πληρωμής",
    methods: "Πληρωμή με PayPal ή IRIS. Η επιλογή πιστωτικής/χρεωστικής κάρτας χωρίς λογαριασμό προσφέρεται από την PayPal όπου είναι διαθέσιμη.",
    otherMethods: "Δεκτή και η τραπεζική κατάθεση.",
    confirmation: "Ενεργοποίηση μετά την επιβεβαίωση της πληρωμής.",
    photos: "Οι φωτογραφίες των καλεσμένων σας, όλες μαζί",
    standalone: "Μεμονωμένη προσθήκη",
    basic: "Ή ως προσθήκη στο Basic με +{price} κατά την αγορά του πακέτου.",
    buy: "Αποκτήστε το Live Photo Stream",
  },
  en: {
    payments: "Payment methods",
    methods: "Pay with PayPal or IRIS. PayPal offers credit/debit card payment without an account where available.",
    otherMethods: "Bank transfer is also accepted.",
    confirmation: "Activated after payment is confirmed.",
    photos: "All your guests’ photos, together",
    standalone: "Standalone add-on",
    basic: "Or add it to Basic for +{price} when purchasing the plan.",
    buy: "Get Live Photo Stream",
  },
  it: {
    payments: "Metodi di pagamento",
    methods: "Paga con PayPal o IRIS. PayPal offre il pagamento con carta di credito/debito senza un account dove disponibile.",
    otherMethods: "Accettiamo anche il bonifico bancario.",
    confirmation: "Attivazione dopo la conferma del pagamento.",
    photos: "Tutte le foto dei vostri ospiti, insieme",
    standalone: "Extra acquistabile separatamente",
    basic: "Oppure aggiungetelo a Basic per +{price} durante l’acquisto del pacchetto.",
    buy: "Acquista Live Photo Stream",
  },
} satisfies Record<Lang, Record<string, string>>;