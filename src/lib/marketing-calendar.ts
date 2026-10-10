/**
 * Two-week social content calendar for Kalesma (TikTok + Instagram).
 *
 * Browser-safe module: plain data only, no server imports. It is rendered in
 * the admin panel so the owner can copy each post straight into the app.
 * Instagram and Facebook have no connector, so every post is published by hand
 * from this text — nothing here is auto-posted.
 */

export type PostText = {
  /** First line of the video / first line of the caption — the hook. */
  hook: string;
  /** Ready-to-paste caption. */
  caption: string;
  hashtags: string[];
};

export type MarketingPost = {
  id: string;
  /** Day number inside the two-week run, 1-14. */
  day: number;
  platform: "TikTok" | "Instagram" | "TikTok + Instagram";
  /** Short internal label of the topic. */
  topic: { el: string; en: string };
  /** What to record — the shot list. */
  film: { el: string; en: string };
  el: PostText;
  en: PostText;
};

export const MARKETING_POSTS: MarketingPost[] = [
  {
    id: "d01",
    day: 1,
    platform: "TikTok",
    topic: { el: "Σταμάτα τα χάρτινα προσκλητήρια", en: "Stop the paper invites" },
    film: {
      el: "Οθόνη κινητού: άνοιξε το Kalesma, γράψε το όνομα ενός ζευγαριού, δείξε το προσκλητήριο που δημιουργείται. Κλείσε με το QR πάνω στο τραπέζι.",
      en: "Phone screen: open Kalesma, type a couple's name, show the invitation being created. End on the QR code on a table.",
    },
    el: {
      hook: "Παντρεύεσαι το 2026; Σταμάτα να στέλνεις 150 χάρτινα προσκλητήρια.",
      caption:
        "Φτιάξαμε το Kalesma — την πλατφόρμα που τα κάνει όλα: προσκλητήριο με QR, RSVP από το κινητό, λίστα καλεσμένων, πλάνο τραπεζιών και ψηφιακό βιβλίο ευχών. Ξεκίνα δωρεάν, χωρίς κάρτα.",
      hashtags: ["#γαμος", "#νυφη", "#προσκλητηρια", "#γαμος2026", "#kalesma"],
    },
    en: {
      hook: "Getting married in 2026? Stop sending 150 paper invites.",
      caption:
        "We built Kalesma — the platform that does it all: invitation with QR, RSVP from a phone, guest list, seating chart and a digital wish book. Start free, no card needed.",
      hashtags: ["#wedding", "#bride", "#weddinginvitations", "#wedding2026", "#kalesma"],
    },
  },
  {
    id: "d02",
    day: 2,
    platform: "Instagram",
    topic: { el: "5 πράγματα που ξεχνάνε τα ζευγάρια", en: "5 things couples forget" },
    film: {
      el: "Carousel 5 διαφανειών: μία πρόταση σε κάθε λάθος, και στην τελευταία το «Ξεκίνα δωρεάν». Ήρεμο φόντο, μεγάλη γραμματοσειρά.",
      en: "Carousel of 5 slides: one line per mistake, and on the last one 'Start free'. Calm background, large type.",
    },
    el: {
      hook: "5 πράγματα που ξεχνάνε όλα τα ζευγάρια — και κοστίζουν.",
      caption:
        "1) Δεν κλείνουν νωρίς τη φωτογράφιση. 2) Ξεχνούν τις διατροφικές προτιμήσεις των καλεσμένων. 3) Φτιάχνουν το πλάνο τραπεζιών την τελευταία στιγμή. 4) Δεν έχουν plan B για τη βροχή. 5) Ξεχνούν να πουν ευχαριστώ. Το Kalesma τα μαζεύει όλα σε μία οθόνη.",
      hashtags: ["#γαμος", "#οργανωσηγαμου", "#συμβουλες", "#kalesma"],
    },
    en: {
      hook: "5 things every couple forgets — and they cost you.",
      caption:
        "1) Booking the photographer late. 2) Missing guests' dietary needs. 3) Making the seating chart at the last minute. 4) No rain plan. 5) Forgetting to say thank you. Kalesma keeps all of it on one screen.",
      hashtags: ["#weddingplanning", "#weddingtips", "#brideandgroom", "#kalesma"],
    },
  },
  {
    id: "d03",
    day: 3,
    platform: "TikTok",
    topic: { el: "RSVP ζωντανά", en: "Live RSVP" },
    film: {
      el: "Δείξε τη λίστα καλεσμένων με τα «ναι/όχι» να αλλάζουν ζωντανά. Κάνε κλικ σε έναν καλεσμένο: συνοδός, παιδιά, αλλεργίες.",
      en: "Show the guest list with yes/no changing live. Click one guest: plus-one, kids, allergies.",
    },
    el: {
      hook: "Δες ποιοι έρχονται, ποιοι όχι και ποιος φέρνει συνοδό — χωρίς ένα τηλεφώνημα.",
      caption:
        "Κάθε καλεσμένος παίρνει το δικό του ιδιωτικό link. Απαντά σε 20 δευτερόλεπτα, με αλλεργίες και παιδιά. Εσύ βλέπεις τη λίστα να ενημερώνεται μόνη της.",
      hashtags: ["#γαμος", "#rsvp", "#καλεσμενοι", "#kalesma"],
    },
    en: {
      hook: "See who is coming, who isn't and who brings a plus-one — without one phone call.",
      caption:
        "Every guest gets their own private link. They answer in 20 seconds, with allergies and kids. Your list updates itself.",
      hashtags: ["#wedding", "#rsvp", "#guestlist", "#kalesma"],
    },
  },
  {
    id: "d04",
    day: 4,
    platform: "Instagram",
    topic: { el: "Ψηφιακό βιβλίο ευχών", en: "Digital wish book" },
    film: {
      el: "QR σε τραπεζομάντηλο → το κινητό ανοίγει τη φόρμα → ο καλεσμένος ανεβάζει φωτογραφία και ευχή. Δείξε τη συλλογή στο τέλος.",
      en: "QR on a table card → phone opens the form → guest uploads a photo and a wish. End on the collection.",
    },
    el: {
      hook: "Ένα QR στο τραπέζι, και οι καλεσμένοι αφήνουν ευχές και φωτογραφίες.",
      caption:
        "Το ψηφιακό βιβλίο ευχών κρατάει όλα όσα χάνονται σε ένα χάρτινο βιβλίο: ευχές, φωτογραφίες από το κινητό, ακόμη και από όσους δεν ήρθαν. Μετά τον γάμο μένει δικό σας.",
      hashtags: ["#γαμος", "#βιβλίοευχών", "#αναμνήσεις", "#kalesma"],
    },
    en: {
      hook: "One QR on the table, and guests leave wishes and photos.",
      caption:
        "The digital wish book keeps everything a paper book would lose: wishes, photos from phones, even from people who couldn't come. After the wedding it stays yours.",
      hashtags: ["#wedding", "#guestbook", "#weddingmemories", "#kalesma"],
    },
  },
  {
    id: "d05",
    day: 5,
    platform: "TikTok",
    topic: { el: "Πλάνο τραπεζιών", en: "Seating chart" },
    film: {
      el: "Οθόνη: σύρε ένα όνομα σε άλλο τραπέζι. Δείξε μια αλλεργία σημειωμένη με χρώμα. Κλείσε με το «Έτοιμο».",
      en: "Screen: drag a name onto another table. Show an allergy highlighted in colour. End on 'Done'.",
    },
    el: {
      hook: "Ο θείος που τσακώθηκε με τον κουμπάρο; Τον έβαλες σε άλλο τραπέζι σε 3 δευτερόλεπτα.",
      caption:
        "Σύρε τα ονόματα, βάλε χρώμα σε κάθε αλλεργία, και το πλάνο τραπεζιών φτιάχνεται μόνο του. Ο χώρος το παίρνει μαζί με τη λίστα διατροφής.",
      hashtags: ["#γαμος", "#πλανοτραπεζιών", "#οργανωση", "#kalesma"],
    },
    en: {
      hook: "The uncle who fell out with the best man? Move his table in three seconds.",
      caption:
        "Drag names, colour the allergies, and the seating chart builds itself. The venue gets it together with the dietary report.",
      hashtags: ["#wedding", "#seatingchart", "#weddingplanning", "#kalesma"],
    },
  },
  {
    id: "d06",
    day: 6,
    platform: "Instagram",
    topic: { el: "Πρόσκληση σε επαγγελματίες", en: "Call for professionals" },
    film: {
      el: "Γρήγορα πλάνα από 3 κατηγορίες (ζαχαροπλαστείο, στολισμός, φωτογράφος) και η φόρμα αίτησης. Τέλος: «Δωρεάν για τους πρώτους».",
      en: "Quick shots from 3 categories (bakery, florals, photographer) plus the application form. End with 'Free for the first ones'.",
    },
    el: {
      hook: "Είσαι επαγγελματίας γάμου; Οι πρώτοι μπαίνουν δωρεάν.",
      caption:
        "Προφίλ στον κατάλογο Kalesma, αιτήματα ζευγαριών που περνούν από την ομάδα μας, και κανένα στοιχείο του ζευγαριού πριν από επιβεβαιωμένη κράτηση. 5% μόνο όταν γίνει η κράτηση.",
      hashtags: ["#επαγγελματιες", "#γαμος", "#συνεργατες", "#kalesma"],
    },
    en: {
      hook: "Wedding professional? The first ones join free.",
      caption:
        "A listing in the Kalesma directory, couple requests handled by our team, and no couple contact details until a booking is confirmed. 5% only when the booking happens.",
      hashtags: ["#weddingpro", "#weddingvendors", "#weddingbusiness", "#kalesma"],
    },
  },
  {
    id: "d07",
    day: 7,
    platform: "TikTok",
    topic: { el: "Ψηφιακά προσκλητήρια βάπτισης", en: "Christening invitations" },
    film: {
      el: "Λευκό φόντο, λαμπάδα, γλυκά. Άνοιξε το προσκλητήριο βάπτισης και δείξε RSVP και λίστα καλεσμένων.",
      en: "White background, candle, sweets. Open the christening invitation and show RSVP and the guest list.",
    },
    el: {
      hook: "Βάπτιση τον Ιούνιο; Το προσκλητήριο πάει σε 40 συγγενείς με ένα link.",
      caption:
        "Ψηφιακό προσκλητήριο βάπτισης με RSVP, αλλεργίες των παιδιών, λίστα καλεσμένων και βιβλίο ευχών. Χωρίς εκτυπωτή, χωρίς φακέλους.",
      hashtags: ["#βαπτιση", "#βαπτισινα", "#προσκλητηρια", "#kalesma"],
    },
    en: {
      hook: "Christening in June? One link reaches 40 relatives.",
      caption:
        "A digital christening invitation with RSVP, children's allergies, guest list and wish book. No printer, no envelopes.",
      hashtags: ["#christening", "#baptism", "#invitation", "#kalesma"],
    },
  },
  {
    id: "d08",
    day: 8,
    platform: "Instagram",
    topic: { el: "Λίστα γάμου με IBAN/IRIS", en: "Gift registry with IBAN/IRIS" },
    film: {
      el: "Οθόνη RSVP: ο καλεσμένος πατά «Ναι» και εμφανίζεται η λίστα γάμου με κουμπί αντιγραφής IBAN. Τέλος: «Μόνο σε όσους έρχονται».",
      en: "RSVP screen: the guest taps 'Yes' and the registry appears with a copy-IBAN button. End with 'Only for those attending'.",
    },
    el: {
      hook: "Αντί για άλλο δώρο, ένα IRIS στον λογαριασμό σας — μόνο σε όσους έρχονται.",
      caption:
        "Η λίστα γάμου εμφανίζεται στον καλεσμένο μόνο αφού απαντήσει «ναι». Τα τραπεζικά σας στοιχεία δεν φαίνονται σε όσους δεν έρχονται.",
      hashtags: ["#γαμος", "#λισταγαμου", "#δωρα", "#kalesma"],
    },
    en: {
      hook: "Instead of another toaster: an IRIS to your account — only for those attending.",
      caption:
        "The gift registry appears only after a guest answers 'yes'. Your bank details are never shown to people who aren't coming.",
      hashtags: ["#wedding", "#giftregistry", "#weddinggifts", "#kalesma"],
    },
  },
  {
    id: "d09",
    day: 9,
    platform: "TikTok",
    topic: { el: "Πρόγραμμα ημέρας", en: "Day-of timeline" },
    film: {
      el: "Οθόνη: το πρόγραμμα της ημέρας με τις ώρες. Δείξε την ειδοποίηση «Έφτασε ο φωτογράφος» και τη λίστα check-in στην είσοδο.",
      en: "Screen: the day-of timeline with times. Show the 'photographer arrived' alert and the check-in list at the door.",
    },
    el: {
      hook: "Την ημέρα του γάμου κανείς δεν ρωτάει «τι ώρα είναι το τραγούδι;»",
      caption:
        "Το πρόγραμμα της ημέρας, η λίστα check-in στην είσοδο και η λίστα μουσικής του DJ — όλα στην ίδια οθόνη, από το κινητό σου.",
      hashtags: ["#γαμος", "#πρόγραμμα", "#dayof", "#kalesma"],
    },
    en: {
      hook: "On the wedding day nobody asks 'what time is the first dance?'",
      caption:
        "The day-of timeline, the door check-in list and the DJ music list — all on one screen, from your phone.",
      hashtags: ["#wedding", "#weddingtimeline", "#dayof", "#kalesma"],
    },
  },
  {
    id: "d10",
    day: 10,
    platform: "Instagram",
    topic: { el: "Ξενοδοχεία και μεταφορά", en: "Hotels and shuttle" },
    film: {
      el: "Χάρτης με 3 προτάσεις ξενοδοχείων, κωδικός έκπτωσης και ώρα αναχώρησης του λεωφορείου. Καθαρό layout.",
      en: "Map with 3 hotel suggestions, a discount code and the shuttle departure time. Clean layout.",
    },
    el: {
      hook: "Οι καλεσμένοι που έρχονται απ' έξω ρωτάνε πάντα: πού μένω, πώς πάω, πότε γυρίζω;",
      caption:
        "Στη σελίδα RSVP βλέπουν τα ξενοδοχεία που έχεις διαλέξει, τον κωδικό έκπτωσης και το πρόγραμμα της μεταφοράς. Μία απάντηση για όλους.",
      hashtags: ["#γαμος", "#καλεσμενοι", "#ξενοδοχεια", "#kalesma"],
    },
    en: {
      hook: "Guests travelling in always ask: where do I sleep, how do I get there, when do I leave?",
      caption:
        "On the RSVP page they see the hotels you chose, the discount code and the shuttle schedule. One answer for everyone.",
      hashtags: ["#wedding", "#weddingguests", "#weddingweekend", "#kalesma"],
    },
  },
  {
    id: "d11",
    day: 11,
    platform: "TikTok",
    topic: { el: "Ευχαριστήρια μετά τον γάμο", en: "Thank-you notes after" },
    film: {
      el: "Οθόνη: λίστα καλεσμένων με όσους δεν έχουν ευχαριστηθεί. Κλικ, έτοιμο μήνυμα, αντιγραφή. Τέλος: «Δύο λεπτά, όλοι».",
      en: "Screen: guest list with those not thanked yet. Click, message ready, copy. End with 'Two minutes, everyone'.",
    },
    el: {
      hook: "Το πιο ξεχασμένο κομμάτι του γάμου: τα ευχαριστώ.",
      caption:
        "Τσεκάρεις ποιους έχεις ευχαριστήσει, και για κάθε καλεσμένο βγαίνει έτοιμο μήνυμα με το όνομά του. Αντιγραφή, αποστολή, τέλος.",
      hashtags: ["#γαμος", "#ευχαριστω", "#καλεσμενοι", "#kalesma"],
    },
    en: {
      hook: "The most forgotten part of a wedding: the thank-yous.",
      caption:
        "Tick who you have thanked, and every guest gets a ready message with their name. Copy, send, done.",
      hashtags: ["#wedding", "#thankyou", "#weddingguests", "#kalesma"],
    },
  },
  {
    id: "d12",
    day: 12,
    platform: "Instagram",
    topic: { el: "Παιδικά πάρτι και celebrations", en: "Kids parties and celebrations" },
    film: {
      el: "Χρώματα, balloons, τούρτα. Δείξε το προσκλητήριο παιδικού πάρτι με RSVP και αλλεργίες.",
      en: "Colours, balloons, cake. Show the kids-party invitation with RSVP and allergies.",
    },
    el: {
      hook: "Πρώτα γενέθλια; Το RSVP μαζεύει τις αλλεργίες πριν το κεράσμα.",
      caption:
        "Ψηφιακό προσκλητήριο για πάρτι, με RSVP, αλλεργίες, λίστα καλεσμένων και βιβλίο ευχών. Το ίδιο εργαλείο, άλλο event.",
      hashtags: ["#παιδικο", "#γενεθλια", "#rsvp", "#kalesma"],
    },
    en: {
      hook: "First birthday? The RSVP collects allergies before the cake.",
      caption:
        "A digital party invitation with RSVP, allergies, guest list and wish book. Same tool, different event.",
      hashtags: ["#kidsbirthday", "#birthdayparty", "#rsvp", "#kalesma"],
    },
  },
  {
    id: "d13",
    day: 13,
    platform: "TikTok",
    topic: { el: "Λίστα μουσικής για τον DJ", en: "DJ music list" },
    film: {
      el: "Οθόνη: λίστα «Να παιχτεί» και λίστα «Όχι». Δείξε ένα τραγούδι που μπαίνει στη λίστα του DJ με ένα κλικ.",
      en: "Screen: the 'Play' list and the 'Do NOT play' list. Show a song added to the DJ list with one click.",
    },
    el: {
      hook: "Το τραγούδι που δεν θέλετε να παιχτεί; Πείτε το τώρα, όχι τη στιγμή που θα ακουστεί.",
      caption:
        "Οι καλεσμένοι στέλνουν requests, εσύ κρατάς τη λίστα «να παιχτεί» και τη λίστα «όχι». Ο DJ τα παίρνει όλα μαζί.",
      hashtags: ["#γαμος", "#μουσικη", "#dj", "#kalesma"],
    },
    en: {
      hook: "The song you never want played? Say it now, not when it starts.",
      caption:
        "Guests send requests, you keep the 'play' and 'do NOT play' lists. The DJ gets everything in one place.",
      hashtags: ["#wedding", "#weddingmusic", "#dj", "#kalesma"],
    },
  },
  {
    id: "d14",
    day: 14,
    platform: "TikTok + Instagram",
    topic: { el: "Κλείσιμο: ξεκίνα δωρεάν", en: "Close: start free" },
    film: {
      el: "Γρήγορη αναδρομή των 13 ημερών (3 δευτερόλεπτα το κάθε πλάνο), λογότυπο και στο τέλος «kalesma.online — ξεκίνα δωρεάν».",
      en: "Fast recap of the 13 days (3 seconds per shot), logo, and at the end 'kalesma.online — start free'.",
    },
    el: {
      hook: "Όλη η οργάνωση του γάμου σου, σε μία εφαρμογή. Και ξεκινάει με 0€.",
      caption:
        "Προσκλητήριο, RSVP, καλεσμένοι, τραπέζια, βιβλίο ευχών, λίστα γάμου, πρόγραμμα ημέρας. Δωρεάν start, χωρίς κάρτα → kalesma.online",
      hashtags: ["#γαμος", "#οργανωσηγαμου", "#kalesma", "#γαμος2026"],
    },
    en: {
      hook: "Your whole wedding, in one app. And it starts at €0.",
      caption:
        "Invitation, RSVP, guests, tables, wish book, gift registry, day-of timeline. Free start, no card → kalesma.online",
      hashtags: ["#wedding", "#weddingplanning", "#kalesma", "#wedding2026"],
    },
  },
];
