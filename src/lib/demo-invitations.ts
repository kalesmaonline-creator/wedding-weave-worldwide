// Browser-safe, fully localized sample wedding invitations (EL/EN/IT).
// Preview only: nothing on these pages is saved or sent to anyone.
import type { Lang } from "@/lib/i18n";

type L = Record<Lang, string>;
export type DemoSlug = "santorini" | "athens";
export type Diet = "veg" | "vegan" | "gf" | "kids" | "nuts";
/** [Greek spelling, Latin spelling] */
export type GuestName = readonly [string, string];

export type DemoInvitation = {
  slug: DemoSlug;
  couple: L;
  eyebrow: L;
  tagline: L;
  story: L;
  dateLabel: L;
  placeLabel: L;
  rsvpBy: L;
  start: string; // ISO, UTC
  end: string;
  invited: number;
  confirmed: number;
  hashtag: string;
  schedule: { time: string; title: L; note: L }[];
  places: { label: L; name: L; address: L; q: string }[];
  travel: { title: L; text: L }[];
  dress: { title: L; text: L; colors: { name: L; hex: string }[] };
  meals: L[];
  registry: { iban: string; iris: string; note: L };
  tables: { name: L; guests: { n: GuestName; diet?: Diet }[] }[];
  wishes: { author: GuestName; text: L }[];
};

export const DEMO_SLUGS: DemoSlug[] = ["santorini", "athens"];
export const isDemoSlug = (s: string): s is DemoSlug => (DEMO_SLUGS as string[]).includes(s);

export const guestName = (n: GuestName, lang: Lang) => (lang === "el" ? n[0] : n[1]);

