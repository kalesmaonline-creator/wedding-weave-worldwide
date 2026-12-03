// Browser-safe localized copy for the visible /partners page (EL/EN/IT).
import type { Lang } from "@/lib/i18n";

type Copy = { h1: string; body: string[]; apply: string; terms: string; faqTitle: string; faq: { q: string; a: string }[]; vendorQ: string; vendorLink: string };

export const PARTNERS_PAGE: Record<Lang, Copy> = {
  el: {
    h1: "Πρόγραμμα συνεργατών Kalesma: 30% και 20%",
    body: [
      "Το Kalesma βοηθά ζευγάρια και οικογένειες να οργανώσουν γάμους, βαπτίσεις και γιορτές με ψηφιακά προσκλητήρια, RSVP, λίστα καλεσμένων και εργαλεία για την ημέρα της εκδήλωσης. Μπορείτε να μας συστήνετε με τον δικό σας σύνδεσμο ή κωδικό.",
      "Αν μας συστήσετε επαγγελματία: κερδίζετε 30% από την αμοιβή του Kalesma σε κάθε επιβεβαιωμένη δουλειά του. Παράδειγμα: σε κράτηση 2.000€ η αμοιβή του Kalesma (5%) είναι 100€ και εσείς λαμβάνετε 30€.",
      "Αν μας συστήσετε ζευγάρι: κερδίζετε 20% επί της καθαρής αξίας χωρίς ΦΠΑ (π.χ. 19,19€ σε πακέτο 119€, επί της καθαρής αξίας 95,97€ χωρίς ΦΠΑ). Οι δωρεάν εγγραφές δεν αποφέρουν προμήθεια.",
      "Οι προμήθειες εγκρίνονται μετά την περίοδο επιστροφών 14 ημερών και καταβάλλονται μία φορά τον μήνα, μόλις το εγκεκριμένο υπόλοιπό σας φτάσει τα 30€, με IRIS ή τραπεζική μεταφορά. Στον προσωπικό σας πίνακα βλέπετε επισκέψεις, εγγραφές και προμήθειες. Τα προσωπικά στοιχεία των πελατών δεν εμφανίζονται ποτέ. Η συμμετοχή είναι δωρεάν.",
      "Για να ξεκινήσετε, πατήστε «Κάνε αίτηση», συνδεθείτε και πάρτε τον προσωπικό σας σύνδεσμο.",
    ],
    apply: "Κάνε αίτηση",
    terms: "Όροι προγράμματος",
    faqTitle: "Συχνές ερωτήσεις",
    faq: [
      { q: "Ποιος μπορεί να γίνει συνεργάτης;", a: "Οποιοσδήποτε: φωτογράφοι, wedding planners, χώροι εκδηλώσεων, ανθοπωλεία, δημιουργοί περιεχομένου ή απλώς κάποιος που γνωρίζει επαγγελματίες ή ζευγάρια." },
      { q: "Από πού βγαίνει το 30%;", a: "Από την αμοιβή του Kalesma (το 5% της κράτησης), όχι από όλη την αξία της δουλειάς. Σε κράτηση 2.000€ λαμβάνετε 30€." },
      { q: "Πότε πληρώνομαι;", a: "Οι προμήθειες εγκρίνονται μετά την περίοδο επιστροφών 14 ημερών και καταβάλλονται μία φορά τον μήνα, μόλις το εγκεκριμένο υπόλοιπό σας φτάσει τα 30€, με IRIS ή τραπεζική μεταφορά." },
      { q: "Βλέπω τα στοιχεία των πελατών;", a: "Όχι. Βλέπετε μόνο αριθμό παραγγελίας, πακέτο, ποσό προμήθειας και ημερομηνία." },
    ],
    vendorQ: "Είστε επαγγελματίας και θέλετε προφίλ στον κατάλογο;",
    vendorLink: "Αίτηση επαγγελματία",
  },
  en: {
    h1: "Kalesma Partner Programme: 30% and 20%",
    body: [
      "Kalesma helps couples and families plan weddings, christenings and celebrations with digital invitations, RSVP, guest lists and day-of tools. You can recommend us with your own personal link or code.",
      "Refer a wedding professional: you earn 30% of Kalesma's fee on every confirmed booking they make. Example: on a €2,000 booking, Kalesma's fee (5%) is €100 and you receive €30.",
      "Refer a couple: you earn 20% on the net price excluding VAT (e.g. €19.19 on a €119 package, calculated on the net price of €95.97 excluding VAT). Free sign-ups do not earn commission.",
      "Commissions are approved after the 14-day refund period and paid once a month, once your approved balance reaches €30, by IRIS or bank transfer. Your personal dashboard shows visits, sign-ups and commissions. Customers' personal details are never shown. Joining is free.",
      "To get started, tap “Apply”, sign in and get your personal link.",
    ],
    apply: "Apply",
    terms: "Programme terms",
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "Who can become a partner?", a: "Anyone: photographers, wedding planners, venues, florists, content creators, or simply someone who knows professionals or couples." },
      { q: "Where does the 30% come from?", a: "From Kalesma's fee (5% of the booking), not from the full value of the job. On a €2,000 booking you receive €30." },
      { q: "When do I get paid?", a: "Commissions are approved after the 14-day refund period and paid once a month, once your approved balance reaches €30, by IRIS or bank transfer." },
      { q: "Can I see customers' details?", a: "No. You only see order number, package, commission amount and date." },
    ],
    vendorQ: "Are you a professional who wants a directory profile?",
    vendorLink: "Professional application",
  },
  it: {
    h1: "Programma partner Kalesma: 30% e 20%",
    body: [
      "Kalesma aiuta coppie e famiglie a organizzare matrimoni, battesimi e feste con partecipazioni digitali, RSVP, lista invitati e strumenti per il giorno dell'evento. Puoi consigliarci con il tuo link o codice personale.",
      "Se ci segnali un professionista: guadagni il 30% del compenso di Kalesma su ogni sua prenotazione confermata. Esempio: su una prenotazione di 2.000€ il compenso di Kalesma (5%) è 100€ e tu ricevi 30€.",
      "Se ci segnali una coppia: guadagni il 20% sul prezzo netto IVA esclusa (es. 19,19€ su un pacchetto da 119€, calcolati sul prezzo netto di 95,97€ IVA esclusa). Le iscrizioni gratuite non generano commissioni.",
      "Le commissioni vengono approvate dopo il periodo di rimborso di 14 giorni e pagate una volta al mese, quando il saldo approvato raggiunge i 30€, tramite IRIS o bonifico. Nella tua dashboard vedi visite, iscrizioni e commissioni. I dati personali dei clienti non vengono mai mostrati. La partecipazione è gratuita.",
      "Per iniziare, tocca «Candidati», accedi e ottieni il tuo link personale.",
    ],
    apply: "Candidati",
    terms: "Termini del programma",
    faqTitle: "Domande frequenti",
    faq: [
      { q: "Chi può diventare partner?", a: "Chiunque: fotografi, wedding planner, location, fioristi, content creator o semplicemente chi conosce professionisti o coppie." },
      { q: "Da dove proviene il 30%?", a: "Dal compenso di Kalesma (il 5% della prenotazione), non dall'intero valore del lavoro. Su una prenotazione di 2.000€ ricevi 30€." },
      { q: "Quando vengo pagato?", a: "Le commissioni vengono approvate dopo il periodo di rimborso di 14 giorni e pagate una volta al mese, quando il saldo approvato raggiunge i 30€, tramite IRIS o bonifico." },
      { q: "Vedo i dati dei clienti?", a: "No. Vedi solo numero d'ordine, pacchetto, importo della commissione e data." },
    ],
    vendorQ: "Sei un professionista e vuoi un profilo nel catalogo?",
    vendorLink: "Candidatura professionista",
  },
};
