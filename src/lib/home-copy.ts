// Browser-safe homepage copy (hero, audience split, features) and hero image sources.
// Replace HERO_IMAGES entries to swap the desktop (landscape) and mobile (portrait, <768px) photos.
import type { Lang } from "@/lib/i18n";
import heroDesktop from "@/assets/home-optimized/hero-couple-1440.webp.asset.json";
import heroMobile from "@/assets/home-optimized/hero-couple-768-768.webp.asset.json";

const founderImages = import.meta.glob<string>("/src/assets/founder.webp", { eager: true, query: "?url", import: "default" });
export const FOUNDER_IMAGE = Object.values(founderImages)[0];

export const HERO_IMAGES = {
  desktop: { src: heroDesktop.url, width: 1440, height: 883, position: "center" },
  mobile: { src: heroMobile.url, width: 768, height: 1024, position: "center 75%" },
} as const;

type FeatureKey = "savedate" | "languages" | "rsvp" | "travel" | "seating" | "photos" | "vendors";

export type HomeCopy = {
  hero: { title: string; subtitle: string; bullets: [string, string, string]; primary: string; secondary: string; trust: string; imageAlt: string };
  about: { eyebrow: string; title: string; text: string; link: string; whatsapp: string; imageAlt: string };
  split: {
    label: string;
    couples: { title: string; lead: string; points: string[]; cta: string };
    pros: { title: string; lead: string; cta: string; partner: string; partnerCta: string };
  };
  features: { title: string; subtitle: string; items: Record<FeatureKey, { t: string; d: string }> };
  vendorsTitle: string;
  pricingTitle: string;
};

export const FEATURE_ORDER: FeatureKey[] = ["savedate", "rsvp", "seating", "photos", "travel", "languages"];

