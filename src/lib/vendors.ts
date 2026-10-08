import venue from '@/assets/vendor-venue.jpg';
import flowers from '@/assets/vendor-flowers.jpg';
import catering from '@/assets/vendor-catering.jpg';
import music from '@/assets/vendor-music.jpg';
import hero from '@/assets/hero.jpg';
import type { Lang } from '@/lib/i18n';

export const directoryCopy = {
  el: {
    all: 'Όλες', browse: 'Δείτε τον κατάλογο', sample: 'Δείγμα επαγγελματία', rating: 'Ενδεικτική βαθμολογία', gallery: 'Gallery', request: 'Αίτημα Προσφοράς / Κράτηση',
    commission: 'Για κάθε επιβεβαιωμένη κράτηση μέσω της πλατφόρμας, εφαρμόζεται προμήθεια υπηρεσίας 5%.',
    sampleNote: 'Τα προφίλ, οι βαθμολογίες και οι εικόνες είναι ενδεικτικά δείγματα, όχι πραγματικές καταχωρίσεις ή αξιολογήσεις.',
    empty: 'Δεν υπάρχουν ακόμη δείγματα σε αυτή την κατηγορία.', close: 'Κλείσιμο', previous: 'Προηγούμενη εικόνα', next: 'Επόμενη εικόνα',
    date: 'Ημερομηνία εκδήλωσης', message: 'Περιγράψτε τι χρειάζεστε', quote: 'Προσφορά', booking: 'Κράτηση', send: 'Προεπισκόπηση αιτήματος',
    preview: 'Προεπισκόπηση αιτήματος — δεν έχει αποσταλεί και δεν αποτελεί κράτηση.', demoForm: 'Δοκιμαστικό αίτημα για ενδεικτικό προφίλ. Δεν αποστέλλεται σε επαγγελματία.', edit: 'Επεξεργασία',
    accept: 'Έλαβα γνώση του όρου προμήθειας 5% για επιβεβαιωμένες κρατήσεις.',
  },
  en: {
    all: 'All', browse: 'Browse the directory', sample: 'Sample professional', rating: 'Illustrative rating', gallery: 'Gallery', request: 'Request a Quote / Booking',
    commission: 'For every confirmed booking through the platform, a 5% service commission applies.',
    sampleNote: 'Profiles, ratings and images are illustrative samples, not real listings or reviews.',
    empty: 'No sample professionals in this category yet.', close: 'Close', previous: 'Previous image', next: 'Next image',
    date: 'Event date', message: 'Tell us what you need', quote: 'Quote', booking: 'Booking', send: 'Preview request',
    preview: 'Request preview — it has not been sent and is not a booking.', demoForm: 'Sample request for an illustrative profile. It will not be sent to a professional.', edit: 'Edit',
    accept: 'I acknowledge the 5% commission term for confirmed bookings.',
  },
  it: {
    all: 'Tutti', browse: "Esplora l'elenco", sample: 'Professionista di esempio', rating: 'Valutazione indicativa', gallery: 'Galleria', request: 'Richiedi Preventivo / Prenotazione',
    commission: 'Per ogni prenotazione confermata tramite la piattaforma si applica una commissione di servizio del 5%.',
    sampleNote: 'Profili, valutazioni e immagini sono esempi illustrativi, non inserzioni o recensioni reali.',
    empty: 'Non ci sono ancora esempi in questa categoria.', close: 'Chiudi', previous: 'Immagine precedente', next: 'Immagine successiva',
    date: "Data dell'evento", message: 'Descrivi cosa ti serve', quote: 'Preventivo', booking: 'Prenotazione', send: 'Anteprima richiesta',
    preview: 'Anteprima della richiesta — non è stata inviata e non è una prenotazione.', demoForm: 'Richiesta dimostrativa per un profilo di esempio. Non viene inviata a un professionista.', edit: 'Modifica',
    accept: 'Prendo atto della commissione del 5% sulle prenotazioni confermate.',
  },
} satisfies Record<Lang, Record<string, string>>;

