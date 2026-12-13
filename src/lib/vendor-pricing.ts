// Browser-safe localized copy for professional pricing (EL/EN/IT).
// Numbers live here as constants so the visible prices and the tests never drift apart.
import type { Lang } from "@/lib/i18n";

/** Monthly price of the featured professional tier, in euros. */
export const VENDOR_PRO_MONTH = 19;
/** Prepaid yearly price of the featured professional tier, in euros. */
export const VENDOR_PRO_YEAR = 190;
/** Commission applied only to bookings confirmed through the platform, in percent. */
export const VENDOR_COMMISSION_PCT = 5;

type Cell = boolean | string;
type Row = [string, Cell, Cell];

export type VendorTier = {
  badge: string;
  name: string;
  price: string;
  period: string;
  lead: string;
  cta: string;
  /** WhatsApp message used by the featured tier; the free tier links to the application form instead. */
  msg?: string;
};

export const VENDOR_PRICING: Record<Lang, {
  eyebrow: string;
  title: string;
  subtitle: string;
  feature: string;
  tiers: [VendorTier, VendorTier];
  rows: Row[];
  commission: string;
  note: string;
  activation: string;
}> = {
  el: {
    eyebrow: "Τιμολόγηση επαγγελματιών",
    title: "Ξεκάθαρα: 0€ για να μπείτε, 19€ για να ξεχωρίσετε",
    subtitle: "Σαν σε μια πλατφόρμα παράδοσης: η καταχώριση είναι δωρεάν και πληρώνετε μόνο όταν φτάσει πραγματική δουλειά.",
    feature: "Τι περιλαμβάνει",
    tiers: [
      {
        badge: "Δωρεάν",
        name: "Βασική Καταχώριση",
        price: "0€",
        period: "χωρίς πάγιο",
        lead: "Προφίλ στον κατάλογο, χωρίς δέσμευση και χωρίς ημερομηνία λήξης.",
        cta: "Δωρεάν εγγραφή",
      },
      {
        badge: "Προβεβλημένος",
        name: "Kalesma PRO",
        price: "19€",
        period: "ανά μήνα · 190€ ανά έτος",
        lead: "Για επαγγελματίες που θέλουν να εμφανίζονται πρώτοι στην πόλη και την κατηγορία τους.",
        cta: "Θέλω Kalesma PRO",
        msg: "Γεια σας! Θέλω το Kalesma PRO (19€/μήνα) για την επιχείρησή μου. Η επιχείρησή μου είναι: ",
      },
    ],
    rows: [
      ["Κόστος εγγραφής", "0€", "0€"],
      ["Πάγιο / συνδρομή", "0€", "19€ / μήνα"],
      ["Προμήθεια σε επιβεβαιωμένη κράτηση", "5%", "5%"],
      ["Προφίλ με φωτογραφίες & περιγραφή", true, true],
      ["Θέση στην κατηγορία σας", "Κανονική σειρά", "1η σειρά"],
      ["Σήμα επαληθευμένου επαγγελματία", false, true],
      ["Προβολή στην αρχική σελίδα", false, true],
      ["Προτεραιότητα στα αιτήματα ζευγαριών", false, true],
      ["Υποστήριξη", "Ηλεκτρονικό ταχυδρομείο", "Προτεραιότητας"],
    ],
    commission: "Η προμήθεια 5% εφαρμόζεται μόνο σε κράτηση που επιβεβαιώνεται μέσω της πλατφόρμας — όχι σε πελάτες που βρίσκετε μόνοι σας.",
    note: "Χωρίς ετήσιο πάγιο, χωρίς δεσμευτικό συμβόλαιο, χωρίς κρυφές χρεώσεις.",
    activation: "Η ενεργοποίηση του PRO γίνεται από την ομάδα του Kalesma μετά την επικοινωνία σας.",
  },
  en: {
    eyebrow: "Professional pricing",
    title: "Clear pricing: 0€ to join, 19€ to stand out",
    subtitle: "Like a delivery platform: the listing is free, and you only pay when real work arrives.",
    feature: "What's included",
    tiers: [
      {
        badge: "Free",
        name: "Basic Listing",
        price: "0€",
        period: "no recurring fee",
        lead: "A profile in the directory, with no commitment and no end date.",
        cta: "Join for free",
      },
      {
        badge: "Featured",
        name: "Kalesma PRO",
        price: "19€",
        period: "per month · 190€ per year",
        lead: "For professionals who want to appear first in their city and category.",
        cta: "I want Kalesma PRO",
        msg: "Hello! I'd like Kalesma PRO (€19/month) for my business. My business is: ",
      },
    ],
    rows: [
      ["Sign-up cost", "0€", "0€"],
      ["Recurring fee", "0€", "€19 / month"],
      ["Commission on a confirmed booking", "5%", "5%"],
      ["Profile with photos & description", true, true],
      ["Placement in your category", "Regular order", "First place"],
      ["Verified professional badge", false, true],
      ["Shown on the homepage", false, true],
      ["Priority on couple requests", false, true],
      ["Support", "Email", "Priority"],
    ],
    commission: "The 5% commission applies only to bookings confirmed through the platform — never to clients you find on your own.",
    note: "No annual fee, no lock-in contract, no hidden charges.",
    activation: "PRO is activated by the Kalesma team after we hear from you.",
  },
  it: {
    eyebrow: "Prezzi per i professionisti",
    title: "Prezzi chiari: 0€ per entrare, 19€ per distinguersi",
    subtitle: "Come su una piattaforma di delivery: l'inserzione è gratuita e paghi solo quando arriva lavoro vero.",
    feature: "Cosa include",
    tiers: [
      {
        badge: "Gratis",
        name: "Inserzione Base",
        price: "0€",
        period: "senza canone",
        lead: "Un profilo nell'elenco, senza vincoli e senza scadenza.",
        cta: "Iscriviti gratis",
      },
      {
        badge: "In evidenza",
        name: "Kalesma PRO",
        price: "19€",
        period: "al mese · 190€ all'anno",
        lead: "Per i professionisti che vogliono comparire per primi in città e categoria.",
        cta: "Voglio Kalesma PRO",
        msg: "Buongiorno! Vorrei Kalesma PRO (19€/mese) per la mia attività. La mia attività è: ",
      },
    ],
    rows: [
      ["Costo di iscrizione", "0€", "0€"],
      ["Canone ricorrente", "0€", "19€ / mese"],
      ["Commissione sulla prenotazione confermata", "5%", "5%"],
      ["Profilo con foto e descrizione", true, true],
      ["Posizionamento in categoria", "Ordine regolare", "Primo posto"],
      ["Distintivo professionista verificato", false, true],
      ["Visibilità in homepage", false, true],
      ["Priorità sulle richieste delle coppie", false, true],
      ["Assistenza", "Email", "Prioritaria"],
    ],
    commission: "La commissione del 5% si applica solo alle prenotazioni confermate tramite la piattaforma, mai ai clienti che trovate da soli.",
    note: "Nessun canone annuale, nessun contratto vincolante, nessun costo nascosto.",
    activation: "Il PRO viene attivato dal team Kalesma dopo il vostro contatto.",
  },
};