export const HOME_V2: Record<Lang, HomeCopy> = {
  en: {
    about: {
      eyebrow: "Who is behind Kalesma",
      title: "Hi, I'm Angeliki.",
      text: "I built Kalesma at home in Patras so couples can stop chasing replies and lost notes. When you need help, you talk to me — by phone or WhatsApp, not a robot.",
      link: "Read my story",
      whatsapp: "Message me on WhatsApp",
      imageAlt: "Angeliki, founder of Kalesma",
    },
    hero: {
      title: "Plan your entire wedding in one place.",
      subtitle: "From digital invitations and automatic RSVP to seating charts and wedding professionals in Greece — all in one link.",
      bullets: [
        "Invitation & RSVP: guests, replies and dietary needs, automatically.",
        "Reception planning: seating plan and a QR code to collect guest photos.",
        "Wedding professionals with clear prices: venues, photographers, catering and music with a clear cost estimate.",
      ],
      primary: "Create your free invitation",
      secondary: "See a live demo",
      trust: "Free for up to 40 guests · No credit card · 14-day money-back guarantee on paid plans",
      imageAlt: "Elegant wedding reception table set for guests in Greece",
    },
    split: {
      label: "Who Kalesma is for",
      couples: {
        title: "For couples",
        lead: "Create your free invitation and manage every guest in one place.",
        points: ["Multilingual invitations (EN / EL / IT)", "Online RSVP", "Guest list", "Seating plan", "Travel info & maps"],
        cta: "Create your free invitation",
      },
      pros: {
        title: "For wedding professionals",
        lead: "Free basic listing, with an optional PRO subscription. 5% commission only on confirmed bookings.",
        cta: "Join the vendor directory",
        partner: "Recommend Kalesma to your couples and earn 20% on every package they buy.",
        partnerCta: "Partner programme",
      },
    },
    features: {
      title: "Everything your guests need, in one link",
      subtitle: "Built for weddings in Greece with guests travelling from abroad.",
      items: {
        savedate: { t: "Save the Date", d: "Let your guests know the date early, with one link." },
        languages: { t: "Multilingual invitations", d: "Your invitation in English, Greek or Italian — guests read it in their language." },
        rsvp: { t: "RSVP with dietary needs & plus-ones", d: "Guests reply online; answers land in your guest list automatically." },
        travel: { t: "Travel & maps", d: "Ceremony and reception maps, plus travel and stay details for guests from abroad." },
        seating: { t: "Visual seating plan", d: "Arrange tables and seat guests in a few taps." },
        photos: { t: "QR photo album", d: "Guests scan a QR code and upload their photos on the night." },
        vendors: { t: "Greek wedding vendor directory", d: "Venues, photographers, music, catering and more across Greece." },
      },
    },
    vendorsTitle: "Greek wedding vendors, approved by our team",
    pricingTitle: "One-time price per event. No subscription.",
  },
  el: {
    about: {
      eyebrow: "Ποιος βρίσκεται πίσω από το Kalesma",
      title: "Γεια σας, είμαι η Αγγελική.",
      text: "Έφτιαξα το Kalesma από το σπίτι μου στην Πάτρα, για να σταματήσουν τα ζευγάρια να κυνηγούν απαντήσεις και χαρτάκια. Όταν χρειάζεστε βοήθεια, μιλάτε με εμένα — στο τηλέφωνο ή στο WhatsApp, όχι με ρομπότ.",
      link: "Διαβάστε την ιστορία μου",
      whatsapp: "Στείλτε μου στο WhatsApp",
      imageAlt: "Η Αγγελική, δημιουργός του Kalesma",
    },
    hero: {
      title: "Οργανώστε εξολοκλήρου τον γάμο σας σε ένα μέρος.",
      subtitle: "Από το ψηφιακό προσκλητήριο και το αυτόματο RSVP, μέχρι το πλάνο τραπεζιών και τους επαγγελματίες γάμου — όλα σε ένα link.",
      bullets: [
        "Προσκλητήριο & RSVP: καλεσμένοι, απαντήσεις και διατροφικές ανάγκες αυτόματα.",
        "Οργάνωση δεξίωσης: πλάνο τραπεζιών και συγκέντρωση φωτογραφιών με QR code.",
        "Επαγγελματίες με καθαρές τιμές: χώροι, φωτογράφοι, catering και μουσική με ξεκάθαρη εκτίμηση κόστους.",
      ],
      primary: "Φτιάξτε δωρεάν το προσκλητήριό σας",
      secondary: "Δείτε ζωντανό δείγμα",
      trust: "Δωρεάν έως 40 καλεσμένους · Χωρίς πιστωτική κάρτα · Εγγύηση επιστροφής χρημάτων 14 ημερών στα πακέτα επί πληρωμή",
      imageAlt: "Κομψά στολισμένο τραπέζι γαμήλιας δεξίωσης στην Ελλάδα",
    },
    split: {
      label: "Για ποιους είναι το Kalesma",
      couples: {
        title: "Για ζευγάρια",
        lead: "Φτιάξτε δωρεάν το προσκλητήριό σας και οργανώστε όλους τους καλεσμένους σε ένα μέρος.",
        points: ["Πολύγλωσσα προσκλητήρια (EN / EL / IT)", "Online RSVP", "Λίστα καλεσμένων", "Πλάνο τραπεζιών", "Ταξιδιωτικές πληροφορίες & χάρτες"],
        cta: "Φτιάξτε δωρεάν το προσκλητήριό σας",
      },
      pros: {
        title: "Για επαγγελματίες γάμου",
        lead: "Δωρεάν βασική καταχώριση, με προαιρετική συνδρομή PRO. Προμήθεια 5% μόνο σε επιβεβαιωμένες κρατήσεις.",
        cta: "Μπείτε στον κατάλογο επαγγελματιών",
        partner: "Συστήστε το Kalesma στα ζευγάρια σας και κερδίστε 20% από κάθε πακέτο που αγοράζουν.",
        partnerCta: "Πρόγραμμα συνεργατών",
      },
    },
    features: {
      title: "Όλα όσα χρειάζονται οι καλεσμένοι σας, σε ένα link",
      subtitle: "Φτιαγμένο για γάμους στην Ελλάδα με καλεσμένους που ταξιδεύουν από το εξωτερικό.",
      items: {
        savedate: { t: "Save the Date", d: "Ενημερώστε νωρίς τους καλεσμένους για την ημερομηνία, με ένα link." },
        languages: { t: "Πολύγλωσσα προσκλητήρια", d: "Το προσκλητήριό σας στα ελληνικά, αγγλικά ή ιταλικά — ο καθένας το διαβάζει στη γλώσσα του." },
        rsvp: { t: "RSVP με διατροφικές ανάγκες & συνοδούς", d: "Οι καλεσμένοι απαντούν online και οι απαντήσεις μπαίνουν αυτόματα στη λίστα σας." },
        travel: { t: "Ταξίδι & χάρτες", d: "Χάρτες τελετής και δεξίωσης, μαζί με πληροφορίες ταξιδιού και διαμονής." },
        seating: { t: "Οπτικό πλάνο τραπεζιών", d: "Στήστε τα τραπέζια και βάλτε τους καλεσμένους στη θέση τους με λίγα αγγίγματα." },
        photos: { t: "Άλμπουμ φωτογραφιών με QR", d: "Οι καλεσμένοι σκανάρουν ένα QR και ανεβάζουν φωτογραφίες τη βραδιά του γάμου." },
        vendors: { t: "Κατάλογος επαγγελματιών γάμου στην Ελλάδα", d: "Χώροι, φωτογράφοι, μουσική, catering και πολλά ακόμη σε όλη την Ελλάδα." },
      },
    },
    vendorsTitle: "Επαγγελματίες γάμου στην Ελλάδα, εγκεκριμένοι από την ομάδα μας",
    pricingTitle: "Εφάπαξ τιμή ανά εκδήλωση. Χωρίς συνδρομή.",
  },
  it: {
    about: {
      eyebrow: "Chi c'è dietro Kalesma",
      title: "Ciao, sono Angeliki.",
      text: "Ho creato Kalesma a casa mia a Patrasso perché le coppie smettano di rincorrere risposte e foglietti. Quando hai bisogno di aiuto parli con me — al telefono o su WhatsApp, non con un robot.",
      link: "Leggi la mia storia",
      whatsapp: "Scrivimi su WhatsApp",
      imageAlt: "Angeliki, fondatrice di Kalesma",
    },
    hero: {
      title: "Organizza l'intero matrimonio in un unico posto.",
      subtitle: "Dagli inviti digitali e dall'RSVP automatico alla disposizione dei tavoli e ai professionisti del matrimonio — tutto in un unico link.",
      bullets: [
        "Invito e RSVP: ospiti, risposte ed esigenze alimentari in automatico.",
        "Organizzazione del ricevimento: disposizione dei tavoli e codice QR per raccogliere le foto.",
        "Professionisti con prezzi chiari: location, fotografi, catering e musica con una stima chiara dei costi.",
      ],
      primary: "Create il vostro invito gratis",
      secondary: "Guarda una demo dal vivo",
      trust: "Gratis fino a 40 ospiti · Nessuna carta di credito · Garanzia di rimborso di 14 giorni sui piani a pagamento",
      imageAlt: "Elegante tavolo di un ricevimento di matrimonio in Grecia",
    },
    split: {
      label: "Per chi è Kalesma",
      couples: {
        title: "Per le coppie",
        lead: "Create il vostro invito gratis e gestite tutti gli ospiti in un unico posto.",
        points: ["Inviti multilingue (EN / EL / IT)", "RSVP online", "Lista ospiti", "Tableau dei tavoli", "Info di viaggio e mappe"],
        cta: "Create il vostro invito gratis",
      },
      pros: {
        title: "Per i professionisti del matrimonio",
        lead: "Inserimento base gratuito, con abbonamento PRO facoltativo. Commissione del 5% solo sulle prenotazioni confermate.",
        cta: "Entra nell'elenco dei professionisti",
        partner: "Consigliate Kalesma alle vostre coppie e guadagnate il 20% su ogni pacchetto che acquistano.",
        partnerCta: "Programma partner",
      },
    },
    features: {
      title: "Tutto ciò che serve ai vostri ospiti, in un solo link",
      subtitle: "Pensato per i matrimoni in Grecia con ospiti che arrivano dall'estero.",
      items: {
        savedate: { t: "Save the Date", d: "Avvisate presto gli ospiti della data, con un solo link." },
        languages: { t: "Inviti multilingue", d: "Il vostro invito in italiano, inglese o greco — ognuno lo legge nella sua lingua." },
        rsvp: { t: "RSVP con esigenze alimentari e accompagnatori", d: "Gli ospiti rispondono online e le risposte arrivano da sole nella vostra lista." },
        travel: { t: "Viaggio e mappe", d: "Mappe di cerimonia e ricevimento, con informazioni su viaggio e alloggio." },
        seating: { t: "Tableau visivo dei tavoli", d: "Disponete i tavoli e sistemate gli ospiti in pochi tocchi." },
        photos: { t: "Album foto con QR", d: "Gli ospiti scansionano un QR e caricano le loro foto durante la serata." },
        vendors: { t: "Elenco di professionisti in Grecia", d: "Location, fotografi, musica, catering e altro in tutta la Grecia." },
      },
    },
    vendorsTitle: "Professionisti del matrimonio in Grecia, approvati dal nostro team",
    pricingTitle: "Prezzo unico per evento. Nessun abbonamento.",
  },
};
