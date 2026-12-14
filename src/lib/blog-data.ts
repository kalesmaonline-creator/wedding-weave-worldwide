// Browser-safe blog content shared by /blog, /blog/$slug and the sitemap.
import type { Lang } from "@/lib/i18n";
import { VENDOR_BLOG_FEATURE } from "./vendor-blog-feature";

type L = Record<Lang, string>;
export type BlogSection = { h: L; p: L[]; link?: string; pageLink?: "/printables" };
export type BlogPost = { slug: string; date: string; minutes: number; title: L; desc: L; tag: L; sections: BlogSection[]; directoryFeature?: boolean };

export const BLOG_LABEL: L = { el: "Blog", en: "Blog", it: "Blog" };

export const BLOG_PAGE = {
  metaTitle: "Blog γάμου & οδηγοί οργάνωσης — Kalesma",
  metaDesc: "Πρακτικοί οδηγοί για ψηφιακά προσκλητήρια, RSVP και πλάνο τραπεζιών. Συμβουλές οργάνωσης γάμου στα ελληνικά, αγγλικά και ιταλικά.",
  eyebrow: { el: "Οδηγοί & συμβουλές", en: "Guides & tips", it: "Guide e consigli" } as L,
  title: { el: "Το Blog του Kalesma", en: "The Kalesma Blog", it: "Il Blog di Kalesma" } as L,
  subtitle: {
    el: "Πρακτικοί οδηγοί για να οργανώσετε τον γάμο σας πιο εύκολα.",
    en: "Practical guides to make planning your wedding easier.",
    it: "Guide pratiche per organizzare il vostro matrimonio più facilmente.",
  } as L,
  read: { el: "Διαβάστε", en: "Read", it: "Leggi" } as L,
  minRead: { el: "λεπτά ανάγνωσης", en: "min read", it: "min di lettura" } as L,
  back: { el: "← Όλα τα άρθρα", en: "← All articles", it: "← Tutti gli articoli" } as L,
  ctaTitle: {
    el: "Έτοιμο το προσκλητήριό σας σε 10 λεπτά",
    en: "Your invitation ready in 10 minutes",
    it: "La vostra partecipazione pronta in 10 minuti",
  } as L,
  ctaText: {
    el: "Δημιουργήστε δωρεάν λογαριασμό στο Kalesma και δοκιμάστε προσκλητήριο, RSVP και πλάνο τραπεζιών.",
    en: "Create a free Kalesma account and try the invitation, RSVP and seating tools.",
    it: "Create un account Kalesma gratuito e provate partecipazione, RSVP e disposizione dei tavoli.",
  } as L,
  ctaBtn: { el: "Ξεκινήστε δωρεάν", en: "Start for free", it: "Inizia gratis" } as L,
  readMore: { el: "Διαβάστε αναλυτικά →", en: "Read the full guide →", it: "Leggi la guida completa →" } as L,
  notFound: { el: "Το άρθρο δεν βρέθηκε.", en: "Article not found.", it: "Articolo non trovato." } as L,
};

