/**
 * Pre-filled invitation text templates for Wedding, Baptism and Party/Save-the-Date.
 * Placeholders: [Ημερομηνία], [Ώρα], [Τοποθεσία], [Εκκλησία], [Δεξίωση], [Όνομα]
 * These are inserted verbatim into the invitation message field; the user edits them afterwards.
 */

export type TemplateCategory = "wedding" | "baptism" | "party";
export type TemplateTone = "classic" | "modern" | "playful" | "romantic" | "boho" | "elegant" | "rustic" | "fairy" | "pastel" | "tropical";

export interface InvitationTemplate {
  id: string;
  category: TemplateCategory;
  tone: TemplateTone;
  /** Label shown in the picker */
  label: string;
  /** Optional subtitle / style hint */
  sublabel?: string;
  /** Inserted into the invitation message textarea */
  body: string;
  /** Optional heading suggestion (couple can accept or ignore) */
  heading?: string;
}

export const INVITATION_TEMPLATES: InvitationTemplate[] = [
  {
    id: "wedding-yes-said",
    category: "wedding",
    tone: "romantic",
    label: "Το «ναι» ειπώθηκε",
    body: `Τώρα η [Όνομα Α] και ο [Όνομα Β] το γιορτάζουν και σας περιμένουν.`,
  },
  {
    id: "wedding-two-paths",
    category: "wedding",
    tone: "romantic",
    label: "Δύο διαδρομές, ένα κάλεσμα",
    body: `Δύο διαδρομές που συναντήθηκαν και έγιναν ένα κάλεσμα αγάπης — η [Όνομα Α] και ο [Όνομα Β] σας θέλουν κοντά τους.`,
  },
  {
    id: "wedding-joy",
    category: "wedding",
    tone: "classic",
    label: "Με μεγάλη χαρά",
    body: `Με μεγάλη χαρά η [Όνομα Α] και ο [Όνομα Β] σας προσκαλούν να μοιραστείτε τη χαρά του γάμου τους.`,
  },
  {
    id: "wedding-short",
    category: "wedding",
    tone: "modern",
    label: "Σύντομο & απλό",
    body: `[Όνομα Α] & [Όνομα Β]. Παντρευόμαστε και θέλουμε να είστε εκεί.`,
  },
  {
    id: "wedding-memories",
    category: "wedding",
    tone: "elegant",
    label: "Στιγμές που γίνονται αναμνήσεις",
    body: `Εκεί που οι στιγμές γίνονται αναμνήσεις, η [Όνομα Α] και ο [Όνομα Β] ενώνουν τη ζωή τους και σας θέλουν κοντά τους.`,
  },
  {
    id: "wedding-new-life",
    category: "wedding",
    tone: "classic",
    label: "Η αρχή μιας νέας ζωής",
    body: `Η [Όνομα Α] και ο [Όνομα Β] σας καλούν να γιορτάσετε μαζί τους την αρχή μιας νέας ζωής.`,
  },
  // ═══════════════════════════════════════════════════════════════
  //  WEDDING — 10 templates
  // ═══════════════════════════════════════════════════════════════
  {
    id: "wedding-classic",
    category: "wedding",
    tone: "classic",
    label: "Κλασικό & Ρομαντικό",
    sublabel: "Classic Gold",
    heading: "Η αρχή της ζωής μας μαζί",
    body: `Με μεγάλη χαρά σας προσκαλούμε να μοιραστείτε μαζί μας την πιο ξεχωριστή μέρα της ζωής μας — την ένωση των ψυχών μας.

Ο γάμος μας θα πραγματοποιηθεί την [Ημερομηνία] και ώρα [Ώρα] στον [Εκκλησία].

Θα ακολουθήσει δεξίωση στο [Δεξίωση].

Η παρουσία σας θα μας δώσει τεράστια χαρά!`,
  },
  {
    id: "wedding-modern",
    category: "wedding",
    tone: "modern",
    label: "Μοντέρνο & Μινιμαλιστικό",
    sublabel: "Modern Minimal",
    heading: "We are getting married! 💍",
    body: `Ανυπομονούμε να γιορτάσουμε την αγάπη μας μαζί με τους αγαπημένους μας ανθρώπους.

Σας περιμένουμε την [Ημερομηνία] στις [Ώρα] στο [Τοποθεσία].

Παρακαλούμε επιβεβαιώστε την παρουσία σας μέχρι [Ημερομηνία RSVP].`,
  },
  {
    id: "wedding-boho",
    category: "wedding",
    tone: "boho",
    label: "Boho & Earthy",
    sublabel: "Boho Earthy",
    heading: "Γιορτάστε μαζί μας ✨",
    body: `Κάτω από τον ανοιχτό ουρανό, ανάμεσα σε λουλούδια και αγάπη, θα πούμε το «ΝΑΙ» μας.

Σας καλούμε να είστε δίπλα μας στον γάμο μας την [Ημερομηνία] στις [Ώρα].

Τελετή: [Εκκλησία]
Δεξίωση: [Δεξίωση]

Φέρτε τη χαρά σας — εμείς φέρνουμε την αγάπη μας!`,
  },
  {
    id: "wedding-island",
    category: "wedding",
    tone: "tropical",
    label: "Island Summer ☀️",
    sublabel: "Island Summer",
    heading: "Love is in the air 🌊",
    body: `Με ανοιχτές αγκαλιές και γεμάτες καρδιές σας προσκαλούμε να γιορτάσουμε μαζί!

📅 [Ημερομηνία] | ⏰ [Ώρα]
⛪ Τελετή: [Εκκλησία]
🥂 Δεξίωση: [Δεξίωση]

Σας περιμένουμε με λαχτάρα!`,
  },
  {
    id: "wedding-romantic",
    category: "wedding",
    tone: "romantic",
    label: "Vintage Ρομαντικό",
    sublabel: "Vintage Romantic",
    heading: "Δύο ψυχές, μία καρδιά",
    body: `«Η αγάπη είναι η μεγαλύτερη περιπέτεια.»

Με αυτήν στην καρδιά μας, σας προσκαλούμε να γιορτάσουμε μαζί την ένωσή μας.

Ημερομηνία: [Ημερομηνία] | Ώρα: [Ώρα]
Τελετή: [Εκκλησία]
Δεξίωση: [Δεξίωση]

Η παρουσία σας είναι το καλύτερο δώρο.`,
  },
  {
    id: "wedding-royal",
    category: "wedding",
    tone: "elegant",
    label: "Elegant Royal 👑",
    sublabel: "Elegant Royal",
    heading: "Royal Wedding",
    body: `Με αμέριστη χαρά και αγάπη σας προσκαλούμε στην τελετή του γάμου μας.

Η ιερή τελετή θα τελεσθεί την [Ημερομηνία] και ώρα [Ώρα]
στον ιερό ναό [Εκκλησία].

Ακολούθως θα σας παρακαλέσουμε να μας τιμήσετε με την παρουσία σας στη δεξίωση που θα γίνει στο [Δεξίωση].

Με εκτίμηση και αγάπη`,
  },
  {
    id: "wedding-rustic",
    category: "wedding",
    tone: "rustic",
    label: "Rustic & Φύση",
    sublabel: "Rustic Woods",
    heading: "Among the trees 🌿",
    body: `Ανάμεσα σε πράσινο και φύση, θα ενώσουμε τις ζωές μας.

Σας καλούμε θερμά να είστε μαζί μας:
🗓 [Ημερομηνία] στις [Ώρα]
📍 Τελετή: [Εκκλησία]
🍽 Δεξίωση: [Δεξίωση]

Ελάτε να γιορτάσουμε μαζί απλά, ζεστά και αληθινά.`,
  },
  {
    id: "wedding-urban",
    category: "wedding",
    tone: "modern",
    label: "Urban Chic 🌆",
    sublabel: "Urban Chic",
    heading: "Save the date!",
    body: `Μια νέα αρχή ξεκινά — και θέλουμε να είστε εκεί.

Παντρευόμαστε!
[Ημερομηνία] | [Ώρα] | [Τοποθεσία]

Ceremony: [Εκκλησία]
After-party: [Δεξίωση]

RSVP μέχρι [Ημερομηνία RSVP] 🙏`,
  },
  {
    id: "wedding-fairytale",
    category: "wedding",
    tone: "fairy",
    label: "Fairy Tale 🏰",
    sublabel: "Fairy Tale",
    heading: "Και ζήσαν αυτοί καλά… 🧚",
    body: `Μια φορά κι έναν καιρό, δύο άνθρωποι ερωτεύτηκαν…
…και τώρα καλούν τους αγαπημένους τους να ζήσουν μαζί το παραμύθι τους!

Παρακαλούμε ελάτε στον γάμο μας:
✨ [Ημερομηνία] στις [Ώρα]
🏰 Τελετή: [Εκκλησία]
🎉 Δεξίωση: [Δεξίωση]`,
  },
  {
    id: "wedding-simple",
    category: "wedding",
    tone: "modern",
    label: "Simple & Sweet 💛",
    sublabel: "Simple Sweet",
    heading: "Παντρευόμαστε! 💛",
    body: `Παντρευόμαστε και θέλουμε να σας έχουμε κοντά μας!

📅 [Ημερομηνία] στις [Ώρα]
📍 [Τοποθεσία]

Δεξίωση: [Δεξίωση]

Σας περιμένουμε με χαρά! ❤️`,
  },

  // ═══════════════════════════════════════════════════════════════
  //  BAPTISM — 10 templates
  // ═══════════════════════════════════════════════════════════════
  {
    id: "baptism-teddy",
    category: "baptism",
    tone: "pastel",
    label: "Teddy Bear Pastel 🧸",
    sublabel: "Teddy Bear Pastel",
    heading: "Ο μικρός μας πρωταγωνιστής! 🧸",
    body: `Σας περιμένουμε με πολλή αγάπη να γιορτάσουμε μαζί τη βάπτιση του μικρού μας!

Το μυστήριο θα γίνει την [Ημερομηνία] και ώρα [Ώρα] στην εκκλησία [Εκκλησία].

Μετά το μυστήριο, θα ακολουθήσει γιορτή στο [Δεξίωση] για να το γιορτάσουμε όπως πρέπει!`,
  },
  {
    id: "baptism-princess",
    category: "baptism",
    tone: "romantic",
    label: "Princess Pink 👑💗",
    sublabel: "Princess Pink",
    heading: "Η μικρή μας πριγκίπισσα! 👑",
    body: `Με ατελείωτη χαρά και αγάπη σας γνωρίζουμε ότι η κόρη μας θα βαπτιστεί!

🌸 [Ημερομηνία] | ⏰ [Ώρα]
⛪ Εκκλησία: [Εκκλησία]
🎀 Δεξίωση: [Δεξίωση]

Ελάτε να μοιραστείτε μαζί μας αυτή την ξεχωριστή στιγμή!`,
  },
  {
    id: "baptism-sailor",
    category: "baptism",
    tone: "classic",
    label: "Little Sailor ⚓",
    sublabel: "Little Sailor",
    heading: "Ο μικρός μας ναύτης ⚓",
    body: `Με αγάπη και περηφάνια σας προσκαλούμε στη βάπτιση του γιου μας!

Ημερομηνία: [Ημερομηνία] | Ώρα: [Ώρα]
Εκκλησία: [Εκκλησία]
Δεξίωση: [Δεξίωση]

Μας τιμά η παρουσία σας!`,
  },
  {
    id: "baptism-floral",
    category: "baptism",
    tone: "boho",
    label: "Floral Butterflies 🦋",
    sublabel: "Floral Butterflies",
    heading: "Πεταλούδες & λουλούδια 🌸🦋",
    body: `Η φύση χτύπησε φτερά και ο κόσμος μας άλλαξε — ο/η μικρός/ή μας είναι εδώ!

Σας καλούμε θερμά στη βάπτιση:
📅 [Ημερομηνία] ⏰ [Ώρα]
⛪ [Εκκλησία]
🌿 Δεξίωση: [Δεξίωση]

Ελάτε να γιορτάσουμε μαζί!`,
  },
  {
    id: "baptism-safari",
    category: "baptism",
    tone: "playful",
    label: "Safari Jungle 🦁",
    sublabel: "Safari Jungle",
    heading: "Wild & Wonderful 🦁🌴",
    body: `Βγαίνουμε σαφάρι — η βάπτιση του μικρού μας explorer έρχεται!

🗓 [Ημερομηνία] | ⏰ [Ώρα]
⛪ [Εκκλησία]
🎉 After-party: [Δεξίωση]

Ελάτε έτοιμοι για περιπέτεια! 🌿`,
  },
  {
    id: "baptism-stars",
    category: "baptism",
    tone: "elegant",
    label: "Celestial Stars ⭐",
    sublabel: "Celestial Stars",
    heading: "Ένα νέο αστέρι γεννήθηκε ⭐",
    body: `Κάτω από έναν ουρανό γεμάτο αστέρια, φωτίστηκε η ζωή μας.

Με χαρά σας προσκαλούμε στη βάπτιση:
✨ [Ημερομηνία] στις [Ώρα]
🕍 Εκκλησία: [Εκκλησία]
🌟 Γιορτή: [Δεξίωση]`,
  },
  {
    id: "baptism-gold",
    category: "baptism",
    tone: "classic",
    label: "Classic Gold ✨",
    sublabel: "Classic Gold",
    heading: "Βάπτιση",
    body: `Με βαθιά χαρά και ευγνωμοσύνη σας γνωστοποιούμε ότι το παιδί μας θα γίνει χριστιανός/χριστιανή μέσω του αγίου βαπτίσματος.

Η τελετή θα πραγματοποιηθεί την [Ημερομηνία] στις [Ώρα]
στον ιερό ναό [Εκκλησία].

Η γιορτή θα συνεχιστεί στο [Δεξίωση].

Σας περιμένουμε με αγάπη.`,
  },
  {
    id: "baptism-rainbow",
    category: "baptism",
    tone: "playful",
    label: "Boho Rainbow 🌈",
    sublabel: "Boho Rainbow",
    heading: "🌈 Μια ζωή γεμάτη χρώματα!",
    body: `Ο κόσμος έγινε πιο φωτεινός και πιο πολύχρωμος — και τώρα τον βαπτίζουμε! 🌈

Ελάτε να γιορτάσουμε μαζί:
📅 [Ημερομηνία] | ⏰ [Ώρα]
⛪ [Εκκλησία]
🎊 Δεξίωση: [Δεξίωση]`,
  },
  {
    id: "baptism-minimal",
    category: "baptism",
    tone: "modern",
    label: "Sweet Minimal 🤍",
    sublabel: "Sweet Minimal",
    heading: "Βαπτίζουμε! 🤍",
    body: `Βαπτίζουμε το παιδί μας και θέλουμε να το γιορτάσουμε μαζί σας.

[Ημερομηνία] | [Ώρα] | [Τοποθεσία]

RSVP μέχρι [Ημερομηνία RSVP]`,
  },
  {
    id: "baptism-prince",
    category: "baptism",
    tone: "fairy",
    label: "Little Prince 🤴",
    sublabel: "Little Prince",
    heading: "Ο μικρός μας πρίγκιπας! 🤴",
    body: `«Δάμασες τη ζωή μας από την πρώτη στιγμή που ήρθες.»

Σας καλούμε να είστε δίπλα μας στη βάπτιση του μικρού μας πρίγκιπα:
🗓 [Ημερομηνία] στις [Ώρα]
⛪ [Εκκλησία]
✨ Γιορτή: [Δεξίωση]

Σας αγαπάμε! 💙`,
  },

  // ═══════════════════════════════════════════════════════════════
  //  PARTY / SAVE THE DATE — 10 templates
  // ═══════════════════════════════════════════════════════════════
  {
    id: "party-modern",
    category: "party",
    tone: "modern",
    label: "SAVE THE DATE 🥂",
    sublabel: "Modern Chic",
    heading: "SAVE THE DATE 🥂",
    body: `Ήρθε η ώρα να μαζευτούμε, να γιορτάσουμε και να περάσουμε υπέροχα!

Σας περιμένουμε την [Ημερομηνία] στις [Ώρα] στο [Τοποθεσία].

Ετοιμαστείτε για μια βραδιά γεμάτη μουσική, φαγητό και ωραίες στιγμές!`,
  },
  {
    id: "party-birthday",
    category: "party",
    tone: "playful",
    label: "Birthday Bash 🎂",
    sublabel: "Birthday Bash",
    heading: "Χρόνια Πολλά! 🎂🎉",
    body: `Κλείνω [Αριθμός] χρόνια και θέλω να τα γιορτάσω με τους πιο αγαπημένους μου ανθρώπους!

🎂 [Ημερομηνία] | ⏰ [Ώρα]
📍 [Τοποθεσία]

Ελά έτοιμος/η για πάρτι! 🎈`,
  },
  {
    id: "party-cocktail",
    category: "party",
    tone: "elegant",
    label: "Cocktail Evening 🍸",
    sublabel: "Cocktail Evening",
    heading: "Evening Cocktails 🍸",
    body: `Σας προσκαλούμε σε ένα ξεχωριστό βράδυ cocktail!

📅 [Ημερομηνία] | ⏰ [Ώρα]
📍 [Τοποθεσία]

Dress code: Smart Casual
RSVP: [Ημερομηνία RSVP]`,
  },
  {
    id: "party-beach",
    category: "party",
    tone: "tropical",
    label: "Summer Beach 🏖️",
    sublabel: "Summer Beach",
    heading: "Beach Party! 🌊☀️",
    body: `Θάλασσα, ήλιος, μουσική — και εσείς! 🌊

Σας περιμένουμε:
📅 [Ημερομηνία] | ⏰ [Ώρα]
🏖️ [Τοποθεσία]

Φέρτε sunscreen, καλή διάθεση και swimwear! 😎`,
  },
  {
    id: "party-anniversary",
    category: "party",
    tone: "romantic",
    label: "Anniversary 💍",
    sublabel: "Anniversary",
    heading: "Χρόνια πολλά, αγάπη μου 💍",
    body: `Γιορτάζουμε [Αριθμός] χρόνια μαζί — και θέλουμε να τα μοιραστούμε μαζί σας!

❤️ [Ημερομηνία] | ⏰ [Ώρα]
📍 [Τοποθεσία]

Σας περιμένουμε με ανοιχτή καρδιά!`,
  },
  {
    id: "party-housewarming",
    category: "party",
    tone: "boho",
    label: "House Warming 🏠",
    sublabel: "House Warming",
    heading: "Welcome to our new home! 🏠",
    body: `Μετακομίσαμε και θέλουμε να σας δείξουμε το νέο μας σπίτι!

🏠 [Ημερομηνία] | ⏰ [Ώρα]
📍 [Τοποθεσία]

Μπουκάλι κρασί κάνει για δώρο 😉
Σας περιμένουμε!`,
  },
  {
    id: "party-babyshower",
    category: "party",
    tone: "pastel",
    label: "Baby Shower 👶",
    sublabel: "Baby Shower",
    heading: "Baby Shower! 👶🌸",
    body: `Ένα νέο μωράκι έρχεται και θέλουμε να το γιορτάσουμε!

🍼 [Ημερομηνία] | ⏰ [Ώρα]
📍 [Τοποθεσία]

Ελάτε να υποδεχτούμε μαζί τον νέο μας άγγελο! 💕`,
  },
  {
    id: "party-corporate",
    category: "party",
    tone: "modern",
    label: "Corporate Launch 🚀",
    sublabel: "Corporate Launch",
    heading: "Launch Party 🚀",
    body: `Είμαστε υπερήφανοι να σας ανακοινώσουμε την επίσημη λανσάρισή μας!

Σας προσκαλούμε στην εκδήλωση:
📅 [Ημερομηνία] | ⏰ [Ώρα]
📍 [Τοποθεσία]

RSVP: [Ημερομηνία RSVP]
Dress code: Business casual`,
  },
  {
    id: "party-retirement",
    category: "party",
    tone: "classic",
    label: "Retirement 🎓",
    sublabel: "Retirement",
    heading: "Αποχαιρετισμός & Νέα Αρχή! 🎓",
    body: `Μετά από [Αριθμός] χρόνια, ήρθε η ώρα για μια νέα κεφαλαίο!

Σας προσκαλούμε να γιορτάσουμε μαζί:
📅 [Ημερομηνία] | ⏰ [Ώρα]
📍 [Τοποθεσία]

Σας ευχαριστώ για κάθε στιγμή! ❤️`,
  },
  {
    id: "party-surprise",
    category: "party",
    tone: "playful",
    label: "Surprise Party 🎁",
    sublabel: "Surprise Party",
    heading: "🤫 SURPRISE! 🎁",
    body: `Ψψψψ! Οργανώνουμε SURPRISE PARTY!

Μην πείτε ΤΙΠΟΤΑ στον/στην [Όνομα]! 🤫

📅 [Ημερομηνία] | ⏰ [Ώρα]
📍 [Τοποθεσία]

Παρακαλώ επιβεβαιώστε παρουσία ΑΜΕΣΑ για να οργανωθούμε. Μυστικό! 🎉`,
  },
];

/** Filter templates by category. */
export function templatesByCategory(cat: TemplateCategory): InvitationTemplate[] {
  return INVITATION_TEMPLATES.filter((t) => t.category === cat);
}

/** All three categories with their display labels. */
export const TEMPLATE_CATEGORIES: { id: TemplateCategory; label: string; icon: string }[] = [
  { id: "wedding", label: "Γάμος", icon: "💍" },
  { id: "baptism", label: "Βάπτιση", icon: "🕊️" },
  { id: "party", label: "Πάρτι / Save the Date", icon: "🎉" },
];