export const DEMO_INVITATIONS: Record<DemoSlug, DemoInvitation> = {
  santorini: {
    slug: "santorini",
    couple: { el: "Ελένη & Αλέξανδρος", en: "Eleni & Alexandros", it: "Eleni & Alexandros" },
    eyebrow: { el: "Γάμος στη Σαντορίνη", en: "A wedding in Santorini", it: "Un matrimonio a Santorini" },
    tagline: { el: "Με θέα την καλντέρα, θα πούμε το «ναι» στο ηλιοβασίλεμα — και θέλουμε να είστε εκεί.", en: "Overlooking the caldera, we will say “yes” at sunset — and we want you there.", it: "Con vista sulla caldera, diremo “sì” al tramonto — e vogliamo che ci siate anche voi." },
    story: { el: "Γνωριστήκαμε σε ένα καράβι για τη Νάξο πριν από επτά καλοκαίρια. Από τότε κάθε ταξίδι μας τελείωνε σε ένα νησί· ήταν αυτονόητο ότι εκεί θα ξεκινήσει και το πιο όμορφο.", en: "We met on a ferry to Naxos seven summers ago. Since then every trip of ours has ended on an island — so of course the most beautiful one starts there too.", it: "Ci siamo conosciuti su un traghetto per Naxos sette estati fa. Da allora ogni nostro viaggio è finito su un'isola: era naturale che anche il più bello iniziasse lì." },
    dateLabel: { el: "Σάββατο, 19 Ιουνίου 2027 · 18:30", en: "Saturday, 19 June 2027 · 18:30", it: "Sabato 19 giugno 2027 · 18:30" },
    placeLabel: { el: "Ημεροβίγλι, Σαντορίνη", en: "Imerovigli, Santorini", it: "Imerovigli, Santorini" },
    rsvpBy: { el: "Παρακαλούμε απαντήστε έως 1 Μαΐου 2027", en: "Kindly reply by 1 May 2027", it: "Vi preghiamo di rispondere entro il 1° maggio 2027" },
    start: "2027-06-19T15:30:00Z",
    end: "2027-06-19T22:30:00Z",
    invited: 96,
    confirmed: 71,
    hashtag: "#EleniAlexSantorini",
    schedule: [
      { time: "17:15", title: { el: "Shuttle από Φηρά", en: "Shuttle from Fira", it: "Navetta da Fira" }, note: { el: "Αφετηρία: στάση λεωφορείων Φηρών", en: "Pick-up: Fira bus station", it: "Partenza: stazione autobus di Fira" } },
      { time: "18:30", title: { el: "Τελετή", en: "Ceremony", it: "Cerimonia" }, note: { el: "Ιερός Ναός Θεοσκεπάστης", en: "Theoskepasti chapel", it: "Cappella di Theoskepasti" } },
      { time: "20:00", title: { el: "Κοκτέιλ στο ηλιοβασίλεμα", en: "Sunset cocktails", it: "Aperitivo al tramonto" }, note: { el: "Βεράντα με θέα την καλντέρα", en: "Caldera-view terrace", it: "Terrazza vista caldera" } },
      { time: "21:00", title: { el: "Δείπνο & πρώτος χορός", en: "Dinner & first dance", it: "Cena e primo ballo" }, note: { el: "Ελληνικό μενού με τοπικά κρασιά", en: "Greek menu with local wines", it: "Menù greco con vini locali" } },
      { time: "23:30", title: { el: "Πάρτι κάτω από τα αστέρια", en: "Party under the stars", it: "Festa sotto le stelle" }, note: { el: "DJ έως τις 02:00", en: "DJ until 02:00", it: "DJ fino alle 02:00" } },
    ],
    places: [
      { label: { el: "Τελετή", en: "Ceremony", it: "Cerimonia" }, name: { el: "Ιερός Ναός Θεοσκεπάστης", en: "Theoskepasti Chapel", it: "Cappella di Theoskepasti" }, address: { el: "Σκάρος, Ημεροβίγλι 847 00", en: "Skaros, Imerovigli 847 00", it: "Skaros, Imerovigli 847 00" }, q: "Theoskepasti Church Imerovigli Santorini" },
      { label: { el: "Δεξίωση", en: "Reception", it: "Ricevimento" }, name: { el: "Βίλα Ασπρόλιθος (δείγμα)", en: "Villa Asprolithos (sample)", it: "Villa Asprolithos (esempio)" }, address: { el: "Ημεροβίγλι, Σαντορίνη", en: "Imerovigli, Santorini", it: "Imerovigli, Santorini" }, q: "Imerovigli Santorini" },
    ],
    travel: [
      { title: { el: "Πώς θα έρθετε", en: "Getting there", it: "Come arrivare" }, text: { el: "Πτήση Αθήνα–Σαντορίνη σε 45 λεπτά ή πλοίο από τον Πειραιά (5–8 ώρες). Προτείνουμε άφιξη την Παρασκευή.", en: "45-minute flight from Athens or a ferry from Piraeus (5–8 hours). We suggest arriving on Friday.", it: "Volo da Atene di 45 minuti o traghetto dal Pireo (5–8 ore). Consigliamo di arrivare venerdì." } },
      { title: { el: "Διαμονή", en: "Where to stay", it: "Dove alloggiare" }, text: { el: "Έχουμε κρατήσει δωμάτια σε δύο ξενοδοχεία στα Φηρά και στο Ημεροβίγλι. Κωδικός έκπτωσης: ELENIALEX27.", en: "We have blocked rooms at two hotels in Fira and Imerovigli. Discount code: ELENIALEX27.", it: "Abbiamo riservato camere in due hotel a Fira e Imerovigli. Codice sconto: ELENIALEX27." } },
      { title: { el: "Την επόμενη μέρα", en: "The day after", it: "Il giorno dopo" }, text: { el: "Κυριακή 12:00: χαλαρό brunch & βουτιές στην παραλία της Περίσσας. Ελάτε όπως είστε!", en: "Sunday 12:00: relaxed brunch and a swim at Perissa beach. Come as you are!", it: "Domenica alle 12:00: brunch rilassato e bagno alla spiaggia di Perissa. Venite come siete!" } },
    ],
    dress: {
      title: { el: "Island chic", en: "Island chic", it: "Island chic" },
      text: { el: "Ανοιχτόχρωμα, ανάλαφρα υφάσματα. Τα σοκάκια έχουν πέτρα — προτιμήστε χαμηλό ή φαρδύ τακούνι.", en: "Light colours and airy fabrics. The paths are cobbled — choose flats or block heels.", it: "Colori chiari e tessuti leggeri. I vicoli sono in pietra: meglio scarpe basse o tacco largo." },
      colors: [
        { name: { el: "Λευκό", en: "White", it: "Bianco" }, hex: "#F7F4EE" },
        { name: { el: "Άμμος", en: "Sand", it: "Sabbia" }, hex: "#E3D3B8" },
        { name: { el: "Φασκόμηλο", en: "Sage", it: "Salvia" }, hex: "#A9B8A0" },
        { name: { el: "Αιγαίο", en: "Aegean", it: "Egeo" }, hex: "#2F5D8A" },
      ],
    },
    meals: [
      { el: "Φρέσκο ψάρι ημέρας", en: "Catch of the day", it: "Pesce del giorno" },
      { el: "Αρνί με θυμάρι", en: "Lamb with thyme", it: "Agnello al timo" },
      { el: "Χορτοφαγικό γεμιστό", en: "Vegetarian gemista", it: "Gemista vegetariani" },
    ],
    registry: { iban: "GR16 0110 1250 0000 0001 2300 695", iris: "69XX XXX XXX", note: { el: "Η παρουσία σας είναι το πιο όμορφο δώρο. Αν θέλετε να μας ευχηθείτε αλλιώς:", en: "Your presence is the best gift. If you would like to wish us well another way:", it: "La vostra presenza è il regalo più bello. Se desiderate farci un pensiero:" } },
    tables: [
      { name: { el: "Τραπέζι νυφικό", en: "Head table", it: "Tavolo degli sposi" }, guests: [{ n: ["Ελένη", "Eleni"] }, { n: ["Αλέξανδρος", "Alexandros"] }, { n: ["Κατερίνα (κουμπάρα)", "Katerina (maid of honour)"] }, { n: ["Γιώργος (κουμπάρος)", "Giorgos (best man)"], diet: "gf" }] },
      { name: { el: "Τραπέζι 1 — Οικογένεια νύφης", en: "Table 1 — Bride's family", it: "Tavolo 1 — Famiglia della sposa" }, guests: [{ n: ["Μαρία Δημητρίου", "Maria Dimitriou"] }, { n: ["Νίκος Δημητρίου", "Nikos Dimitriou"] }, { n: ["Σοφία", "Sofia"], diet: "veg" }, { n: ["Λένα (7)", "Lena (7)"], diet: "kids" }, { n: ["Άρης (5)", "Aris (5)"], diet: "kids" }, { n: ["Θεία Ρούλα", "Aunt Roula"] }] },
      { name: { el: "Τραπέζι 2 — Οικογένεια γαμπρού", en: "Table 2 — Groom's family", it: "Tavolo 2 — Famiglia dello sposo" }, guests: [{ n: ["Βασίλης Κ.", "Vasilis K."] }, { n: ["Άννα Κ.", "Anna K."], diet: "nuts" }, { n: ["Πέτρος", "Petros"] }, { n: ["Δέσποινα", "Despina"] }, { n: ["Γιαγιά Ευτυχία", "Grandma Eftychia"] }] },
      { name: { el: "Τραπέζι 3 — Φίλοι από τη Νάξο", en: "Table 3 — Naxos friends", it: "Tavolo 3 — Amici di Naxos" }, guests: [{ n: ["Δήμητρα", "Dimitra"], diet: "vegan" }, { n: ["Στέλιος", "Stelios"] }, { n: ["Ιωάννα", "Ioanna"] }, { n: ["Μάρκος", "Markos"] }, { n: ["Χαρά", "Chara"], diet: "veg" }, { n: ["Λευτέρης", "Lefteris"] }] },
      { name: { el: "Τραπέζι 4 — Φίλοι από το εξωτερικό", en: "Table 4 — Friends from abroad", it: "Tavolo 4 — Amici dall'estero" }, guests: [{ n: ["Giulia", "Giulia"] }, { n: ["Marco", "Marco"], diet: "gf" }, { n: ["Emma", "Emma"], diet: "vegan" }, { n: ["James", "James"] }] },
    ],
    wishes: [
      { author: ["Κατερίνα", "Katerina"], text: { el: "Από εκείνο το καράβι ήξερα ότι θα φτάσουμε εδώ. Σας αγαπώ — ετοιμάζομαι για χορό μέχρι το πρωί!", en: "I knew on that ferry we would end up here. Love you both — ready to dance till morning!", it: "Lo sapevo da quel traghetto che saremmo arrivati qui. Vi voglio bene — pronta a ballare fino al mattino!" } },
      { author: ["Giulia & Marco", "Giulia & Marco"], text: { el: "Ερχόμαστε από τη Ρώμη με μεγάλη χαρά! Ευχόμαστε μια ζωή γεμάτη ηλιοβασιλέματα.", en: "Flying in from Rome with so much joy! Wishing you a life full of sunsets.", it: "Arriviamo da Roma con tanta gioia! Vi auguriamo una vita piena di tramonti." } },
      { author: ["Θεία Ρούλα", "Aunt Roula"], text: { el: "Να ζήσετε, παιδιά μου, και να γεράσετε μαζί με υγεία και αγάπη!", en: "Long life, my dears — grow old together in health and love!", it: "Lunga vita, ragazzi miei — invecchiate insieme in salute e amore!" } },
    ],
  },
  athens: {
    slug: "athens",
    couple: { el: "Δανάη & Στέφανος", en: "Danai & Stefanos", it: "Danai & Stefanos" },
    eyebrow: { el: "Γάμος & δεξίωση στην Αθήνα", en: "Wedding & reception in Athens", it: "Matrimonio e ricevimento ad Atene" },
    tagline: { el: "Ένα βράδυ στην καρδιά της Αθήνας, με την Ακρόπολη φωτισμένη να μας κάνει παρέα.", en: "An evening in the heart of Athens, with the lit-up Acropolis keeping us company.", it: "Una sera nel cuore di Atene, con l'Acropoli illuminata a farci compagnia." },
    story: { el: "Πρώτο ραντεβού: ένα παγωτό στο Θησείο που κράτησε μέχρι τις δύο τα ξημερώματα. Δέκα χρόνια μετά, γυρνάμε στη γειτονιά μας για να το γιορτάσουμε μαζί σας.", en: "First date: an ice cream in Thissio that lasted until 2 a.m. Ten years later, we're back in our neighbourhood to celebrate with you.", it: "Primo appuntamento: un gelato a Thissio durato fino alle due di notte. Dieci anni dopo torniamo nel nostro quartiere per festeggiare con voi." },
    dateLabel: { el: "Σάββατο, 25 Σεπτεμβρίου 2027 · 19:00", en: "Saturday, 25 September 2027 · 19:00", it: "Sabato 25 settembre 2027 · 19:00" },
    placeLabel: { el: "Κολωνάκι & Θησείο, Αθήνα", en: "Kolonaki & Thissio, Athens", it: "Kolonaki e Thissio, Atene" },
    rsvpBy: { el: "Παρακαλούμε απαντήστε έως 1 Σεπτεμβρίου 2027", en: "Kindly reply by 1 September 2027", it: "Vi preghiamo di rispondere entro il 1° settembre 2027" },
    start: "2027-09-25T16:00:00Z",
    end: "2027-09-25T23:00:00Z",
    invited: 220,
    confirmed: 164,
    hashtag: "#DanaiStefanosAthens",
    schedule: [
      { time: "19:00", title: { el: "Τελετή", en: "Ceremony", it: "Cerimonia" }, note: { el: "Ιερός Ναός Αγίου Διονυσίου Αρεοπαγίτου", en: "Church of St Dionysios the Areopagite", it: "Chiesa di San Dionigi l'Areopagita" } },
      { time: "20:15", title: { el: "Υποδοχή & κοκτέιλ", en: "Welcome cocktails", it: "Cocktail di benvenuto" }, note: { el: "Ταράτσα με θέα την Ακρόπολη", en: "Rooftop with Acropolis view", it: "Terrazza con vista sull'Acropoli" } },
      { time: "21:30", title: { el: "Δείπνο", en: "Dinner", it: "Cena" }, note: { el: "Μενού τεσσάρων πιάτων", en: "Four-course menu", it: "Menù di quattro portate" } },
      { time: "22:30", title: { el: "Πρώτος χορός & τούρτα", en: "First dance & cake", it: "Primo ballo e torta" }, note: { el: "Ζωντανή μουσική", en: "Live band", it: "Musica dal vivo" } },
      { time: "23:30", title: { el: "Πάρτι", en: "Party", it: "Festa" }, note: { el: "DJ έως τις 03:00", en: "DJ until 03:00", it: "DJ fino alle 03:00" } },
    ],
    places: [
      { label: { el: "Τελετή", en: "Ceremony", it: "Cerimonia" }, name: { el: "Ιερός Ναός Αγίου Διονυσίου Αρεοπαγίτου", en: "Church of St Dionysios the Areopagite", it: "Chiesa di San Dionigi l'Areopagita" }, address: { el: "Σκουφά 43, Κολωνάκι, Αθήνα", en: "43 Skoufa St, Kolonaki, Athens", it: "Via Skoufa 43, Kolonaki, Atene" }, q: "Ιερός Ναός Αγίου Διονυσίου Αρεοπαγίτου Κολωνάκι" },
      { label: { el: "Δεξίωση", en: "Reception", it: "Ricevimento" }, name: { el: "Ταράτσα Αστέρι (δείγμα)", en: "Asteri Rooftop (sample)", it: "Terrazza Asteri (esempio)" }, address: { el: "Θησείο, Αθήνα", en: "Thissio, Athens", it: "Thissio, Atene" }, q: "Thissio Athens" },
    ],
    travel: [
      { title: { el: "Στάθμευση", en: "Parking", it: "Parcheggio" }, text: { el: "Δωρεάν valet parking στη δεξίωση. Για την εκκλησία προτείνουμε το πάρκινγκ στην οδό Σκουφά.", en: "Free valet parking at the reception. For the church we suggest the car park on Skoufa St.", it: "Valet parking gratuito al ricevimento. Per la chiesa consigliamo il parcheggio in via Skoufa." } },
      { title: { el: "Με μετρό", en: "By metro", it: "In metro" }, text: { el: "Στάση «Σύνταγμα» για την εκκλησία και «Θησείο» για τη δεξίωση — 5 λεπτά με τα πόδια.", en: "“Syntagma” station for the church and “Thissio” for the reception — a 5-minute walk.", it: "Fermata “Syntagma” per la chiesa e “Thissio” per il ricevimento — 5 minuti a piedi." } },
      { title: { el: "Για φίλους εκτός Αθήνας", en: "For out-of-town guests", it: "Per gli ospiti da fuori" }, text: { el: "Ειδική τιμή σε ξενοδοχείο στο Σύνταγμα με κωδικό DANAISTEF. Δωρεάν μεταφορά μετά τη δεξίωση.", en: "Special rate at a hotel in Syntagma with code DANAISTEF. Free transfer after the party.", it: "Tariffa speciale in un hotel a Syntagma con il codice DANAISTEF. Navetta gratuita dopo la festa." } },
    ],
    dress: {
      title: { el: "Black tie optional", en: "Black tie optional", it: "Black tie optional" },
      text: { el: "Βραδινό ντύσιμο. Η ταράτσα έχει δροσιά τον Σεπτέμβριο — ένα ελαφρύ σάλι θα σας φανεί χρήσιμο.", en: "Evening attire. The rooftop gets breezy in September — a light wrap will come in handy.", it: "Abito da sera. A settembre in terrazza c'è brezza: uno scialle leggero sarà utile." },
      colors: [
        { name: { el: "Μπλε νύχτας", en: "Midnight navy", it: "Blu notte" }, hex: "#1F2A44" },
        { name: { el: "Σαμπανί", en: "Champagne", it: "Champagne" }, hex: "#E8D6B0" },
        { name: { el: "Χρυσό", en: "Gold", it: "Oro" }, hex: "#C9A24B" },
        { name: { el: "Ιβουάρ", en: "Ivory", it: "Avorio" }, hex: "#FBF7EE" },
      ],
    },
    meals: [
      { el: "Μοσχαρίσιο φιλέτο", en: "Beef fillet", it: "Filetto di manzo" },
      { el: "Λαβράκι με λεμόνι", en: "Sea bass with lemon", it: "Branzino al limone" },
      { el: "Ριζότο μανιταριών (χορτοφαγικό)", en: "Mushroom risotto (vegetarian)", it: "Risotto ai funghi (vegetariano)" },
    ],
    registry: { iban: "GR16 0110 1250 0000 0001 2300 695", iris: "69XX XXX XXX", note: { el: "Αν θέλετε να συμβάλετε στο ταξίδι του μέλιτος:", en: "If you would like to contribute to our honeymoon:", it: "Se desiderate contribuire al nostro viaggio di nozze:" } },
    tables: [
      { name: { el: "Τραπέζι νυφικό", en: "Head table", it: "Tavolo degli sposi" }, guests: [{ n: ["Δανάη", "Danai"] }, { n: ["Στέφανος", "Stefanos"] }, { n: ["Ηλέκτρα (κουμπάρα)", "Ilektra (maid of honour)"] }, { n: ["Κωνσταντίνος (κουμπάρος)", "Konstantinos (best man)"] }] },
      { name: { el: "Τραπέζι 1 — Γονείς & νονοί", en: "Table 1 — Parents & godparents", it: "Tavolo 1 — Genitori e padrini" }, guests: [{ n: ["Ευάγγελος Π.", "Evangelos P."] }, { n: ["Αγγελική Π.", "Angeliki P."], diet: "gf" }, { n: ["Θεόδωρος Μ.", "Theodoros M."] }, { n: ["Ειρήνη Μ.", "Eirini M."] }, { n: ["Νονά Βούλα", "Godmother Voula"] }, { n: ["Νονός Τάκης", "Godfather Takis"] }] },
      { name: { el: "Τραπέζι 2 — Ξαδέρφια", en: "Table 2 — Cousins", it: "Tavolo 2 — Cugini" }, guests: [{ n: ["Μυρτώ", "Myrto"], diet: "vegan" }, { n: ["Άλκης", "Alkis"] }, { n: ["Φαίη", "Faye"] }, { n: ["Νεφέλη (6)", "Nefeli (6)"], diet: "kids" }, { n: ["Ορέστης", "Orestis"], diet: "nuts" }] },
      { name: { el: "Τραπέζι 3 — Συνάδελφοι", en: "Table 3 — Colleagues", it: "Tavolo 3 — Colleghi" }, guests: [{ n: ["Χρήστος", "Christos"] }, { n: ["Βάσω", "Vaso"], diet: "veg" }, { n: ["Παναγιώτης", "Panagiotis"] }, { n: ["Ζωή", "Zoi"] }, { n: ["Τάσος", "Tasos"] }, { n: ["Λίνα", "Lina"], diet: "gf" }] },
      { name: { el: "Τραπέζι 4 — Φίλοι από τη σχολή", en: "Table 4 — University friends", it: "Tavolo 4 — Amici dell'università" }, guests: [{ n: ["Άλεξ", "Alex"] }, { n: ["Ρένα", "Rena"], diet: "veg" }, { n: ["Μιχάλης", "Michalis"] }, { n: ["Σταυρούλα", "Stavroula"] }] },
    ],
    wishes: [
      { author: ["Ηλέκτρα", "Ilektra"], text: { el: "Από το παγωτό στο Θησείο μέχρι την ταράτσα με θέα την Ακρόπολη — η πιο ωραία ιστορία που ξέρω!", en: "From that ice cream in Thissio to a rooftop facing the Acropolis — the loveliest story I know!", it: "Da quel gelato a Thissio alla terrazza davanti all'Acropoli — la storia più bella che conosca!" } },
      { author: ["Νονά Βούλα", "Godmother Voula"], text: { el: "Να ζήσετε, να ευτυχίσετε και να μας φέρετε γρήγορα και βαφτίσια!", en: "Long life and happiness — and may a christening follow soon!", it: "Lunga vita e felicità — e che arrivi presto anche un battesimo!" } },
      { author: ["Χρήστος & Βάσω", "Christos & Vaso"], text: { el: "Ανυπομονούμε! Η πίστα σάς περιμένει. Συγχαρητήρια!", en: "Can't wait! The dance floor is ready for you. Congratulations!", it: "Non vediamo l'ora! La pista vi aspetta. Congratulazioni!" } },
    ],
  },
};

