// Browser-safe blog content shared by /blog, /blog/$slug and the sitemap.
import type { Lang } from "@/lib/i18n";

type L = Record<Lang, string>;
export type BlogSection = { h: L; p: L[] };
export type BlogPost = { slug: string; date: string; minutes: number; title: L; desc: L; tag: L; sections: BlogSection[] };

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
  notFound: { el: "Το άρθρο δεν βρέθηκε.", en: "Article not found.", it: "Articolo non trovato." } as L,
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "psifiako-vs-entypo-prosklitirio",
    date: "2026-10-16",
    minutes: 5,
    tag: { el: "Προσκλητήρια", en: "Invitations", it: "Partecipazioni" },
    title: {
      el: "Ψηφιακό ή έντυπο προσκλητήριο γάμου; Κόστος και πλεονεκτήματα",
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
            el: "Αν αλλάξει η ώρα ή ο χώρος, το έντυπο πρέπει να ξανατυπωθεί. Το ψηφιακό ενημερώνεται αμέσως και όλοι βλέπουν τη σωστή πληροφορία. Στέλνεται με WhatsApp, Viber ή email μέσα σε λίγα λεπτά.",
            en: "If the time or venue changes, printed cards must be reprinted. A digital invitation updates instantly so everyone sees the right details. It can be sent by WhatsApp, Viber or email in minutes.",
            it: "Se cambia l'orario o il luogo, le cartacee vanno ristampate. Quella digitale si aggiorna subito e tutti vedono le informazioni corrette. Si invia via WhatsApp, Viber o email in pochi minuti.",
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
    date: "2026-10-16",
    minutes: 4,
    tag: { el: "Καλεσμένοι", en: "Guests", it: "Invitati" },
    title: {
      el: "RSVP γάμου: Πώς να μάθετε εγκαίρως ποιοι θα έρθουν",
      en: "Wedding RSVP: how to know in time who is coming",
      it: "RSVP di nozze: come sapere in tempo chi verrà",
    },
    desc: {
      el: "Τι είναι το RSVP, πότε να ζητήσετε απάντηση και πώς να συγκεντρώσετε εύκολα τις επιβεβαιώσεις των καλεσμένων σας.",
      en: "What RSVP means, when to ask for replies and how to collect your guests' confirmations easily.",
      it: "Cos'è l'RSVP, quando chiedere una risposta e come raccogliere facilmente le conferme degli invitati.",
    },
    sections: [
      {
        h: { el: "Τι σημαίνει RSVP", en: "What RSVP means", it: "Cosa significa RSVP" },
        p: [
          {
            el: "Το RSVP προέρχεται από το γαλλικό «Répondez s'il vous plaît», δηλαδή «Απαντήστε παρακαλώ». Ζητάτε από τους καλεσμένους να επιβεβαιώσουν αν θα έρθουν.",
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
];

export const getPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);