export const sampleVendors = [
  { id: 'lumina', name: 'Lumina Photography', categories: [0], rating: '4.9', images: [hero, venue, flowers],
    location: { el: 'Αθήνα, Αττική', en: 'Athens, Attica', it: 'Atene, Attica' },
    description: { el: 'Φωτογραφική και κινηματογραφική κάλυψη γάμου με φυσικό φως και αυθόρμητες στιγμές. Προσωπική συνάντηση με το ζευγάρι, κάλυψη προετοιμασίας, μυστηρίου και δεξίωσης, ψηφιακό άλμπουμ και προαιρετική φωτογράφιση επόμενης ημέρας.', en: 'Wedding photography and films with natural light and candid moments. Includes a personal consultation, preparation, ceremony and reception coverage, a digital album and optional next-day portraits.', it: 'Fotografia e film di matrimonio con luce naturale e momenti spontanei. Incontro con gli sposi, copertura dei preparativi, della cerimonia e del ricevimento, album digitale e ritratti facoltativi il giorno successivo.' } },
  { id: 'sound', name: 'Sound & Lights Event', categories: [1], rating: '4.8', images: [music, venue],
    location: { el: 'Γλυφάδα, Αττική', en: 'Glyfada, Attica', it: 'Glyfada, Attica' },
    description: { el: 'DJ, επαγγελματικός ήχος και φωτισμός για γαμήλιες δεξιώσεις. Δημιουργία εξατομικευμένης playlist, μουσική για την είσοδο και τον πρώτο χορό, μικρόφωνα για ομιλίες και τεχνική υποστήριξη σε όλη τη βραδιά.', en: 'Wedding DJs, professional sound and lighting. Personalized playlists, entrance and first-dance music, speech microphones and technical support throughout the evening.', it: 'DJ per matrimoni, audio e illuminazione professionali. Playlist personalizzate, musica per ingresso e primo ballo, microfoni per i discorsi e assistenza tecnica per tutta la serata.' } },
  { id: 'theros', name: 'Ktima Theros', categories: [2], rating: '4.9', images: [venue, hero],
    location: { el: 'Κορωπί, Αττική', en: 'Koropi, Attica', it: 'Koropi, Attica' },
    description: { el: 'Κτήμα μέσα στο πράσινο για γάμους με υπαίθρια δεξίωση. Ευέλικτη διάταξη τραπεζιών, χώρος υποδοχής, πίστα χορού και συντονισμός της ημέρας με τους συνεργάτες του ζευγαριού. Επίσκεψη στον χώρο κατόπιν συνεννόησης.', en: 'A green estate for open-air wedding receptions. Flexible table layouts, a welcome area, dance floor and day-of coordination with your chosen suppliers. Visits by arrangement.', it: 'Tenuta immersa nel verde per ricevimenti all’aperto. Disposizione flessibile dei tavoli, area di accoglienza, pista da ballo e coordinamento della giornata con i fornitori degli sposi. Visite su appuntamento.' } },
  { id: 'elia', name: 'Elia Wedding Catering', categories: [3], rating: '4.7', images: [catering, venue],
    location: { el: 'Παιανία, Αττική', en: 'Paiania, Attica', it: 'Paiania, Attica' },
    description: { el: 'Μεσογειακές γεύσεις με εποχικά υλικά για buffet ή σερβιριστό μενού. Προτάσεις welcome drinks και γλυκών, επιλογές για ειδικές διατροφικές ανάγκες και οργανωμένη ομάδα εξυπηρέτησης. Γευστική δοκιμή μενού κατόπιν ραντεβού.', en: 'Seasonal Mediterranean menus for buffets or seated dinners. Welcome drinks, desserts, dietary options and a coordinated service team. Menu tastings by appointment.', it: 'Menu mediterranei stagionali per buffet o cene servite. Drink di benvenuto, dolci, opzioni per esigenze alimentari e un team di servizio coordinato. Degustazioni su appuntamento.' } },
  { id: 'anthos', name: 'Anthos Floral & Decor', categories: [4, 5], rating: '4.8', images: [flowers, venue],
    location: { el: 'Χαλάνδρι, Αττική', en: 'Chalandri, Attica', it: 'Chalandri, Attica' },
    description: { el: 'Ανθοστολισμός και διακόσμηση με ενιαία αισθητική για μυστήριο και δεξίωση. Νυφική ανθοδέσμη, αψίδες, συνθέσεις τραπεζιών και προσαρμοσμένες διακοσμητικές λεπτομέρειες. Σχεδιασμός χρωματικής παλέτας και επιτόπια τοποθέτηση.', en: 'Coordinated floral styling and decor for ceremony and reception. Bridal bouquets, arches, table arrangements and bespoke decorative details, with palette planning and on-site installation.', it: 'Fiori e decorazioni coordinati per cerimonia e ricevimento. Bouquet da sposa, archi, composizioni da tavola e dettagli personalizzati, con progettazione della palette e allestimento sul posto.' } },
];
export type SampleVendor = (typeof sampleVendors)[number];