export const DIET_LABEL: Record<Diet, L> = {
  veg: { el: "Χορτοφαγικό", en: "Vegetarian", it: "Vegetariano" },
  vegan: { el: "Vegan", en: "Vegan", it: "Vegano" },
  gf: { el: "Χωρίς γλουτένη", en: "Gluten-free", it: "Senza glutine" },
  kids: { el: "Παιδικό μενού", en: "Kids' menu", it: "Menù bambini" },
  nuts: { el: "Αλλεργία σε ξηρούς καρπούς", en: "Nut allergy", it: "Allergia alla frutta secca" },
};
export const DIET_ICON: Record<Diet, string> = { veg: "🥗", vegan: "🌱", gf: "🌾", kids: "🧒", nuts: "🥜" };
export const DIETS: Diet[] = ["veg", "vegan", "gf", "nuts", "kids"];

/** Google Calendar link for a demo invitation. */
export function demoCalendarUrl(d: DemoInvitation, lang: Lang) {
  const f = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: d.couple[lang],
    dates: `${f(d.start)}/${f(d.end)}`,
    location: d.places.map((pl) => pl.name[lang]).join(" / "),
    details: d.dateLabel[lang],
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/** Keyless Google Maps embed URL for a place query. */
export const mapEmbedUrl = (q: string, lang: Lang) =>
  `https://www.google.com/maps?q=${encodeURIComponent(q)}&hl=${lang}&z=15&output=embed`;

export const DEMO_UI = {
  el: {
    bannerShort: "Ζωντανό δείγμα προσκλητηρίου",
    banner: "Ζωντανό δείγμα προσκλητηρίου Kalesma — όλα όσα βλέπετε τα φτιάχνετε και εσείς σε λίγα λεπτά.",
    create: "Φτιάξτε το δικό σας",
    createFree: "Φτιάξτε το δικό σας δωρεάν",
    rsvpCta: "Απαντήστε στην πρόσκληση",
    countdown: "Αντίστροφη μέτρηση", days: "Ημέρες", hours: "Ώρες", minutes: "Λεπτά", seconds: "Δευτ.",
    story: "Η ιστορία μας", program: "Το πρόγραμμα της ημέρας", where: "Πού θα βρεθούμε", directions: "Οδηγίες",
    travel: "Χρήσιμες πληροφορίες", dress: "Ενδυμασία",
    rsvp: "Θα έρθετε;", yes: "Θα έρθω με χαρά", no: "Δυστυχώς δεν θα μπορέσω",
    name: "Ονοματεπώνυμο", namePh: "π.χ. Μαρία Παπαδοπούλου", nameReq: "Γράψτε το όνομά σας",
    party: "Πόσα άτομα συνολικά (μαζί με εσάς);", meal: "Επιλογή κυρίως πιάτου", diet: "Διατροφικές ανάγκες ή αλλεργίες",
    song: "Ένα τραγούδι που θέλετε να ακουστεί", songPh: "π.χ. Χάρις Αλεξίου — Η Άνοιξη",
    send: "Αποστολή απάντησης",
    previewNote: "Δείγμα: η απάντησή σας δεν αποθηκεύεται και δεν στέλνεται πουθενά.",
    thanksYes: "Ευχαριστούμε! Ανυπομονούμε να σας δούμε.", thanksNo: "Ευχαριστούμε που μας ενημερώσατε. Θα σας σκεφτόμαστε!",
    seatYou: "Στο πραγματικό σας προσκλητήριο, το ζευγάρι σάς βάζει σε τραπέζι με ένα άγγιγμα — δείτε το πλάνο παρακάτω.",
    calendar: "Προσθήκη στο Google Calendar", change: "Αλλαγή απάντησης",
    registry: "Λίστα γάμου", copy: "Αντιγραφή", copied: "Αντιγράφηκε", registryNote: "Ο λογαριασμός εμφανίζεται μόνο σε όσους απαντήσουν «Θα έρθω» (στοιχεία δείγματος).",
    coupleView: "Τι βλέπει το ζευγάρι αυτή τη στιγμή", confirmedLbl: "επιβεβαιώσεις", pendingLbl: "εκκρεμούν", declinedLbl: "δεν έρχονται", dietsLbl: "ειδικά γεύματα",
    seating: "Πλάνο τραπεζιών (δείγμα)", seatingHint: "Πατήστε ένα τραπέζι για να δείτε ποιοι κάθονται εκεί και τις διατροφικές τους ανάγκες.",
    guestsCount: "άτομα", catering: "Σύνοψη για το catering",
    guestbook: "Βιβλίο ευχών", guestbookHint: "Οι καλεσμένοι αφήνουν ευχές και φωτογραφίες σκανάροντας ένα QR στο τραπέζι.",
    wishName: "Το όνομά σας", wishText: "Η ευχή σας", wishSend: "Αφήστε ευχή", wishNote: "Δείγμα: η ευχή εμφανίζεται μόνο σε εσάς και δεν αποθηκεύεται.", wishReq: "Συμπληρώστε όνομα και ευχή",
    finalTitle: "Θέλετε ένα τέτοιο προσκλητήριο για τη δική σας μέρα;",
    finalText: "Προσκλητήριο, RSVP με διατροφικές ανάγκες, χάρτες, πλάνο τραπεζιών, λίστα γάμου και βιβλίο ευχών — όλα σε ένα σύνδεσμο που στέλνετε με WhatsApp ή email.",
    finalPoints: ["Ξεκινάτε δωρεάν έως 40 καλεσμένους", "Χωρίς πιστωτική κάρτα", "Ελληνικά, αγγλικά και ιταλικά"],
    other: "Δείτε και το άλλο δείγμα", allDemos: "Όλα τα δείγματα",
  },
  en: {
    bannerShort: "Live invitation sample",
    banner: "Live Kalesma invitation sample — you can build everything you see in a few minutes.",
    create: "Create your own",
    createFree: "Create your own for free",
    rsvpCta: "Reply to the invitation",
    countdown: "Countdown", days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Sec",
    story: "Our story", program: "The day's programme", where: "Where we'll be", directions: "Directions",
    travel: "Good to know", dress: "Dress code",
    rsvp: "Will you join us?", yes: "Joyfully accept", no: "Regretfully decline",
    name: "Full name", namePh: "e.g. Maria Papadopoulou", nameReq: "Please enter your name",
    party: "How many people in total (including you)?", meal: "Main course choice", diet: "Dietary needs or allergies",
    song: "A song you'd love to hear", songPh: "e.g. ABBA — Dancing Queen",
    send: "Send reply",
    previewNote: "Sample: your reply is not saved or sent anywhere.",
    thanksYes: "Thank you! We can't wait to see you.", thanksNo: "Thank you for letting us know. We'll be thinking of you!",
    seatYou: "In your real invitation, the couple seats guests with one tap — see the seating plan below.",
    calendar: "Add to Google Calendar", change: "Change reply",
    registry: "Wedding gift", copy: "Copy", copied: "Copied", registryNote: "Bank details are shown only to guests who accept (sample details).",
    coupleView: "What the couple sees right now", confirmedLbl: "confirmed", pendingLbl: "pending", declinedLbl: "declined", dietsLbl: "special meals",
    seating: "Seating plan (sample)", seatingHint: "Tap a table to see who sits there and their dietary needs.",
    guestsCount: "guests", catering: "Catering summary",
    guestbook: "Guestbook", guestbookHint: "Guests leave wishes and photos by scanning a QR code on their table.",
    wishName: "Your name", wishText: "Your wish", wishSend: "Leave a wish", wishNote: "Sample: your wish is shown only to you and is not saved.", wishReq: "Please add your name and a wish",
    finalTitle: "Want an invitation like this for your own day?",
    finalText: "Invitation, RSVP with dietary needs, maps, seating plan, gift registry and guestbook — all in one link you share by WhatsApp or email.",
    finalPoints: ["Start free for up to 40 guests", "No credit card", "Greek, English and Italian"],
    other: "See the other sample", allDemos: "All samples",
  },
  it: {
    bannerShort: "Esempio di invito dal vivo",
    banner: "Esempio dal vivo di invito Kalesma — tutto ciò che vedete potete crearlo in pochi minuti.",
    create: "Crea il tuo",
    createFree: "Crea il tuo gratis",
    rsvpCta: "Rispondi all'invito",
    countdown: "Conto alla rovescia", days: "Giorni", hours: "Ore", minutes: "Minuti", seconds: "Sec",
    story: "La nostra storia", program: "Il programma della giornata", where: "Dove ci troveremo", directions: "Indicazioni",
    travel: "Informazioni utili", dress: "Dress code",
    rsvp: "Sarete dei nostri?", yes: "Ci sarò con gioia", no: "Purtroppo non potrò",
    name: "Nome e cognome", namePh: "es. Maria Rossi", nameReq: "Inserisci il tuo nome",
    party: "Quante persone in totale (te compreso/a)?", meal: "Scelta del secondo", diet: "Esigenze alimentari o allergie",
    song: "Una canzone che vorresti ascoltare", songPh: "es. Laura Pausini — La solitudine",
    send: "Invia risposta",
    previewNote: "Esempio: la tua risposta non viene salvata né inviata.",
    thanksYes: "Grazie! Non vediamo l'ora di vederti.", thanksNo: "Grazie per avercelo detto. Ti penseremo!",
    seatYou: "Nel vostro invito reale, gli sposi assegnano i tavoli con un tocco — guarda la disposizione qui sotto.",
    calendar: "Aggiungi a Google Calendar", change: "Modifica risposta",
    registry: "Lista nozze", copy: "Copia", copied: "Copiato", registryNote: "I dati bancari sono visibili solo a chi conferma (dati di esempio).",
    coupleView: "Cosa vedono gli sposi in questo momento", confirmedLbl: "confermati", pendingLbl: "in attesa", declinedLbl: "non vengono", dietsLbl: "pasti speciali",
    seating: "Disposizione tavoli (esempio)", seatingHint: "Tocca un tavolo per vedere chi siede lì e le esigenze alimentari.",
    guestsCount: "ospiti", catering: "Riepilogo per il catering",
    guestbook: "Libro degli auguri", guestbookHint: "Gli ospiti lasciano auguri e foto scansionando un QR sul tavolo.",
    wishName: "Il tuo nome", wishText: "Il tuo augurio", wishSend: "Lascia un augurio", wishNote: "Esempio: l'augurio è visibile solo a te e non viene salvato.", wishReq: "Inserisci nome e augurio",
    finalTitle: "Volete un invito così per il vostro giorno?",
    finalText: "Invito, RSVP con esigenze alimentari, mappe, disposizione tavoli, lista nozze e libro degli auguri — tutto in un link da inviare via WhatsApp o email.",
    finalPoints: ["Inizi gratis fino a 40 ospiti", "Nessuna carta di credito", "Greco, inglese e italiano"],
    other: "Guarda l'altro esempio", allDemos: "Tutti gli esempi",
  },
} as const;

export const DEMO_INDEX_COPY: Record<Lang, { eyebrow: string; title: string; subtitle: string; open: string; classic: string; classicText: string }> = {
  el: { eyebrow: "Ζωντανά δείγματα", title: "Δείτε πώς θα είναι το προσκλητήριό σας", subtitle: "Δύο ολοκληρωμένα προσκλητήρια με RSVP, χάρτες, πλάνο τραπεζιών και βιβλίο ευχών. Δοκιμάστε τα όπως θα τα έβλεπε ένας καλεσμένος.", open: "Άνοιγμα δείγματος", classic: "Κλασικό δείγμα", classicText: "Δείτε και το απλό προσκλητήριο Μαρία & Νίκος." },
  en: { eyebrow: "Live samples", title: "See what your invitation will look like", subtitle: "Two complete invitations with RSVP, maps, seating plan and guestbook. Try them exactly as a guest would.", open: "Open sample", classic: "Classic sample", classicText: "Also see the simple Maria & Nikos invitation." },
  it: { eyebrow: "Esempi dal vivo", title: "Guarda come sarà il vostro invito", subtitle: "Due inviti completi con RSVP, mappe, disposizione tavoli e libro degli auguri. Provateli come farebbe un ospite.", open: "Apri l'esempio", classic: "Esempio classico", classicText: "Guarda anche l'invito semplice di Maria & Nikos." },
};
