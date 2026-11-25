import type { Lang } from "@/lib/i18n";

export const HOME_PAYMENT_COPY = {
  el: {
    payments: "Τρόποι πληρωμής",
    methods: "IRIS · Τραπεζική κατάθεση · PayPal",
    confirmation: "Ενεργοποίηση μετά την επιβεβαίωση της πληρωμής.",
    photos: "Οι φωτογραφίες των καλεσμένων σας, όλες μαζί",
    standalone: "Μεμονωμένη προσθήκη",
    basic: "Ή ως προσθήκη στο Basic με +{price} κατά την αγορά του πακέτου.",
    buy: "Αποκτήστε το Live Photo Stream",
  },
  en: {
    payments: "Payment methods",
    methods: "IRIS · Bank transfer · PayPal",
    confirmation: "Activated after payment is confirmed.",
    photos: "All your guests’ photos, together",
    standalone: "Standalone add-on",
    basic: "Or add it to Basic for +{price} when purchasing the plan.",
    buy: "Get Live Photo Stream",
  },
  it: {
    payments: "Metodi di pagamento",
    methods: "IRIS · Bonifico bancario · PayPal",
    confirmation: "Attivazione dopo la conferma del pagamento.",
    photos: "Tutte le foto dei vostri ospiti, insieme",
    standalone: "Extra acquistabile separatamente",
    basic: "Oppure aggiungetelo a Basic per +{price} durante l’acquisto del pacchetto.",
    buy: "Acquista Live Photo Stream",
  },
} satisfies Record<Lang, Record<string, string>>;