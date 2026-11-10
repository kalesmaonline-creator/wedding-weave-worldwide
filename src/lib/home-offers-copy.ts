import type { Lang } from "@/lib/i18n";

type Month = [string, string];

export const OFFERS_COPY: Record<Lang, {
  wa: { label: string; msg: string };
  lead: { title: string; text: string; placeholder: string; cta: string; busy: string; invalid: string; doneTitle: string; doneText: string; couponLabel: string; copy: string; copied: string; months: Month[] };
  vip: { badge: string; title: string; text: string; items: string[]; early: string; regular: string; left: string; cta: string; msg: string; note: string };
}> = {
  el: {
    wa: { label: "Μιλήστε μαζί μας στο WhatsApp", msg: "Γεια σας! Θα ήθελα πληροφορίες για το Kalesma.online." },
    lead: {
      title: "Δωρεάν Checklist Γάμου 12 μηνών",
      text: "Τι πρέπει να κλείσετε και πότε, μήνα με τον μήνα. Στείλτε το email σας και παίρνετε τη λίστα άμεσα, μαζί με κουπόνι 15% για το Premium πακέτο.",
      placeholder: "Το email σας", cta: "Θέλω το Checklist", busy: "Αποστολή…", invalid: "Συμπληρώστε ένα έγκυρο email.",
      doneTitle: "Το Checklist σας είναι έτοιμο!", doneText: "Κρατήστε τον κωδικό σας για 15% έκπτωση στο Premium. Γράψτε μας στο WhatsApp για να τον εφαρμόσουμε.",
      couponLabel: "Κουπόνι", copy: "Αντιγραφή", copied: "Αντιγράφηκε",
      months: [
        ["12 μήνες πριν", "Ημερομηνία, προϋπολογισμός, πρώτη λίστα καλεσμένων."],
        ["10-11 μήνες πριν", "Κλείστε χώρο τελετής και δεξίωσης."],
        ["9 μήνες πριν", "Φωτογράφος και βίντεο."],
        ["8 μήνες πριν", "Catering, μουσική, DJ ή ορχήστρα."],
        ["6-7 μήνες πριν", "Νυφικό, κοστούμι, λουλούδια. Για destination γάμους: δωμάτια και μεταφορές για τους καλεσμένους."],
        ["5 μήνες πριν", "Save the Date προς τους καλεσμένους."],
        ["4 μήνες πριν", "Βέρες, νονοί, επίσημες διαδικασίες και έγγραφα."],
        ["3 μήνες πριν", "Ψηφιακά προσκλητήρια με RSVP."],
        ["2 μήνες πριν", "Δοκιμή μακιγιάζ-μαλλιών, μενού, πρόγραμμα ημέρας."],
        ["1 μήνας πριν", "Τελική λίστα καλεσμένων και διάταξη τραπεζιών."],
        ["1 εβδομάδα πριν", "Επιβεβαίωση με όλους τους προμηθευτές."],
        ["Η μεγάλη μέρα", "Εσείς απολαμβάνετε. Όλα είναι έτοιμα."],
      ],
    },
    vip: {
      badge: "VIP Concierge", title: "Το στήνουμε εμείς για εσάς",
      text: "Δεν έχετε χρόνο; Φτιάχνουμε το προσκλητήριο, τη λίστα καλεσμένων και το RSVP για λογαριασμό σας.",
      items: ["Σχεδιασμός προσκλητηρίου με τα στοιχεία σας", "Εισαγωγή και οργάνωση της λίστας καλεσμένων", "Στήσιμο RSVP και υπενθυμίσεις", "Εύρεση, προσφορές & κλείσιμο επαγγελματιών γάμου για εσάς (φωτογράφοι, DJ, χώροι κ.ά.)", "Άμεση επικοινωνία μαζί μας στο WhatsApp"],
      early: "Early bird για τα πρώτα {limit} ζευγάρια", regular: "Κανονική τιμή", left: "Μία φορά ανά εκδήλωση",
      cta: "Θέλω VIP Concierge", msg: "Γεια σας! Ενδιαφέρομαι για το πακέτο VIP Concierge του Kalesma.online.",
      note: "Η πληρωμή γίνεται μετά την επιβεβαίωση του πακέτου από εμάς.",
    },
  },
  en: {
    wa: { label: "Chat with us on WhatsApp", msg: "Hello! I'd like some information about Kalesma.online." },
    lead: {
      title: "Free 12-month Wedding Checklist",
      text: "What to book and when, month by month. Enter your email to get the list right away, plus a 15% coupon for the Premium package.",
      placeholder: "Your email", cta: "Send me the Checklist", busy: "Sending…", invalid: "Please enter a valid email.",
      doneTitle: "Your Checklist is ready!", doneText: "Keep your code for 15% off Premium. Message us on WhatsApp and we will apply it.",
      couponLabel: "Coupon", copy: "Copy", copied: "Copied",
      months: [
        ["12 months before", "Date, budget, first guest list."],
        ["10-11 months before", "Book the ceremony and reception venues."],
        ["9 months before", "Photographer and videographer."],
        ["8 months before", "Catering, music, DJ or band."],
        ["6-7 months before", "Dress, suit, flowers. For destination weddings: guest rooms and transport."],
        ["5 months before", "Send Save the Dates."],
        ["4 months before", "Rings, godparents, legal paperwork."],
        ["3 months before", "Digital invitations with RSVP."],
        ["2 months before", "Hair and makeup trial, menu, day schedule."],
        ["1 month before", "Final guest list and seating."],
        ["1 week before", "Confirm with every supplier."],
        ["The big day", "You enjoy it. Everything is ready."],
      ],
    },
    vip: {
      badge: "VIP Concierge", title: "We set it up for you",
      text: "No time? We build your invitation, guest list and RSVP for you.",
      items: ["Invitation designed with your details", "Guest list imported and organised", "RSVP set up with reminders", "Finding, quotes & booking wedding vendors on your behalf (photographers, DJs, venues and more)", "Direct line to us on WhatsApp"],
      early: "Early bird for the first {limit} couples", regular: "Regular price", left: "One time per event",
      cta: "I want VIP Concierge", msg: "Hello! I'm interested in the VIP Concierge package at Kalesma.online.",
      note: "Payment is taken after we confirm the package with you.",
    },
  },
  it: {
    wa: { label: "Scrivici su WhatsApp", msg: "Buongiorno! Vorrei informazioni su Kalesma.online." },
    lead: {
      title: "Checklist matrimonio gratuita di 12 mesi",
      text: "Cosa prenotare e quando, mese per mese. Inserisci la tua email e ricevi subito la lista, con un coupon del 15% per il pacchetto Premium.",
      placeholder: "La tua email", cta: "Voglio la Checklist", busy: "Invio…", invalid: "Inserisci un'email valida.",
      doneTitle: "La tua Checklist è pronta!", doneText: "Conserva il codice per il 15% di sconto sul Premium. Scrivici su WhatsApp e lo applichiamo.",
      couponLabel: "Coupon", copy: "Copia", copied: "Copiato",
      months: [
        ["12 mesi prima", "Data, budget, prima lista invitati."],
        ["10-11 mesi prima", "Prenota cerimonia e ricevimento."],
        ["9 mesi prima", "Fotografo e videomaker."],
        ["8 mesi prima", "Catering, musica, DJ o band."],
        ["6-7 mesi prima", "Abito, completo, fiori. Per i destination wedding: camere e trasporti per gli ospiti."],
        ["5 mesi prima", "Invia i Save the Date."],
        ["4 mesi prima", "Fedi, testimoni, documenti."],
        ["3 mesi prima", "Inviti digitali con RSVP."],
        ["2 mesi prima", "Prova trucco e capelli, menu, programma."],
        ["1 mese prima", "Lista invitati definitiva e tavoli."],
        ["1 settimana prima", "Conferma con tutti i fornitori."],
        ["Il grande giorno", "Tu ti godi la festa. Tutto è pronto."],
      ],
    },
    vip: {
      badge: "VIP Concierge", title: "Lo prepariamo noi per te",
      text: "Non hai tempo? Creiamo invito, lista invitati e RSVP al posto tuo.",
      items: ["Invito creato con i tuoi dati", "Lista invitati importata e organizzata", "RSVP con promemoria", "Ricerca, preventivi e prenotazione dei fornitori per voi (fotografi, DJ, location e altro)", "Contatto diretto su WhatsApp"],
      early: "Early bird per le prime {limit} coppie", regular: "Prezzo regolare", left: "Una volta per evento",
      cta: "Voglio il VIP Concierge", msg: "Buongiorno! Mi interessa il pacchetto VIP Concierge di Kalesma.online.",
      note: "Il pagamento avviene dopo la conferma del pacchetto.",
    },
  },
};
