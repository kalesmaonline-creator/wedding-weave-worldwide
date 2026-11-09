import venue from '@/assets/vendor-venue.jpg';
import flowers from '@/assets/vendor-flowers.jpg';
import catering from '@/assets/vendor-catering.jpg';
import music from '@/assets/vendor-music.jpg';
import beauty from '@/assets/vendor-beauty.jpg';
import hotel from '@/assets/vendor-hotel.jpg';
import hero from '@/assets/hero.jpg';
import stationery from '@/assets/vendor-stationery.jpg';
import bridal from '@/assets/vendor-bridal.jpg';
import rings from '@/assets/vendor-rings.jpg';
import yacht from '@/assets/vendor-yacht-skiathos.jpg';
import boatParty from '@/assets/vendor-boat-party-skiathos.jpg';
import type { Lang } from '@/lib/i18n';

export const directoryCopy = {
  el: {
    all: 'Όλες', browse: 'Δείτε τον κατάλογο', sample: 'Δείγμα επαγγελματία', rating: 'Ενδεικτική βαθμολογία', gallery: 'Gallery', request: 'Αίτημα Προσφοράς / Κράτηση',
    commission: 'Για κάθε επιβεβαιωμένη κράτηση μέσω της πλατφόρμας, εφαρμόζεται προμήθεια υπηρεσίας 5%.',
    sampleNote: 'Τα προφίλ, οι βαθμολογίες και οι εικόνες είναι ενδεικτικά δείγματα, όχι πραγματικές καταχωρίσεις ή αξιολογήσεις.',
    empty: 'Δεν υπάρχουν ακόμη δείγματα σε αυτή την κατηγορία.', close: 'Κλείσιμο', previous: 'Προηγούμενη εικόνα', next: 'Επόμενη εικόνα',
    verified: 'Επαληθευμένος επαγγελματίας', from: 'από', realNote: 'Πραγματική καταχώριση που διαχειρίζεται ο επαγγελματίας στο portal του Kalesma.', packagesTitle: 'Πακέτα', portfolio: 'Χαρτοφυλάκιο', realName: 'Νέος επαγγελματίας',
    date: 'Ημερομηνία εκδήλωσης', message: 'Περιγράψτε τι χρειάζεστε', quote: 'Προσφορά', booking: 'Κράτηση', send: 'Προεπισκόπηση αιτήματος',
    preview: 'Προεπισκόπηση αιτήματος — δεν έχει αποσταλεί και δεν αποτελεί κράτηση.', demoForm: 'Το αίτημα πηγαίνει στην ομάδα Kalesma, που το προωθεί στον επαγγελματία. Το προφίλ είναι ενδεικτικό δείγμα.', edit: 'Επεξεργασία',
    accept: 'Έλαβα γνώση του όρου προμήθειας 5% για επιβεβαιωμένες κρατήσεις.',
  },
  en: {
    all: 'All', browse: 'Browse the directory', sample: 'Sample professional', rating: 'Illustrative rating', gallery: 'Gallery', request: 'Request a Quote / Booking',
    commission: 'For every confirmed booking through the platform, a 5% service commission applies.',
    sampleNote: 'Profiles, ratings and images are illustrative samples, not real listings or reviews.',
    empty: 'No sample professionals in this category yet.', close: 'Close', previous: 'Previous image', next: 'Next image',
    verified: 'Verified professional', from: 'from', realNote: 'A real listing managed by the professional in their Kalesma portal.', packagesTitle: 'Packages', portfolio: 'Portfolio', realName: 'New professional',
    date: 'Event date', message: 'Tell us what you need', quote: 'Quote', booking: 'Booking', send: 'Preview request',
    preview: 'Request preview — it has not been sent and is not a booking.', demoForm: 'Your request goes to the Kalesma team, who forward it to the professional. This profile is an illustrative sample.', edit: 'Edit',
    accept: 'I acknowledge the 5% commission term for confirmed bookings.',
  },
  it: {
    all: 'Tutti', browse: "Esplora l'elenco", sample: 'Professionista di esempio', rating: 'Valutazione indicativa', gallery: 'Galleria', request: 'Richiedi Preventivo / Prenotazione',
    commission: 'Per ogni prenotazione confermata tramite la piattaforma si applica una commissione di servizio del 5%.',
    sampleNote: 'Profili, valutazioni e immagini sono esempi illustrativi, non inserzioni o recensioni reali.',
    empty: 'Non ci sono ancora esempi in questa categoria.', close: 'Chiudi', previous: 'Immagine precedente', next: 'Immagine successiva',
    verified: 'Professionista verificato', from: 'da', realNote: "Inserzione reale gestita dal professionista nel portale Kalesma.", packagesTitle: 'Pacchetti', portfolio: 'Portfolio', realName: 'Nuovo professionista',
    date: "Data dell'evento", message: 'Descrivi cosa ti serve', quote: 'Preventivo', booking: 'Prenotazione', send: 'Anteprima richiesta',
    preview: 'Anteprima della richiesta — non è stata inviata e non è una prenotazione.', demoForm: 'La richiesta arriva al team Kalesma, che la inoltra al professionista. Questo profilo è un esempio illustrativo.', edit: 'Modifica',
    accept: 'Prendo atto della commissione del 5% sulle prenotazioni confermate.',
  },
} satisfies Record<Lang, Record<string, string>>;