/** The couple's end-to-end journey, shown as numbered steps. */
export const WHOLE_WEDDING: Record<Lang, {
  eyebrow: string;
  title: string;
  subtitle: string;
  steps: { t: string; d: string }[];
  cta: string;
}> = {
  el: {
    eyebrow: "Όλος ο γάμος σας",
    title: "Ένα μέρος, από την πρόσκληση μέχρι το τελευταίο τραπέζι",
    subtitle: "Δέκα εφαρμογές και ένα τετράδιο γίνονται ένα link. Τα φτιάχνετε όλα μόνοι σας, με τη δική σας ροή.",
    steps: [
      { t: "Φτιάχνετε την πρόσκληση", d: "Σχέδιο, φωτογραφίες, πρόγραμμα και χάρτες — σε ελληνικά, αγγλικά ή ιταλικά." },
      { t: "Την στέλνετε με ένα link", d: "WhatsApp ή email, χωρίς εκτύπωση και ταχυδρομείο." },
      { t: "Οι καλεσμένοι απαντούν", d: "RSVP, συνοδοί, διατροφικές ανάγκες και αλλεργίες μπαίνουν μόνοι τους στη λίστα." },
      { t: "Βλέπετε ποιος έρχεται", d: "Μία λίστα που ενημερώνεται συνέχεια, αντί για τηλέφωνα και σημειώματα." },
      { t: "Στήνετε τα τραπέζια", d: "Οπτικό πλάνο: βάζετε κάθε καλεσμένο στη θέση του με λίγα αγγίγματα." },
      { t: "Κλείνετε τους επαγγελματίες", d: "Χώροι, φωτογράφοι, μουσική και catering σε έναν ελεγμένο κατάλογο, με αίτημα προσφοράς." },
      { t: "Μαζεύετε τις φωτογραφίες", d: "Οι καλεσμένοι σκανάρουν ένα QR και ανεβάζουν τις δικές τους φωτογραφίες τη βραδιά." },
    ],
    cta: "Φτιάξτε δωρεάν το προσκλητήριό σας",
  },
  en: {
    eyebrow: "Your whole wedding",
    title: "One place, from the invitation to the last table",
    subtitle: "Ten apps and a notebook become a single link. You build all of it yourself, at your own pace.",
    steps: [
      { t: "Create the invitation", d: "Design, photos, schedule and maps — in English, Greek or Italian." },
      { t: "Send it with one link", d: "WhatsApp or email, no printing and no posting." },
      { t: "Guests reply", d: "RSVP, plus-ones, dietary needs and allergies land in your list automatically." },
      { t: "See who is coming", d: "One list that keeps updating, instead of phone calls and sticky notes." },
      { t: "Set the tables", d: "A visual plan: put every guest in their seat in a few taps." },
      { t: "Book your professionals", d: "Venues, photographers, music and catering in one checked directory, with a quote request." },
      { t: "Collect the photos", d: "Guests scan a QR code and upload their own photos on the night." },
    ],
    cta: "Create your free invitation",
  },
  it: {
    eyebrow: "Tutto il vostro matrimonio",
    title: "Un solo posto, dall'invito all'ultimo tavolo",
    subtitle: "Dieci app e un quaderno diventano un unico link. Costruite tutto voi, con i vostri tempi.",
    steps: [
      { t: "Create l'invito", d: "Grafica, foto, programma e mappe — in italiano, inglese o greco." },
      { t: "Inviate con un link", d: "WhatsApp o email, senza stampa e senza posta." },
      { t: "Gli ospiti rispondono", d: "RSVP, accompagnatori, esigenze alimentari e allergie finiscono nella lista da sole." },
      { t: "Vedete chi viene", d: "Una lista sempre aggiornata, invece di telefonate e post-it." },
      { t: "Sistemate i tavoli", d: "Piantina visiva: mettete ogni ospite al suo posto con pochi tocchi." },
      { t: "Prenotate i professionisti", d: "Location, fotografi, musica e catering in un elenco controllato, con richiesta di preventivo." },
      { t: "Raccogliete le foto", d: "Gli ospiti scansionano un QR e caricano le loro foto la sera stessa." },
    ],
    cta: "Create il vostro invito gratis",
  },
};