export const BLOG_POSTS: BlogPost[] = [
  VENDOR_BLOG_FEATURE,
  {
    slug: "greece-wedding-printables",
    date: "2026-12-14",
    minutes: 3,
    tag: { el: "Εκτυπώσιμα", en: "Printables", it: "Stampabili" },
    title: {
      el: "Οργανώνετε γάμο στην Ελλάδα; Δύο εκτυπώσιμα για να μείνετε οργανωμένοι",
      en: "Planning a Wedding in Greece? Two Printables to Keep You Organised",
      it: "Organizzate un matrimonio in Grecia? Due stampabili per restare organizzati",
    },
    desc: {
      el: "Όταν οργανώνετε από το εξωτερικό, συντονίζετε επαγγελματίες, έγγραφα και καλεσμένους σε άλλη χώρα. Αυτά τα δύο εκτυπώσιμα τα κρατούν όλα σε ένα σημείο.",
      en: "Planning from abroad means juggling vendors, paperwork and guests in another country. These two printables keep it all in one place.",
      it: "Organizzare dall'estero significa gestire fornitori, documenti e ospiti in un altro Paese. Questi due stampabili tengono tutto in un unico posto.",
    },
    sections: [
      {
        h: { el: "Destination Wedding Planner – 7€", en: "Destination Wedding Planner – €7", it: "Destination Wedding Planner – 7€" },
        p: [{
          el: "Παρακολούθηση προϋπολογισμού, λίστες ελέγχου ανά μήνα, αρχείο εγγράφων, σύγκριση επαγγελματιών, ταξίδια καλεσμένων και πλάνο τραπεζιών.",
          en: "Budget trackers, month-by-month checklists, a paperwork log, vendor comparisons, guest travel and seating plans.",
          it: "Gestione del budget, checklist mese per mese, registro dei documenti, confronto tra fornitori, viaggi degli ospiti e disposizione dei tavoli.",
        }],
      },
      {
        h: { el: "Wedding Guest Book – 6€", en: "Wedding Guest Book – €6", it: "Wedding Guest Book – 6€" },
        p: [{
          el: "Σελίδες για ευχές και συμβουλές, μαζί με πλαίσια φωτογραφιών, για να σας αφήσουν οι καλεσμένοι κάτι να κρατήσετε.",
          en: "Pages for wishes and advice, plus photo frames, so your guests leave you something to keep.",
          it: "Pagine per auguri e consigli, con cornici per foto, così gli ospiti vi lasciano un ricordo da conservare.",
        }],
      },
      {
        h: { el: "Και τα δύο με 11€", en: "Get both for €11", it: "Entrambi a 11€" },
        p: [{
          el: "PDF A4, για προσωπική χρήση. Εκτυπώστε τα στο σπίτι ή σε φωτοτυπείο. Τα αρχεία είναι στα αγγλικά.",
          en: "A4 PDF, for personal use. Print at home or at a print shop.",
          it: "PDF A4, per uso personale. Stampateli a casa o in copisteria. I file sono in inglese.",
        }],
        pageLink: "/printables",
      },
      {
        h: { el: "Χρειάζεστε και ψηφιακά προσκλητήρια με RSVP;", en: "Need online invitations and RSVP too?", it: "Vi servono anche partecipazioni online e RSVP?" },
        p: [{
          el: "Δοκιμάστε το Kalesma δωρεάν για έως 20 καλεσμένους.",
          en: "Try Kalesma for free with up to 20 guests.",
          it: "Provate Kalesma gratis fino a 20 ospiti.",
        }],
      },
    ],
  },
  {
    slug: "theasis-ktima-axiou-thessaloniki",
    date: "2026-12-10",
    minutes: 4,
    tag: { el: "Αφιέρωμα", en: "Feature", it: "Speciale" },
    title: {
      el: "Αφιέρωμα: Θέασις Κτήμα Αξιού — δεξίωση στη φύση κοντά στη Θεσσαλονίκη",
      en: "Feature: Theasis Ktima Axiou — a reception in nature near Thessaloniki",
      it: "Speciale: Theasis Ktima Axiou — un ricevimento nella natura vicino a Salonicco",
    },
    desc: {
      el: "Ένα κτήμα 60 στρεμμάτων στην κοιλάδα του Αξιού, 35 χλμ. από τη Θεσσαλονίκη, για γάμους, βαπτίσεις και εκδηλώσεις έως 500 άτομα.",
      en: "A 60-stremma (about 6-hectare) estate in the Axios valley, 35 km from Thessaloniki, for weddings, christenings and events of up to 500 guests.",
      it: "Una tenuta di 60 stremmata (circa 6 ettari) nella valle dell'Axios, a 35 km da Salonicco, per matrimoni, battesimi ed eventi fino a 500 ospiti.",
    },
    sections: [
      {
        h: { el: "Ένα κτήμα μέσα στο πράσινο", en: "An estate surrounded by green", it: "Una tenuta immersa nel verde" },
        p: [{
          el: "Το Θέασις Κτήμα Αξιού βρίσκεται στο Πρόχωμα, στην καταπράσινη κοιλάδα του Αξιού, περίπου 35 χλμ. από τη Θεσσαλονίκη. Απλώνεται σε 60 στρέμματα, με ανοιχτή θέα και χώρο για υπαίθρια δεξίωση.",
          en: "Theasis Ktima Axiou is in Prochoma, in the green Axios valley, about 35 km from Thessaloniki. It spreads over 60 stremmata (about 6 hectares) with open views and room for an outdoor reception.",
          it: "Theasis Ktima Axiou si trova a Prochoma, nella verde valle dell'Axios, a circa 35 km da Salonicco. Si estende su 60 stremmata (circa 6 ettari), con vista aperta e spazio per un ricevimento all'aperto.",
        }, {
          el: "Από τον Μάιο του 2027 θα λειτουργεί εκκλησάκι μέσα στο κτήμα, ώστε το μυστήριο και η δεξίωση να γίνονται στο ίδιο σημείο.",
          en: "From May 2027 a small chapel will operate on the estate, so the ceremony and the reception can take place in the same setting.",
          it: "Da maggio 2027 sarà attiva una piccola cappella all'interno della tenuta, così cerimonia e ricevimento potranno svolgersi nello stesso luogo.",
        }],
      },
      {
        h: { el: "Για γάμους, βαπτίσεις και κάθε γιορτή", en: "For weddings, christenings and every celebration", it: "Per matrimoni, battesimi e ogni festa" },
        p: [{
          el: "Το κτήμα φιλοξενεί δεξιώσεις γάμου, βαπτίσεις, παιδικά πάρτι και εταιρικές εκδηλώσεις έως 500 ατόμων, σε εσωτερικούς και εξωτερικούς χώρους.",
          en: "The estate hosts wedding receptions, christenings, children's parties and corporate events of up to 500 guests, indoors and outdoors.",
          it: "La tenuta ospita ricevimenti di nozze, battesimi, feste per bambini ed eventi aziendali fino a 500 ospiti, in spazi interni ed esterni.",
        }],
      },
      {
        h: { el: "Φαγητό από την κουζίνα του κτήματος", en: "Food from the estate's own kitchen", it: "Cucina della tenuta" },
        p: [{
          el: "Το κτήμα έχει δική του κουζίνα και catering, οπότε χώρος και φαγητό οργανώνονται μαζί. Συζητήστε μαζί τους αν προτιμάτε μπουφέ ή σερβιριστό μενού.",
          en: "The estate has its own kitchen and catering, so venue and food are planned together. Ask them whether a buffet or a served menu suits you best.",
          it: "La tenuta ha cucina e catering propri, così location e menù si organizzano insieme. Chiedete se preferire un buffet o un menù servito.",
        }],
      },
      {
        h: { el: "Πώς να ζητήσετε προσφορά", en: "How to request a quote", it: "Come richiedere un preventivo" },
        p: [{
          el: "Βρείτε το Θέασις Κτήμα Αξιού στον κατάλογο επαγγελματιών του Kalesma (kalesma.online/vendors) και στείλτε αίτημα προσφοράς για την ημερομηνία σας. Στο Kalesma οργανώνετε μαζί προσκλητήριο, RSVP, λίστα καλεσμένων και πλάνο τραπεζιών.",
          en: "Find Theasis Ktima Axiou in the Kalesma vendor directory (kalesma.online/vendors) and send a quote request for your date. On Kalesma you also manage your invitation, RSVP, guest list and seating plan in one place.",
          it: "Trovate Theasis Ktima Axiou nell'elenco dei professionisti di Kalesma (kalesma.online/vendors) e inviate una richiesta di preventivo per la vostra data. Su Kalesma gestite anche partecipazione, RSVP, lista ospiti e tavoli in un unico posto.",
        }],
      },
    ],
  },
  {
    slug: "odigos-organosis-gamou",
    date: "2026-11-18",
    minutes: 9,
    tag: { el: "Οδηγός", en: "Guide", it: "Guida" },
    title: {
      el: "Οργάνωση γάμου βήμα-βήμα: ο πλήρης οδηγός 12 μηνών",
      en: "Wedding planning step by step: the complete 12-month guide",
      it: "Organizzare un matrimonio passo dopo passo: la guida completa di 12 mesi",
    },
    desc: {
      el: "Τι να κάνετε και πότε: χώρος, επαγγελματίες, προσκλητήρια, RSVP, δώρα και τραπέζια, σε ένα απλό χρονοδιάγραμμα 12 μηνών.",
      en: "What to do and when: venue, vendors, invitations, RSVP, gifts and seating in one simple 12-month timeline.",
      it: "Cosa fare e quando: location, fornitori, partecipazioni, RSVP, regali e tavoli in un semplice programma di 12 mesi.",
    },
    sections: [
      {
        h: { el: '12 μήνες πριν: ημερομηνία, προϋπολογισμός και χώρος', en: '12 months before: date, budget and venue', it: '12 mesi prima: data, budget e location' },
        p: [{ el: 'Ορίστε ημερομηνία και συνολικό προϋπολογισμό, φτιάξτε μια πρώτη λίστα καλεσμένων και κλείστε εκκλησία ή δημαρχείο και χώρο δεξίωσης. Οι δημοφιλείς ημερομηνίες του καλοκαιριού κλείνουν νωρίς.', en: 'Set the date and overall budget, draft a first guest list and book the church or town hall and the reception venue. Popular summer dates fill up early.', it: 'Fissate data e budget complessivo, preparate una prima lista ospiti e prenotate chiesa o municipio e location del ricevimento. Le date estive più richieste si esauriscono presto.' }],
      },
      {
        h: { el: '10–8 μήνες πριν: επαγγελματίες', en: '10–8 months before: vendors', it: '10–8 mesi prima: fornitori' },
        p: [{ el: 'Κλείστε φωτογράφο, catering, μουσική και ανθοστολισμό. Ζητήστε προσφορές από 2–3 επαγγελματίες ανά κατηγορία και συγκρίνετε τι ακριβώς περιλαμβάνει η κάθε τιμή.', en: 'Book the photographer, catering, music and florist. Ask 2–3 vendors per category for quotes and compare exactly what each price includes.', it: 'Prenotate fotografo, catering, musica e fiorista. Chiedete preventivi a 2–3 fornitori per categoria e confrontate cosa include ogni prezzo.' }],
      },
      {
        h: { el: 'Γάμος στην Ελλάδα από το εξωτερικό', en: 'Getting married in Greece from abroad', it: "Sposarsi in Grecia dall'estero" },
        p: [{ el: 'Αν ζείτε εκτός Ελλάδας, ξεκινήστε νωρίτερα τα χαρτιά και ενημερώστε τους καλεσμένους 4–6 μήνες πριν, ώστε να κλείσουν πτήσεις.', en: 'If you live outside Greece, start the paperwork earlier and tell guests 4–6 months ahead so they can book flights.', it: 'Se vivete fuori dalla Grecia, iniziate prima i documenti e avvisate gli ospiti 4–6 mesi prima per prenotare i voli.' }], link: "destination-wedding-stin-ellada",
      },
      {
        h: { el: '4–3 μήνες πριν: προσκλητήρια', en: '4–3 months before: invitations', it: '4–3 mesi prima: partecipazioni' },
        p: [{ el: 'Αποφασίστε αν θα στείλετε έντυπο ή ψηφιακό προσκλητήριο. Το ψηφιακό στέλνεται με WhatsApp ή email, αλλάζει εύκολα και μειώνει το κόστος εκτύπωσης και ταχυδρομείου.', en: 'Decide between printed and digital invitations. A digital one is sent via WhatsApp or email, is easy to update and cuts printing and postage costs.', it: 'Scegliete tra partecipazione stampata o digitale. Quella digitale si invia via WhatsApp o email, si aggiorna facilmente e riduce i costi di stampa e spedizione.' }], link: "psifiako-vs-entypo-prosklitirio",
      },
      {
        h: { el: 'Δώρο γάμου με διακριτικότητα', en: 'Wedding gifts, discreetly', it: 'Regali di nozze con discrezione' },
        p: [{ el: 'Πολλά ζευγάρια προτιμούν δώρο σε τραπεζικό λογαριασμό. Μια κομψή διατύπωση και ο αριθμός IBAN ή IRIS μόνο για όσους επιβεβαιώνουν παρουσία αποφεύγουν τις αμήχανες στιγμές.', en: 'Many couples prefer a gift to a bank account. Elegant wording and sharing the IBAN or IRIS details only with confirmed guests avoids awkward moments.', it: "Molte coppie preferiscono un regalo su conto bancario. Una formula elegante e l'IBAN o IRIS condivisi solo con chi conferma evitano imbarazzi." }], link: "doro-gamou-se-logariasmo",
      },
      {
        h: { el: '2–1 μήνες πριν: απαντήσεις καλεσμένων', en: '2–1 months before: guest replies', it: '2–1 mesi prima: risposte degli ospiti' },
        p: [{ el: 'Ορίστε προθεσμία απάντησης περίπου 4 εβδομάδες πριν και στείλτε υπενθύμιση σε όσους δεν απάντησαν. Καταγράψτε συνοδούς, παιδιά και διατροφικές ανάγκες για το catering.', en: "Set a reply deadline about 4 weeks before and remind those who haven't answered. Note plus-ones, children and dietary needs for the caterer.", it: 'Fissate una scadenza circa 4 settimane prima e ricordatela a chi non ha risposto. Annotate accompagnatori, bambini ed esigenze alimentari per il catering.' }], link: "rsvp-gamou-odigos",
      },
      {
        h: { el: '2 εβδομάδες πριν: πλάνο τραπεζιών', en: '2 weeks before: seating plan', it: '2 settimane prima: disposizione dei tavoli' },
        p: [{ el: 'Με τις τελικές απαντήσεις, χωρίστε τους καλεσμένους σε τραπέζια ανά οικογένεια και παρέα και δώστε την τελική λίστα στον χώρο και στο catering.', en: 'With final replies, group guests at tables by family and friends, then give the final list to the venue and caterer.', it: 'Con le risposte definitive, raggruppate gli ospiti per famiglia e amici e consegnate la lista finale a location e catering.' }], link: "plano-trapezion-gamou",
      },
      {
        h: { el: 'Η ημέρα του γάμου', en: 'The wedding day', it: 'Il giorno del matrimonio' },
        p: [{ el: 'Μοιραστείτε ένα απλό πρόγραμμα ωρών με τους επαγγελματίες και ορίστε ένα άτομο εμπιστοσύνης για τα απρόοπτα, ώστε εσείς να απολαύσετε τη μέρα σας.', en: 'Share a simple timeline with your vendors and name one trusted person for surprises, so you can enjoy your day.', it: 'Condividete un semplice programma orario con i fornitori e scegliete una persona di fiducia per gli imprevisti, così potrete godervi la giornata.' }],
      },
    ],
  },
  {
    slug: "psifiako-vs-entypo-prosklitirio",
    date: "2026-10-16",
    minutes: 5,
    tag: { el: "Προσκλητήρια", en: "Invitations", it: "Partecipazioni" },
    title: {
      el: "Ψηφιακό προσκλητήριο γάμου ή έντυπο; Κόστος και πλεονεκτήματα",
      en: "Digital or printed wedding invitations? Cost and benefits",
      it: "Partecipazioni di nozze digitali o cartacee? Costi e vantaggi",
    },
    desc: {
      el: "Συγκρίνουμε ψηφιακά και έντυπα προσκλητήρια γάμου: κόστος, χρόνος, RSVP και πότε αξίζει ο συνδυασμός τους.",
      en: "We compare digital and printed wedding invitations: cost, time, RSVP and when combining both makes sense.",
      it: "Confrontiamo partecipazioni digitali e cartacee: costi, tempi, RSVP e quando conviene combinarle.",
    },
    sections: [
      {
        h: { el: "Το κόστος", en: "The cost", it: "Il costo" },
        p: [
          {
            el: "Τα έντυπα προσκλητήρια χρεώνονται συνήθως ανά τεμάχιο, μαζί με φακέλους, σχεδιασμό και ταχυδρομικά. Όσο αυξάνονται οι καλεσμένοι, αυξάνεται και το κόστος. Ένα ψηφιακό προσκλητήριο έχει σταθερή τιμή, ανεξάρτητα από το πόσα άτομα το λάβουν.",
            en: "Printed invitations are usually priced per piece, plus envelopes, design and postage. More guests means a higher cost. A digital invitation has a fixed price no matter how many people receive it.",
            it: "Le partecipazioni cartacee hanno di solito un prezzo per pezzo, più buste, grafica e spedizione. Più invitati significa costi più alti. Una partecipazione digitale ha un prezzo fisso, indipendentemente da quante persone la ricevono.",
          },
        ],
      },
      {
        h: { el: "Ταχύτητα και αλλαγές", en: "Speed and changes", it: "Velocità e modifiche" },
        p: [
          {
            el: "Αν αλλάξει η ώρα ή ο χώρος, το έντυπο πρέπει να ξανατυπωθεί. Το ψηφιακό ενημερώνεται αμέσως και όλοι βλέπουν τη σωστή πληροφορία. Στέλνεται με WhatsApp ή email μέσα σε λίγα λεπτά.",
            en: "If the time or venue changes, printed cards must be reprinted. A digital invitation updates instantly so everyone sees the right details. It can be sent by WhatsApp or email in minutes.",
            it: "Se cambia l'orario o il luogo, le cartacee vanno ristampate. Quella digitale si aggiorna subito e tutti vedono le informazioni corrette. Si invia via WhatsApp o email in pochi minuti.",
          },
        ],
      },
      {
        h: { el: "Απαντήσεις καλεσμένων (RSVP)", en: "Guest replies (RSVP)", it: "Risposte degli invitati (RSVP)" },
        p: [
          {
            el: "Με το έντυπο, οι απαντήσεις έρχονται με τηλέφωνα και μηνύματα που πρέπει να καταγράψετε μόνοι σας. Με το ψηφιακό, κάθε καλεσμένος απαντά με ένα κλικ και η λίστα ενημερώνεται αυτόματα.",
            en: "With printed cards, replies arrive by phone and messages that you must track yourselves. With a digital invitation, each guest replies in one click and your list updates automatically.",
            it: "Con le cartacee, le risposte arrivano per telefono e messaggi da annotare a mano. Con quella digitale, ogni invitato risponde con un clic e la lista si aggiorna automaticamente.",
          },
        ],
      },
      {
        h: { el: "Ο συνδυασμός που προτιμούν πολλοί", en: "The combination many couples choose", it: "La combinazione che molti scelgono" },
        p: [
          {
            el: "Πολλά ζευγάρια τυπώνουν λίγα προσκλητήρια για γονείς, παππούδες και κουμπάρους, και στέλνουν ψηφιακό σε όλους τους υπόλοιπους. Έτσι κρατούν την παράδοση και μειώνουν σημαντικά το κόστος.",
            en: "Many couples print a few invitations for parents, grandparents and witnesses, and send a digital one to everyone else. They keep the tradition and cut costs significantly.",
            it: "Molte coppie stampano poche partecipazioni per genitori, nonni e testimoni e inviano quella digitale a tutti gli altri. Così mantengono la tradizione e riducono molto i costi.",
          },
        ],
      },
    ],
  },
  {
    slug: "plano-trapezion-gamou",
    date: "2026-10-16",
    minutes: 6,
    tag: { el: "Οργάνωση", en: "Planning", it: "Organizzazione" },
    title: {
      el: "Πλάνο τραπεζιών δεξίωσης: Οδηγός χωρίς άγχος",
      en: "Wedding seating chart: a stress-free guide",
      it: "Disposizione dei tavoli: una guida senza stress",
    },
    desc: {
      el: "Βήμα προς βήμα οδηγός για το πλάνο τραπεζιών του γάμου: πότε να ξεκινήσετε, πώς να ομαδοποιήσετε καλεσμένους και λάθη που πρέπει να αποφύγετε.",
      en: "A step-by-step guide to your wedding seating chart: when to start, how to group guests and mistakes to avoid.",
      it: "Guida passo passo alla disposizione dei tavoli: quando iniziare, come raggruppare gli invitati ed errori da evitare.",
    },
    sections: [
      {
        h: { el: "Πότε να ξεκινήσετε", en: "When to start", it: "Quando iniziare" },
        p: [
          {
            el: "Ξεκινήστε όταν έχετε συγκεντρώσει τις περισσότερες απαντήσεις RSVP, συνήθως 3–4 εβδομάδες πριν τον γάμο. Πριν από αυτό, οι αλλαγές θα είναι συνεχείς.",
            en: "Start once most RSVP replies are in, usually 3–4 weeks before the wedding. Before that, changes will be constant.",
            it: "Iniziate quando avete raccolto la maggior parte degli RSVP, di solito 3–4 settimane prima del matrimonio. Prima, i cambiamenti saranno continui.",
          },
        ],
      },
      {
        h: { el: "Ομαδοποιήστε τους καλεσμένους", en: "Group your guests", it: "Raggruppate gli invitati" },
        p: [
          {
            el: "Χωρίστε τη λίστα σε ομάδες: οικογένεια νύφης, οικογένεια γαμπρού, φίλοι, συνάδελφοι. Μετά βάλτε κάθε ομάδα σε τραπέζια, κρατώντας τα ζευγάρια και τις οικογένειες μαζί.",
            en: "Split the list into groups: bride's family, groom's family, friends, colleagues. Then assign each group to tables, keeping couples and families together.",
            it: "Dividete la lista in gruppi: famiglia della sposa, famiglia dello sposo, amici, colleghi. Poi assegnate ogni gruppo ai tavoli, tenendo insieme coppie e famiglie.",
          },
        ],
      },
      {
        h: { el: "Σκεφτείτε τις ανάγκες", en: "Think about needs", it: "Pensate alle esigenze" },
        p: [
          {
            el: "Οι ηλικιωμένοι καλύτερα μακριά από τα ηχεία, οι οικογένειες με παιδιά κοντά σε έξοδο. Σημειώστε επίσης τις διατροφικές προτιμήσεις ανά τραπέζι για τον catering.",
            en: "Seat older guests away from the speakers and families with children near an exit. Also note dietary preferences per table for the caterer.",
            it: "Gli invitati anziani lontano dalle casse, le famiglie con bambini vicino a un'uscita. Annotate anche le preferenze alimentari per tavolo per il catering.",
          },
        ],
      },
      {
        h: { el: "Λάθη που να αποφύγετε", en: "Mistakes to avoid", it: "Errori da evitare" },
        p: [
          {
            el: "Μην αφήνετε το πλάνο για την τελευταία μέρα, μη γεμίζετε τα τραπέζια πάνω από τη χωρητικότητά τους και κρατήστε 1–2 θέσεις εφεδρικές για απρόοπτα.",
            en: "Don't leave the plan for the last day, don't overfill tables beyond capacity, and keep 1–2 spare seats for surprises.",
            it: "Non lasciate la disposizione all'ultimo giorno, non superate la capienza dei tavoli e tenete 1–2 posti di riserva per gli imprevisti.",
          },
        ],
      },
    ],
  },
  {
    slug: "rsvp-gamou-odigos",
    date: "2026-12-02",
    minutes: 7,
    tag: { el: "Καλεσμένοι", en: "Guests", it: "Invitati" },
    title: {
      el: "Τι είναι το RSVP και τι σημαίνει στα ελληνικά; Οδηγός για γάμο και βάπτιση",
      en: "Wedding RSVP: how to know in time who is coming",
      it: "RSVP di nozze: come sapere in tempo chi verrà",
    },
    desc: {
      el: "Τι σημαίνει RSVP στα ελληνικά, τι γράφουμε στο προσκλητήριο γάμου ή βάπτισης, έτοιμες φράσεις και πώς μαζεύετε εύκολα τις απαντήσεις.",
      en: "What RSVP means, when to ask for replies and how to collect your guests' confirmations easily.",
      it: "Cos'è l'RSVP, quando chiedere una risposta e come raccogliere facilmente le conferme degli invitati.",
    },
    sections: [
      {
        h: { el: "Τι σημαίνει RSVP", en: "What RSVP means", it: "Cosa significa RSVP" },
        p: [
          {
            el: "Το RSVP προέρχεται από το γαλλικό «Répondez s'il vous plaît», που στα ελληνικά μεταφράζεται «Απαντήστε παρακαλώ». Όταν το βλέπετε σε προσκλητήριο γάμου, βάπτισης ή πάρτι, σημαίνει ότι οι οικοδεσπότες σας ζητούν να επιβεβαιώσετε αν θα έρθετε, συνήθως μέχρι μια συγκεκριμένη ημερομηνία.",
            en: "RSVP comes from the French \"Répondez s'il vous plaît\", meaning \"please reply\". You ask guests to confirm whether they will attend.",
            it: "RSVP deriva dal francese \"Répondez s'il vous plaît\", cioè \"si prega di rispondere\". Chiedete agli invitati di confermare la loro presenza.",
          },
        ],
      },
      {
        h: { el: "Πότε να ορίσετε προθεσμία", en: "When to set a deadline", it: "Quando fissare una scadenza" },
        p: [
          {
            el: "Ορίστε προθεσμία απάντησης περίπου 4 εβδομάδες πριν τον γάμο. Έτσι προλαβαίνετε να δώσετε τελικό αριθμό στον χώρο και να φτιάξετε το πλάνο τραπεζιών.",
            en: "Set a reply deadline about 4 weeks before the wedding. That leaves time to give the venue a final number and prepare the seating chart.",
            it: "Fissate una scadenza circa 4 settimane prima del matrimonio. Così avete tempo per comunicare il numero finale alla location e preparare i tavoli.",
          },
        ],
      },
      {
        h: { el: "Τι να ρωτήσετε", en: "What to ask", it: "Cosa chiedere" },
        p: [
          {
            el: "Κρατήστε το απλό: αν θα έρθουν, πόσα άτομα, αν έχουν συνοδό ή παιδιά και αν υπάρχουν διατροφικές προτιμήσεις ή αλλεργίες.",
            en: "Keep it simple: whether they will come, how many people, whether they bring a partner or children, and any dietary needs or allergies.",
            it: "Restate semplici: se verranno, quante persone, se portano un accompagnatore o bambini ed eventuali esigenze alimentari o allergie.",
          },
        ],
      },
      {
        h: { el: "Υπενθυμίσεις χωρίς αμηχανία", en: "Reminders without awkwardness", it: "Promemoria senza imbarazzo" },
        p: [
          {
            el: "Μια εβδομάδα πριν την προθεσμία, στείλτε ένα φιλικό μήνυμα σε όσους δεν απάντησαν. Με προσωπικό σύνδεσμο ανά καλεσμένο, απαντούν σε δευτερόλεπτα χωρίς λογαριασμό.",
            en: "A week before the deadline, send a friendly message to those who haven't replied. With a personal link per guest, they answer in seconds without an account.",
            it: "Una settimana prima della scadenza, inviate un messaggio cordiale a chi non ha risposto. Con un link personale per invitato, rispondono in pochi secondi senza account.",
          },
        ],
      },
      {
        h: { el: "Τι γράφουμε για RSVP στο προσκλητήριο: έτοιμες φράσεις", en: "What to write for RSVP on the invitation: ready-to-use wording", it: "Cosa scrivere per l'RSVP nella partecipazione: frasi pronte" },
        p: [
          {
            el: "«Παρακαλούμε επιβεβαιώστε την παρουσία σας έως τις 15 Μαΐου.» · «Θα χαρούμε να μας ενημερώσετε αν θα είστε μαζί μας μέχρι τις 15 Μαΐου.» · «RSVP έως 15/5 στο τηλέφωνο ή μέσω του συνδέσμου του προσκλητηρίου.»",
            en: "“Kindly reply by 15 May.” · “Please let us know if you can join us by 15 May.” · “RSVP by 15/5 using the link in your invitation.”",
            it: "«Si prega di confermare entro il 15 maggio.» · «Fateci sapere se sarete con noi entro il 15 maggio.» · «RSVP entro il 15/5 tramite il link della partecipazione.»",
          },
          {
            el: "Βάλτε πάντα ημερομηνία προθεσμίας και έναν απλό τρόπο απάντησης. Η ίδια λογική ισχύει και στα προσκλητήρια βάπτισης.",
            en: "Always include a deadline and one simple way to reply. The same applies to christening invitations.",
            it: "Indicate sempre una scadenza e un modo semplice per rispondere. Vale anche per le partecipazioni di battesimo.",
          },
        ],
      },
      {
        h: { el: "Γιατί το RSVP γλιτώνει χρήματα", en: "Why RSVP saves money", it: "Perché l'RSVP fa risparmiare" },
        p: [
          {
            el: "Ο χώρος και το catering χρεώνουν συνήθως ανά άτομο με βάση τον αριθμό που δηλώνετε. Χωρίς σαφείς απαντήσεις, πολλά ζευγάρια δηλώνουν «για σιγουριά» περισσότερα άτομα και πληρώνουν μερίδες που μένουν αφάγωτες.",
            en: "Venues and caterers usually charge per person based on the number you give them. Without clear replies, many couples add extra guests “just in case” and pay for meals nobody eats.",
            it: "Location e catering di solito fanno pagare a persona in base al numero comunicato. Senza risposte chiare, molte coppie aggiungono ospiti «per sicurezza» e pagano pasti non consumati.",
          },
        ],
      },
      {
        h: { el: "Συχνές ερωτήσεις για το RSVP", en: "RSVP FAQ", it: "Domande frequenti sull'RSVP" },
        p: [
          {
            el: "Πρέπει να απαντήσω αν δεν θα πάω; Ναι. Το RSVP ζητά απάντηση και για το «ναι» και για το «όχι», ώστε οι οικοδεσπότες να κανονίσουν σωστά θέσεις και φαγητό.",
            en: "Should I reply if I'm not going? Yes. RSVP asks for both “yes” and “no” answers so hosts can plan seats and food correctly.",
            it: "Devo rispondere se non vengo? Sì. L'RSVP chiede sia il «sì» sia il «no», così gli organizzatori pianificano posti e cibo.",
          },
          {
            el: "Πόσο νωρίς στέλνουμε προσκλητήρια; Περίπου 2–3 μήνες πριν τον γάμο, και 4–6 μήνες αν έρχονται καλεσμένοι από το εξωτερικό.",
            en: "How early should invitations go out? About 2–3 months before the wedding, or 4–6 months if guests travel from abroad.",
            it: "Quanto prima inviare le partecipazioni? Circa 2–3 mesi prima del matrimonio, o 4–6 mesi se gli ospiti arrivano dall'estero.",
          },
          {
            el: "Τι κάνω με όσους δεν απαντούν; Στείλτε ένα φιλικό μήνυμα μία εβδομάδα πριν την προθεσμία. Αν ακόμα δεν απαντήσουν, ένα σύντομο τηλέφωνο λύνει το θέμα.",
            en: "What about guests who don't reply? Send a friendly message a week before the deadline. If they still don't answer, a quick call settles it.",
            it: "E chi non risponde? Inviate un messaggio cordiale una settimana prima della scadenza. Se ancora nulla, una breve telefonata risolve.",
          },
        ],
        link: "psifiaki-prosklisi-gamou-whatsapp",
      },
    ],
  },
  {
    slug: "doro-gamou-se-logariasmo",
    date: "2026-10-20",
    minutes: 4,
    tag: { el: "Δώρα", en: "Gifts", it: "Regali" },
    title: {
      el: "Λίστα γάμου και δώρο σε λογαριασμό: κομψές φράσεις και συμβουλές",
      en: "Wedding registry and bank transfer gifts: elegant wording and tips",
      it: "Lista nozze e regalo su conto corrente: frasi eleganti e consigli",
    },
    desc: {
      el: "Πώς να ζητήσετε δώρο σε τραπεζικό λογαριασμό ή IRIS χωρίς αμηχανία, με έτοιμες φράσεις για το προσκλητήριο.",
      en: "How to ask for a bank transfer or IRIS gift without awkwardness, with ready-to-use invitation wording.",
      it: "Come chiedere un regalo su conto corrente senza imbarazzo, con frasi pronte per la partecipazione.",
    },
    sections: [
      {
        h: { el: "Γιατί προτιμούν όλο και περισσότερα ζευγάρια το δώρο σε λογαριασμό", en: "Why more couples prefer bank transfer gifts", it: "Perché sempre più coppie preferiscono il regalo su conto" },
        p: [
          {
            el: "Πολλά ζευγάρια έχουν ήδη σπίτι ή σχεδιάζουν ταξίδι μέλιτος. Ένα χρηματικό δώρο τους βοηθά πραγματικά και γλιτώνει τους καλεσμένους από την αναζήτηση.",
            en: "Many couples already have a home or are planning a honeymoon. A money gift truly helps and saves guests from searching for presents.",
            it: "Molte coppie hanno già casa o stanno pianificando il viaggio di nozze. Un regalo in denaro aiuta davvero e risparmia agli invitati la ricerca.",
          },
        ],
      },
      {
        h: { el: "Κομψές φράσεις για το προσκλητήριο", en: "Elegant wording for your invitation", it: "Frasi eleganti per la partecipazione" },
        p: [
          {
            el: "«Η παρουσία σας είναι το πιο όμορφο δώρο. Αν επιθυμείτε να μας ευχηθείτε διαφορετικά, θα χαρούμε μια συμβολή στο ταξίδι μας.»",
            en: "“Your presence is the greatest gift. Should you wish to celebrate us in another way, a contribution to our honeymoon would be warmly appreciated.”",
            it: "«La vostra presenza è il regalo più bello. Se desiderate farci un pensiero, un contributo al nostro viaggio di nozze sarà molto gradito.»",
          },
        ],
      },
      {
        h: { el: "Προστασία των στοιχείων σας", en: "Protecting your details", it: "Proteggere i vostri dati" },
        p: [
          {
            el: "Στο Kalesma ο λογαριασμός (IBAN ή IRIS) εμφανίζεται μόνο σε όσους απαντήσουν «Ναι, θα έρθω», οπότε τα τραπεζικά σας στοιχεία δεν φτάνουν σε όποιον δει απλώς τον σύνδεσμο.",
            en: "On Kalesma your account (IBAN or IRIS) is shown only to guests who answer “Yes, I'll attend”, so your bank details don't reach anyone who merely sees the link.",
            it: "Su Kalesma il conto (IBAN o IRIS) viene mostrato solo a chi risponde «Sì, ci sarò», così i vostri dati bancari non arrivano a chi vede soltanto il link.",
          },
        ],
      },
    ],
  },
  {
    slug: "destination-wedding-stin-ellada",
    date: "2026-11-05",
    minutes: 6,
    tag: { el: "Destination Weddings", en: "Destination Weddings", it: "Matrimoni in Grecia" },
    title: {
      el: "Destination wedding στην Ελλάδα: ο πλήρης οδηγός για ζευγάρια",
      en: "Destination wedding in Greece: the complete guide for couples",
      it: "Matrimonio in Grecia: la guida completa per le coppie",
    },
    desc: {
      el: "Πότε, πού και πώς να οργανώσετε γάμο στην Ελλάδα: προορισμοί, χαρτιά, καλεσμένοι από το εξωτερικό και πολύγλωσσα προσκλητήρια.",
      en: "When, where and how to plan a wedding in Greece: destinations, paperwork, international guests and multilingual invitations.",
      it: "Quando, dove e come organizzare un matrimonio in Grecia: destinazioni, documenti, ospiti internazionali e partecipazioni multilingue.",
    },
    sections: [
      {
        h: { el: "Πότε να κάνετε τον γάμο", en: "When to get married", it: "Quando sposarsi" },
        p: [
          {
            el: "Η πιο δημοφιλής περίοδος είναι από Μάιο έως Οκτώβριο. Ο Ιούνιος και ο Σεπτέμβριος προσφέρουν ζεστό καιρό χωρίς την έντονη ζέστη και τον κόσμο του Αυγούστου, ενώ οι τιμές είναι συχνά πιο φιλικές.",
            en: "The most popular season runs from May to October. June and September offer warm weather without August's intense heat and crowds, and prices are often friendlier.",
            it: "La stagione più richiesta va da maggio a ottobre. Giugno e settembre offrono clima caldo senza il caldo intenso e la folla di agosto, spesso con prezzi più convenienti.",
          },
        ],
      },
      {
        h: { el: "Δημοφιλείς προορισμοί", en: "Popular destinations", it: "Destinazioni più amate" },
        p: [
          {
            el: "Σαντορίνη και Μύκονος για ηλιοβασιλέματα και θέα στο Αιγαίο, Κρήτη για κτήματα και αυθεντική φιλοξενία, Πάρος και Νάξος για πιο χαλαρή νησιώτικη ατμόσφαιρα, αλλά και η ηπειρωτική Ελλάδα με αμπελώνες και ιστορικούς χώρους.",
            en: "Santorini and Mykonos for sunsets and Aegean views, Crete for estates and authentic hospitality, Paros and Naxos for a relaxed island feel, plus mainland Greece with vineyards and historic venues.",
            it: "Santorini e Mykonos per tramonti e viste sull'Egeo, Creta per tenute e ospitalità autentica, Paros e Naxos per un'atmosfera isolana rilassata, oltre alla Grecia continentale con vigneti e luoghi storici.",
          },
        ],
      },
      {
        h: { el: "Χαρτιά και τελετή", en: "Paperwork and ceremony", it: "Documenti e cerimonia" },
        p: [
          {
            el: "Μπορείτε να επιλέξετε πολιτικό γάμο στο δημαρχείο ή θρησκευτική τελετή. Τα απαιτούμενα έγγραφα διαφέρουν ανά χώρα, γι' αυτό ξεκινήστε τουλάχιστον 3–4 μήνες νωρίτερα και επιβεβαιώστε τις λεπτομέρειες με τον δήμο ή έναν τοπικό wedding planner.",
            en: "You can choose a civil wedding at the town hall or a religious ceremony. Required documents vary by country, so start at least 3–4 months ahead and confirm details with the municipality or a local wedding planner.",
            it: "Potete scegliere un matrimonio civile in municipio o una cerimonia religiosa. I documenti richiesti variano in base al paese: iniziate almeno 3–4 mesi prima e verificate i dettagli con il comune o un wedding planner locale.",
          },
        ],
      },
      {
        h: { el: "Καλεσμένοι από το εξωτερικό", en: "Guests from abroad", it: "Ospiti dall'estero" },
        p: [
          {
            el: "Στείλτε το προσκλητήριο 4–6 μήνες νωρίτερα, ώστε να κλείσουν πτήσεις και διαμονή. Δώστε σαφείς πληροφορίες για ξενοδοχεία, μεταφορές και χάρτη προς την εκκλησία ή το κτήμα.",
            en: "Send the invitation 4–6 months ahead so guests can book flights and accommodation. Share clear details on hotels, transfers and a map to the church or estate.",
            it: "Inviate la partecipazione 4–6 mesi prima, così gli ospiti possono prenotare voli e alloggio. Fornite informazioni chiare su hotel, transfer e una mappa per la chiesa o la tenuta.",
          },
        ],
      },
      {
        h: { el: "Πολύγλωσσο προσκλητήριο και RSVP", en: "Multilingual invitation and RSVP", it: "Partecipazione e RSVP multilingue" },
        p: [
          {
            el: "Με το Kalesma δημιουργείτε ψηφιακό προσκλητήριο σε ελληνικά, αγγλικά και ιταλικά, το στέλνετε με WhatsApp ή email και οι καλεσμένοι απαντούν online δηλώνοντας συνοδούς και διατροφικές προτιμήσεις.",
            en: "With Kalesma you create a digital invitation in Greek, English and Italian, send it via WhatsApp or email, and guests reply online with plus-ones and dietary preferences.",
            it: "Con Kalesma create una partecipazione digitale in greco, inglese e italiano, la inviate via WhatsApp o email e gli ospiti rispondono online indicando accompagnatori e preferenze alimentari.",
          },
        ],
      },
      {
        h: { el: "Τοπικοί επαγγελματίες", en: "Local vendors", it: "Fornitori locali" },
        p: [
          {
            el: "Ένας τοπικός φωτογράφος, χώρος ή planner γνωρίζει τον καιρό, τις άδειες και τα καλύτερα σημεία. Στον κατάλογο του Kalesma βρίσκετε επαγγελματίες ανά περιοχή και κατηγορία και ζητάτε προσφορά εύκολα.",
            en: "A local photographer, venue or planner knows the weather, permits and best spots. In the Kalesma directory you find vendors by region and category and request quotes easily.",
            it: "Un fotografo, una location o un planner locale conosce clima, permessi e luoghi migliori. Nella directory di Kalesma trovate fornitori per zona e categoria e richiedete preventivi facilmente.",
          },
        ],
      },
    ],
  },
  {
    slug: "psifiaki-prosklisi-gamou-whatsapp",
    date: "2026-11-29",
    minutes: 5,
    tag: { el: "Οδηγός", en: "Guide", it: "Guida" },
    title: {
      el: "Πώς να στείλετε ψηφιακή πρόσκληση γάμου στο WhatsApp (και να μαζέψετε RSVP)",
      en: "How to send a digital wedding invitation on WhatsApp and collect RSVPs",
      it: "Come inviare una partecipazione di nozze digitale su WhatsApp e raccogliere gli RSVP",
    },
    desc: {
      el: "Βήμα-βήμα: φτιάχνετε το προσκλητήριο, το στέλνετε με ένα link σε WhatsApp ή email και βλέπετε ποιος έρχεται, με διαιτητικές ανάγκες και συνοδούς.",
      en: "Step by step: create the invitation, send it as one link on WhatsApp or email and see who is coming, including dietary needs and plus-ones.",
      it: "Passo dopo passo: create la partecipazione, inviatela con un link su WhatsApp o email e scoprite chi viene, con esigenze alimentari e accompagnatori.",
    },
    sections: [
      {
        h: { el: "Τι χρειάζεστε", en: "What you need", it: "Cosa serve" },
        p: [{
          el: "Μια λίστα καλεσμένων με τα ονόματα και, αν θέλετε, τα τηλέφωνα ή τα email τους. Το προσκλητήριο στέλνεται ως σύνδεσμος, οπότε δεν χρειάζεται εκτύπωση ούτε ταχυδρομείο.",
          en: "A guest list with names and, if you like, phone numbers or emails. The invitation is sent as a link, so there is no printing or postage.",
          it: "Una lista ospiti con i nomi e, se volete, telefoni o email. La partecipazione si invia come link, quindi niente stampa né posta.",
        }],
      },
      {
        h: { el: "Βήμα 1: φτιάξτε το προσκλητήριο", en: "Step 1: create the invitation", it: "Passo 1: create la partecipazione" },
        p: [{
          el: "Διαλέξτε σχέδιο, γράψτε ονόματα, ημερομηνία και τοποθεσία. Στο Kalesma το προσκλητήριο μπορεί να είναι στα ελληνικά, στα αγγλικά και στα ιταλικά, ώστε να το διαβάσουν και οι καλεσμένοι από το εξωτερικό. Το δωρεάν πακέτο καλύπτει έως 20 καλεσμένους.",
          en: "Pick a design and add names, date and venue. In Kalesma the invitation can be in Greek, English and Italian, so guests abroad can read it too. The free package covers up to 20 guests.",
          it: "Scegliete un modello e inserite nomi, data e luogo. In Kalesma la partecipazione può essere in greco, inglese e italiano, così la leggono anche gli ospiti all'estero. Il pacchetto gratuito copre fino a 20 invitati.",
        }],
      },
      {
        h: { el: "Βήμα 2: στείλτε το με ένα link", en: "Step 2: send it with one link", it: "Passo 2: inviatela con un link" },
        p: [{
          el: "Κάθε καλεσμένος παίρνει δικό του ιδιωτικό σύνδεσμο. Τον στέλνετε σε μήνυμα WhatsApp ή σε email, και ανοίγει σε κινητό χωρίς εφαρμογή και χωρίς λογαριασμό.",
          en: "Each guest gets their own private link. You send it in a WhatsApp message or an email, and it opens on a phone with no app and no account.",
          it: "Ogni ospite riceve un link privato. Lo inviate in un messaggio WhatsApp o in una email e si apre sul telefono senza app e senza account.",
        }],
      },
      {
        h: { el: "Βήμα 3: μαζέψτε τα RSVP", en: "Step 3: collect the RSVPs", it: "Passo 3: raccogliete gli RSVP" },
        p: [{
          el: "Ο καλεσμένος απαντά με ένα πάτημα αν έρχεται, δηλώνει συνοδούς και διαιτητικές ανάγκες, και η απάντηση μπαίνει αυτόματα στη λίστα σας. Έτσι δεν ψάχνετε μηνύματα στο WhatsApp για να μετρήσετε ποιος έρχεται.",
          en: "The guest answers with one tap whether they are coming, adds plus-ones and dietary needs, and the reply goes straight into your guest list. You no longer have to dig through WhatsApp messages to count who is coming.",
          it: "L'ospite risponde con un tocco se viene, indica accompagnatori ed esigenze alimentari e la risposta entra direttamente nella vostra lista. Non dovete più cercare tra i messaggi WhatsApp per contare chi viene.",
        }],
      },
      {
        h: { el: "Πότε να το στείλετε", en: "When to send it", it: "Quando inviarla" },
        p: [{
          el: "Για γάμο στην Ελλάδα στείλτε το 2–3 μήνες νωρίτερα, και 4–6 μήνες νωρίτερα αν έρχονται καλεσμένοι από το εξωτερικό. Υπενθυμίστε σε όσους δεν έχουν απαντήσει περίπου έναν μήνα πριν.",
          en: "For a wedding in Greece send it 2–3 months ahead, and 4–6 months ahead if guests travel from abroad. Remind those who have not replied about a month before.",
          it: "Per un matrimonio in Grecia inviatela 2–3 mesi prima, e 4–6 mesi prima se gli ospiti vengono dall'estero. Ricordate a chi non ha risposto circa un mese prima.",
        }],
        link: "rsvp-gamou-odigos",
      },
    ],
  },
  {
    slug: "digital-wedding-invitation-greece",
    date: "2026-11-29",
    minutes: 5,
    tag: { el: "Destination Weddings", en: "Destination Weddings", it: "Matrimoni in Grecia" },
    title: {
      el: "Ψηφιακό προσκλητήριο για γάμο στην Ελλάδα με καλεσμένους από το εξωτερικό",
      en: "Digital wedding invitation for a wedding in Greece: what to include for guests flying in",
      it: "Partecipazione digitale per un matrimonio in Grecia: cosa includere per gli ospiti che arrivano da lontano",
    },
    desc: {
      el: "Τι πρέπει να γράφει το προσκλητήριο όταν οι καλεσμένοι ταξιδεύουν: γλώσσα, πτήσεις, διαμονή, μεταφορές, χάρτης και RSVP.",
      en: "What the invitation should say when guests travel: language, flights, accommodation, transfers, map and RSVP.",
      it: "Cosa deve dire la partecipazione quando gli ospiti viaggiano: lingua, voli, alloggio, transfer, mappa e RSVP.",
    },
    sections: [
      {
        h: { el: "Γράψτε το στη γλώσσα των καλεσμένων", en: "Write it in your guests' language", it: "Scrivetela nella lingua degli ospiti" },
        p: [{
          el: "Αν οι μισοί καλεσμένοι δεν διαβάζουν ελληνικά, μία μόνο γλώσσα δημιουργεί σύγχυση. Το Kalesma υποστηρίζει ελληνικά, αγγλικά και ιταλικά στο ίδιο προσκλητήριο και ο καλεσμένος επιλέγει τη γλώσσα του.",
          en: "If half your guests do not read Greek, a single language causes confusion. Kalesma supports Greek, English and Italian in the same invitation and the guest picks their language.",
          it: "Se metà degli ospiti non legge il greco, una sola lingua crea confusione. Kalesma supporta greco, inglese e italiano nella stessa partecipazione e l'ospite sceglie la propria lingua.",
        }],
      },
      {
        h: { el: "Ημερομηνία, τόπος και χάρτης", en: "Date, place and map", it: "Data, luogo e mappa" },
        p: [{
          el: "Γράψτε ξεκάθαρα την ημερομηνία, την ώρα της τελετής, το όνομα του χώρου και ένα link στον χάρτη. Στα νησιά, αναφέρετε και το πλησιέστερο αεροδρόμιο ή λιμάνι.",
          en: "State the date, ceremony time, venue name and a map link clearly. On the islands, add the nearest airport or port.",
          it: "Indicate chiaramente data, orario della cerimonia, nome della location e un link alla mappa. Sulle isole aggiungete l'aeroporto o il porto più vicino.",
        }],
      },
      {
        h: { el: "Διαμονή και μεταφορές", en: "Accommodation and transfers", it: "Alloggio e transfer" },
        p: [{
          el: "Προτείνετε 2–3 ξενοδοχεία κοντά στον χώρο και πείτε αν υπάρχει οργανωμένη μεταφορά την ημέρα του γάμου. Όσο πιο νωρίς το γράψετε, τόσο πιο εύκολα κλείνουν πτήσεις και δωμάτια.",
          en: "Suggest two or three hotels near the venue and say whether there is organized transport on the wedding day. The earlier you write this, the easier it is for guests to book flights and rooms.",
          it: "Suggerite due o tre hotel vicino alla location e dite se c'è un trasporto organizzato il giorno delle nozze. Prima lo scrivete, più è facile per gli ospiti prenotare voli e camere.",
        }],
      },
      {
        h: { el: "RSVP με συνοδούς και διατροφή", en: "RSVP with plus-ones and dietary needs", it: "RSVP con accompagnatori e alimentazione" },
        p: [{
          el: "Ζητήστε από κάθε καλεσμένο να δηλώσει συμμετοχή, συνοδούς και διατροφικές ανάγκες. Με σύνδεσμο ανά καλεσμένο, τα στοιχεία μπαίνουν στη λίστα χωρίς να ψάχνετε μηνύματα.",
          en: "Ask each guest to confirm attendance, plus-ones and dietary needs. With one link per guest, the answers land in your list without chasing messages.",
          it: "Chiedete a ogni ospite di confermare presenza, accompagnatori ed esigenze alimentari. Con un link per ospite, le risposte arrivano nella lista senza inseguire i messaggi.",
        }],
      },
      {
        h: { el: "Πότε να το στείλετε", en: "When to send it", it: "Quando inviarla" },
        p: [{
          el: "Στείλτε το 4–6 μήνες νωρίτερα. Μπορείτε να ξεκινήσετε δωρεάν με το Kalesma και να δείτε πώς φαίνεται στο κινητό πριν το στείλετε.",
          en: "Send it 4–6 months ahead. You can start for free with Kalesma and preview how it looks on a phone before you send it.",
          it: "Inviatela 4–6 mesi prima. Potete iniziare gratis con Kalesma e vedere l'anteprima sul telefono prima di inviarla.",
        }],
        link: "destination-wedding-stin-ellada",
      },
    ],
  },
];

export const getPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);