export type CatalogVendor = {
  id: string; name: string; categories: number[]; rating: string; images: string[];
  location: Record<Lang, string>; description: Record<Lang, string>;
  /** Real partner listed by the Kalesma team before the partner has an account; requests still go through Kalesma. */
  partner?: boolean; social?: string; website?: string;
};

export const sampleVendors: CatalogVendor[] = [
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
  { id: 'glow', name: 'Glow Bridal Beauty', categories: [6], rating: '4.9', images: [beauty, flowers],
    location: { el: 'Μαρούσι, Αττική', en: 'Marousi, Attica', it: 'Marousi, Attica' },
    description: { el: 'Ομάδα hair stylist, makeup artist και nail artist για νύφη, μητέρες και κουμπάρες. Πρόβα πριν τον γάμο, προετοιμασία στον χώρο σας και προϊόντα μακράς διάρκειας για φωτογραφίες και χορό.', en: 'A hair stylist, makeup artist and nail artist team for the bride, mothers and bridesmaids. Pre-wedding trial, on-location preparation and long-wear products for photos and dancing.', it: 'Un team di hair stylist, make-up artist e nail artist per sposa, mamme e damigelle. Prova prima delle nozze, preparazione a domicilio e prodotti a lunga tenuta per foto e balli.' } },
  { id: 'zacharis', name: 'Zachari Sweet Atelier', categories: [7], rating: '4.8', images: [catering, venue],
    location: { el: 'Κηφισιά, Αττική', en: 'Kifisia, Attica', it: 'Kifisia, Attica' },
    description: { el: 'Γαμήλιες τούρτες, candy bar και dessert stations. Tasting box γεύσεων στο σπίτι, επιλογές vegan και χωρίς γλουτένη, καθώς και καροτσάκι παγωτού για το πάρτι.', en: 'Wedding cakes, candy bars and dessert stations. At-home tasting box, vegan and gluten-free options and an ice-cream cart for the party.', it: 'Torte nuziali, candy bar e angoli dolci. Tasting box a domicilio, opzioni vegane e senza glutine e un carretto dei gelati per la festa.' } },
  { id: 'koufeto', name: 'Koufeto Favors Studio', categories: [8], rating: '4.7', images: [flowers, hero],
    location: { el: 'Πειραιάς, Αττική', en: 'Piraeus, Attica', it: 'Pireo, Attica' },
    description: { el: 'Χειροποίητες μπομπονιέρες γάμου και βάπτισης, premium κουφέτα και welcome bags για destination weddings με τοπικά προϊόντα. Δείγμα πριν την παραγγελία.', en: 'Handmade wedding and christening favors, premium sugared almonds and destination welcome bags with local products. Samples before ordering.', it: 'Bomboniere artigianali per matrimoni e battesimi, confetti premium e welcome bag per destination wedding con prodotti locali. Campione prima dell’ordine.' } },
  { id: 'thalassa', name: 'Thalassa Boutique Hotel', categories: [9], rating: '4.9', images: [hotel, venue],
    location: { el: 'Σαντορίνη, Κυκλάδες', en: 'Santorini, Cyclades', it: 'Santorini, Cicladi' },
    description: { el: 'Boutique ξενοδοχείο με θέα στο Αιγαίο για destination γάμους και φιλοξενία καλεσμένων. Ομαδικές κρατήσεις δωματίων με ειδική τιμή, welcome dinner στην βεράντα και συντονισμός μετακινήσεων από το αεροδρόμιο.', en: 'A boutique hotel overlooking the Aegean for destination weddings and guest stays. Group room rates, a welcome dinner on the terrace and airport transfer coordination.', it: 'Boutique hotel con vista sull’Egeo per destination wedding e soggiorni degli ospiti. Tariffe di gruppo, cena di benvenuto in terrazza e coordinamento dei transfer dall’aeroporto.' } },
  { id: 'attica-suites', name: 'Attica Grand Suites', categories: [9], rating: '4.6', images: [venue, hotel],
    location: { el: 'Αθήνα, Κέντρο', en: 'Athens, City Centre', it: 'Atene, Centro' },
    description: { el: 'Ξενοδοχείο στο κέντρο της Αθήνας με σουίτες για τη νύφη και οικογενειακά δωμάτια για τους καλεσμένους. Εκπτωτικός κωδικός για κρατήσεις γάμου, πρωινό μετά τη δεξίωση και late check-out.', en: 'A central Athens hotel with bridal suites and family rooms for guests. Wedding discount code, post-reception brunch and late check-out.', it: 'Hotel nel centro di Atene con suite per la sposa e camere familiari per gli ospiti. Codice sconto matrimonio, brunch post-ricevimento e late check-out.' } },
  { id: 'charti', name: 'Charti Letterpress Studio', categories: [10], rating: '4.9', images: [stationery, flowers],
    location: { el: 'Θεσσαλονίκη', en: 'Thessaloniki', it: 'Salonicco' },
    description: { el: 'Τυπογραφείο και σχεδιαστές προσκλητηρίων γάμου και βάπτισης: βαμβακερό χαρτί, χρυσοτυπία, letterpress, βουλοκέρι και φάκελοι. Εκτυπώνουμε και το προσκλητήριο που φτιάξατε στο Kalesma, μαζί με κάρτες τραπεζιών, place cards και μενού στο ίδιο design.', en: 'Wedding and christening stationery designers and printers: cotton paper, gold foil, letterpress, wax seals and envelopes. We also print the invitation you designed on Kalesma, plus matching table cards, place cards and menus.', it: 'Designer e tipografia di partecipazioni per matrimoni e battesimi: carta di cotone, lamina oro, letterpress, ceralacca e buste. Stampiamo anche l’invito creato su Kalesma, con segnatavoli, segnaposto e menu coordinati.' } },
  { id: 'lefko', name: 'Lefko Bridal Atelier', categories: [11], rating: '4.8', images: [bridal, hero],
    location: { el: 'Αθήνα, Κολωνάκι', en: 'Athens, Kolonaki', it: 'Atene, Kolonaki' },
    description: { el: 'Οίκος νυφικών και γαμπριάτικων κοστουμιών: συλλογές σχεδιαστών, νυφικά κατά παραγγελία, μεταποιήσεις και πρόβες με ραντεβού. Κοστούμια για γαμπρό, κουμπάρους και παράνυμφους.', en: 'Bridal gowns and groom suits: designer collections, made-to-measure dresses, alterations and fittings by appointment. Suits for the groom, best men and groomsmen.', it: 'Abiti da sposa e completi da sposo: collezioni firmate, abiti su misura, modifiche e prove su appuntamento. Completi per sposo, testimoni e amici dello sposo.' } },
  { id: 'chrysos', name: 'Chrysos Jewelry Workshop', categories: [12], rating: '4.9', images: [rings, flowers],
    location: { el: 'Πάτρα', en: 'Patras', it: 'Patrasso' },
    description: { el: 'Εργαστήριο κοσμημάτων για βέρες και μονόπετρα: χρυσός 14Κ/18Κ, λευκόχρυσος, χάραξη ονομάτων και ημερομηνίας, μεγέθυνση δωρεάν. Δοκιμή στο εργαστήριο κατόπιν ραντεβού.', en: 'A jewelry workshop for wedding bands and engagement rings: 14K/18K gold, white gold, name and date engraving and free resizing. Try-ons in the workshop by appointment.', it: 'Laboratorio orafo per fedi e anelli di fidanzamento: oro 14K/18K, oro bianco, incisione di nomi e data e ridimensionamento gratuito. Prove in laboratorio su appuntamento.' } },
  { id: 'photo-booth', name: 'Flash Photo Booth', categories: [13], rating: '4.8', images: [hero, stationery],
    location: { el: 'Πάτρα, Αχαΐα', en: 'Patras, Achaia', it: 'Patrasso, Acaia' },
    description: { el: 'Photo booth για γάμους και εκδηλώσεις, με προσωποποιημένα πλαίσια φωτογραφιών, αξεσουάρ και ψηφιακά αναμνηστικά για τους καλεσμένους. Συνεννόηση για χώρο εγκατάστασης και διάρκεια λειτουργίας.', en: 'Wedding and event photo booths with personalized photo frames, props and digital keepsakes for guests. Installation space and operating hours are arranged ahead of the celebration.', it: 'Photo booth per matrimoni ed eventi con cornici personalizzate, accessori e ricordi digitali per gli ospiti. Spazio di installazione e durata del servizio concordati prima della festa.' } },
  { id: 'wedding-planner', name: 'Harmonia Wedding Planning', categories: [14], rating: '4.8', images: [venue, flowers],
    location: { el: 'Αθήνα, Αττική', en: 'Athens, Attica', it: 'Atene, Attica' },
    description: { el: 'Οργάνωση γάμου από την επιλογή χώρου και συνεργατών έως το πρόγραμμα της ημέρας. Υποστήριξη προϋπολογισμού, συντονισμός προμηθευτών και σχεδιασμός λεπτομερειών με βάση τις επιθυμίες του ζευγαριού.', en: 'Wedding planning from venue and supplier selection to the day-of schedule. Budget support, supplier coordination and thoughtful details tailored to the couple’s wishes.', it: 'Organizzazione del matrimonio dalla scelta della location e dei fornitori al programma della giornata. Supporto al budget, coordinamento e dettagli progettati secondo i desideri degli sposi.' } },
  { id: 'mobile-bar', name: 'Cheers Mobile Bar', categories: [15], rating: '4.8', images: [catering, venue],
    location: { el: 'Πάτρα, Αχαΐα', en: 'Patras, Achaia', it: 'Patrasso, Acaia' },
    description: { el: 'Κινητό cocktail bar για γαμήλια πάρτι με εξατομικευμένο μενού ποτών, welcome drinks και επιλογές χωρίς αλκοόλ. Bartenders, εξοπλισμός και προσαρμογή του bar στον χώρο της δεξίωσης.', en: 'A mobile cocktail bar for wedding parties with bespoke drinks menus, welcome drinks and alcohol-free options. Bartenders and equipment tailored to the reception venue.', it: 'Cocktail bar mobile per feste di matrimonio con menu personalizzati, drink di benvenuto e opzioni analcoliche. Bartender e attrezzature adattati allo spazio del ricevimento.' } },
  { id: 'wedding-transport', name: 'Elegant Wedding Transfers', categories: [16], rating: '4.8', images: [hotel, venue],
    location: { el: 'Αθήνα, Αττική', en: 'Athens, Attica', it: 'Atene, Attica' },
    description: { el: 'Μεταφορές ζευγαριού και καλεσμένων για τελετή και δεξίωση. Επιλογές αυτοκινήτου γάμου και ομαδικών μετακινήσεων, συντονισμός διαδρομών και ωραρίων κατόπιν συνεννόησης.', en: 'Transport for the couple and guests between ceremony and reception. Wedding car options and group transfers, with routes and departure times coordinated in advance.', it: 'Trasporti per sposi e ospiti tra cerimonia e ricevimento. Auto da matrimonio e trasferimenti di gruppo con percorsi e orari di partenza coordinati in anticipo.' } },
  { id: 'live-music', name: 'Melodia Live Band', categories: [17], rating: '4.8', images: [music, venue],
    location: { el: 'Θεσσαλονίκη', en: 'Thessaloniki', it: 'Salonicco' },
    description: { el: 'Ζωντανή μουσική με μπάντα ή σαξόφωνο για την τελετή, την υποδοχή και το πάρτι. Επιλογή ρεπερτορίου μαζί με το ζευγάρι, ηχητικός εξοπλισμός και συνεννόηση με τον χώρο και τον DJ.', en: 'Live bands or saxophone for the ceremony, welcome drinks and party. Repertoire chosen with the couple, sound equipment and coordination with the venue and DJ.', it: 'Band dal vivo o sassofono per cerimonia, accoglienza e festa. Repertorio scelto con gli sposi, attrezzatura audio e coordinamento con la location e il DJ.' } },
  { id: 'fireworks', name: 'Spark Wedding Effects', categories: [18], rating: '4.8', images: [music, hero],
    location: { el: 'Πάτρα, Αχαΐα', en: 'Patras, Achaia', it: 'Patrasso, Acaia' },
    description: { el: 'Πυροτεχνήματα και ειδικά εφέ για την είσοδο ή τον πρώτο χορό, ανάλογα με τις δυνατότητες του χώρου. Προηγείται έλεγχος ασφάλειας, αδειών και περιορισμών με τους υπεύθυνους της εκδήλωσης.', en: 'Fireworks and special effects for the entrance or first dance, subject to venue suitability. Safety, permits and restrictions are reviewed with the event organizers beforehand.', it: 'Fuochi d’artificio ed effetti speciali per l’ingresso o il primo ballo, secondo le possibilità della location. Sicurezza, permessi e limitazioni verificati prima con gli organizzatori.' } },
  { id: 'prive-trips-skiathos', name: 'Prive Trips Skiathos', categories: [16], rating: '5.0', images: [yacht, boatParty], partner: true,
    social: 'https://www.instagram.com/prive_trips_skiathos', website: 'https://youtube.com/@priveskiathos',
    location: { el: 'Σκιάθος, Σποράδες', en: 'Skiathos, Sporades', it: 'Skiathos, Sporadi' },
    description: { el: 'Ιδιωτικές θαλάσσιες μεταφορές και κρουαζιέρες στη Σκιάθο για γάμους και εκδηλώσεις: μεταφορά νεονύμφων και καλεσμένων με σκάφος, κρουαζιέρα ηλιοβασιλέματος για φωτογράφιση, bachelor / bachelorette εν πλω και εκδρομές στις παραλίες του νησιού. Εμπειρία σε συνεργασίες με wedding planners.', en: 'Private boat transfers and cruises in Skiathos for weddings and events: couple and guest transfers by boat, sunset photo-shoot cruises, bachelor / bachelorette parties on board and trips to the island’s beaches. Experienced in working with wedding planners.', it: 'Trasferimenti e crociere private in barca a Skiathos per matrimoni ed eventi: trasferimento di sposi e ospiti, crociere al tramonto per servizi fotografici, addii al celibato / nubilato a bordo e gite alle spiagge dell’isola. Esperienza con wedding planner.' } },

];
export type SampleVendor = CatalogVendor;