import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export const LANGS = [
  { code: "el", label: "Ελληνικά", short: "EL", flag: "🇬🇷" },
  { code: "en", label: "English", short: "EN", flag: "🇬🇧" },
  { code: "it", label: "Italiano", short: "IT", flag: "🇮🇹" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];

const en = {
  brand: { tagline: "Wedding Invitation" },
  eventTypes: { eyebrow: "Not just weddings", title: "One platform for every celebration", items: [{ t: "Weddings", d: "Invitations, RSVP, guestbook, registry and professionals." }, { t: "Christenings", d: "Godparents, church and reception details, wishes and photos." }, { t: "Kids parties", d: "Quick invitations, attendance and allergies for every little guest." }, { t: "Celebrations", d: "Engagements, anniversaries and name days with the same tools." }] },
  nav: { features: "Features", pricing: "Pricing", professionals: "Professionals", getStarted: "Get Started", language: "Language", guests: "Guests", invitation: "Invitation", day: "Wedding Day", vendorPortal: "Portal" },
  hero: {
    eyebrow: "All-in-one wedding platform",
    subtitle: "The complete event & guest management ecosystem that connects couples, guests, and professionals in one elegant platform.",
    plan: "Plan Your Wedding",
    demo: "View RSVP Demo",
  },
  features: {
    eyebrow: "Everything you need",
    title: "One platform, endless possibilities",
    subtitle: "From guest lists to seating charts, invitations to photo galleries — Kalesma handles it all.",
    items: [
      { t: "Smart Guest List", d: "Track RSVPs, dietary preferences, and plus-ones in real time." },
      { t: "Viber & SMS Invitations", d: "Send messages for free with automatic QR-coded PDFs." },
      { t: "Visual Seating Planner", d: "Drag-and-drop table layout with one-click seating." },
      { t: "Google Maps Integration", d: "Ceremony & reception maps with one-tap GPS navigation." },
      { t: "AI Photos", d: "Live QR gallery where guests upload photos from the event." },
      { t: "Professional Directory", d: "Discover and book venues, DJs, catering, and photographers." },
    ],
  },
  vendors: {
    eyebrow: "For professionals",
    title: "Wedding professionals",
    subtitle: "Find the people who will bring your wedding to life.",
    cta: "Join as a Professional",
    cats: ["Photography", "DJ & Music", "Estates / Venues", "Catering", "Floral styling", "Decor", "Bridal beauty", "Cakes & candy bar", "Favors & gifts"],
  },
  pricing: {
    eyebrow: "Simple pricing",
    title: "Packages for every wedding",
    early: "Early bird prices for the first 50 couples",
    spotsLeft: "Only {n} spots left!",
    earlyOver: "Early-bird pricing has ended — regular prices now apply",
    popular: "Most popular",
    note: "Early-bird prices apply to the first 50 couples, then rise automatically to the regular amounts (Standard €149, Premium €299).",
    regularNote: "Early-bird pricing has ended. Regular prices apply: Standard €149, Premium €299 — one payment per wedding.",
    regularPrices: ["0€", "149€", "299€"],
    plans: [
      { name: "Free", price: "0€", cta: "Start Free", f: ["Up to 40 guests", "Guest list management", "Public RSVP page", "Google Maps integration"] },
      { name: "Standard", price: "79€", cta: "Choose Standard", f: ["Up to 150 guests", "Everything in Free", "Viber & SMS sending", "Seating planner", "PDF invitations"] },
      { name: "Premium", price: "149€", cta: "Go Premium", f: ["Unlimited guests", "Everything in Standard", "AI Photos", "Professional directory", "Priority support"] },
    ],
  },
  footer: { terms: "Terms of Service", privacy: "Privacy", refund: "Refund Policy" },
  guestbook: { eyebrow: "Digital Guestbook", title: "Leave your wishes", subtitle: "Scan the QR on your table, write a wish and share your photos with the couple.", name: "Your name", message: "Your wish", photo: "Add a photo (optional, up to 8MB)", send: "Send wish", sending: "Sending…", thanks: "Thank you! Your wish has been added.", empty: "Be the first to leave a wish.", nameReq: "Please enter your name and a wish.", tooBig: "The photo must be under 8MB.", failed: "Something went wrong. Please try again.", qr: "Table QR code", qrHint: "Print this and place it on the tables.", print: "Print QR", open: "Digital Guestbook", note: "Wishes and photos are visible to everyone with this link." },
  auth: {
    signIn: "Sign in", signUp: "Create account", email: "Email", password: "Password", name: "Full name",
    submitIn: "Sign in", submitUp: "Create account", switchToUp: "No account yet? Create one", switchToIn: "Already have an account? Sign in",
    welcome: "Welcome to Kalesma", sub: "Plan every detail of your big day in one place.",
    invalidEmail: "Please enter a valid email", shortPw: "Password must be at least 6 characters", nameReq: "Please enter your name",
    checkEmail: "Almost done! We sent a confirmation link to", signedIn: "You are signed in as", logout: "Sign out", account: "My account", save: "Save", saved: "Saved", badLogin: "Wrong email or password", exists: "This email is already registered", unconfirmed: "Please confirm your email first", genericErr: "Something went wrong. Please try again", loading: "Please wait…", soon: "Accounts are coming soon. We saved your request and will contact you at", back: "Back to home",
  },
  rsvp: {
    invited: "You are invited to the wedding of", title: "Maria & Nikos — Our Wedding Day", deadline: "Please confirm your attendance by 15 August 2026.", date: "Saturday, 12 September 2026 at 18:30", ceremony: "Ceremony", reception: "Reception",
    ceremonyPlace: "Church of Agios Nikolaos, Anavyssos", receptionPlace: "Ktima Orizontes, Koropi",
    directions: "Directions", question: "Will you attend?", yes: "Joyfully accept", no: "Regretfully decline",
    guests: "Number of guests", diet: "Dietary preferences (optional)", send: "Send RSVP", name: "Your name",
    thanksYes: "Thank you! We can't wait to celebrate with you.", thanksNo: "Thank you for letting us know. You will be missed.",
    demo: "Demo invitation", nameReq: "Please enter your name", change: "Change answer",
    companions: "Companions / children (one name per line)", companionsPh: "e.g. Maria\nGiorgos (child)",
  },
  legal: {
    termsTitle: "Terms of Service", privacyTitle: "Privacy Policy", refundTitle: "Refund Policy", updated: "Last updated: October 2026",
    terms: [
      "Kalesma is operated by Aggeliki Karbela (individual). Provider contact: kalesmaonline@gmail.com. These terms govern the use of the platform by couples, guests and professionals.",
      "Kalesma grants a personal right to use the platform for lawful event planning and management. Users must respect the rights and privacy of others.",
      "Professionals registering on the platform must provide accurate business and service information, keep their profiles up to date and have the permissions required to offer their services. Registration does not constitute endorsement by Kalesma.",
      "For every confirmed booking through the platform, a 5% service commission applies. A quote request alone is not a confirmed booking. The service, agreed amount and commission must be disclosed before confirmation.",
"Users are responsible for the wishes, photos and other content they upload. They must hold the necessary rights and permissions and must not upload unlawful, offensive or privacy-infringing content.",
      "One-time package payments (Standard, VIP/Pro) are processed by our payment provider, which acts as merchant of record and handles VAT and receipts. The refund terms are set out in the Refund Policy.",
      "For questions about these terms, contact kalesmaonline@gmail.com."
],
    refund: [
      "This refund policy applies to the one-time package purchases on the Kalesma platform (Standard and VIP/Pro), operated by Aggeliki Karbela (individual).",
      "Payments are processed by our payment provider as merchant of record, which handles VAT and issues the receipts. The provider name shown on your receipt may therefore differ from Kalesma.",
      "You may request a full refund within 14 days of purchase, provided you have not yet activated a paid feature of the package (invitation with guest list, RSVP links, guestbook, planning tools).",
      "Once a paid feature has been activated or the associated event has taken place, the purchase is non-refundable, as the service has been fully provided.",
      "Refund requests are sent to kalesmaonline@gmail.com with your purchase email and order reference. Approved refunds are returned to the original payment method within 14 business days.",
      "The Free package costs nothing and involves no payment; these terms do not apply to it."
],
    privacy: [
      "RSVP responses, guest names, emails and wishes in the Guestbook are collected exclusively to manage the event.",
      "These data are not shared with third parties, sold or used for advertising or promotional purposes.",
      "Account information is used to provide access to the platform. Access to personal event data is restricted to the people authorized to manage that event.",
"Under the GDPR, you may request access, correction, export or deletion of your personal data by contacting kalesmaonline@gmail.com. Requests are handled in accordance with applicable law.",
      "The data controller for the personal data processed through the platform is Aggeliki Karbela (individual). Only essential storage is used to maintain your sign-in and language preference."
],
  },
  admin: {
    title: "Admin Panel",
    sub: "Approve professionals, track the 5% commission and follow the first-50 counter.",
    counterTitle: "First 50 couples", placesLeft: "places left", paidSignups: "paid sign-ups",
    earlyActive: "Early-bird prices are active", regularActive: "Regular prices are active",
    applicationsTitle: "Professional applications", applicationsNone: "No applications yet.",
    approve: "Approve", reject: "Reject", pending: "Pending", approved: "Approved", rejected: "Rejected",
    notePlaceholder: "Note for the professional (optional)",
    ledgerTitle: "Confirmed bookings & 5% commission", ledgerNone: "No bookings recorded yet.",
    couple: "Couple", professional: "Professional", category: "Category", date: "Date",
    bookingValue: "Booking value", commission: "Commission 5%", status: "Status",
    total: "Total", outstanding: "Commission outstanding", markedPaid: "Collected",
    addBooking: "Record a confirmed booking", amount: "Amount (€)", note: "Note (optional)",
    saveBooking: "Save booking",
    paymentsTitle: "Payments", paymentsNone: "No payments recorded yet.", package: "Package",
    savePayment: "Record payment", paymentsHint: "Card payments will fill this list automatically once payments are enabled.",
    error: "Something went wrong. Please try again.", actions: "Actions",
  },
  vendorApply: {
    title: "Join as a professional",
    sub: "Tell us about your work. Every application is reviewed before it appears in the directory.",
    business: "Business name", city: "City / area", description: "About your work",
    phone: "Phone (not shown publicly)", email: "Email (not shown publicly)", website: "Website (optional)",
    priceFrom: "Starting price (€)", submit: "Submit application", submitted: "Your application was sent for review.",
    required: "Please complete the required fields (at least 20 characters about your work).",
    privacy: "Contact details stay hidden until a booking is confirmed.",
    statusTitle: "Your applications", statusNone: "You have not applied yet.",
  },
  guests: {
    title: "Guest List", sub: "Add your guests, copy their private RSVP link and follow their replies in real time.",
    addTitle: "Add guest", name: "Guest name", namePh: "e.g. Maria Papadopoulou", party: "People", add: "Add",
    empty: "No guests yet. Add your first guest above.",
    privateLink: "Private RSVP link", copy: "Copy", copied: "Copied!",
    stWaiting: "Awaiting reply", stYes: "Attending", stNo: "Declined",
    delete: "Delete", deleteAll: "Delete all guest data (GDPR)", deleteAllConfirm: "Permanently delete all guests and their RSVP replies? This cannot be undone.",
    err: "Something went wrong. Please try again.",
    confirmed: "confirmed", people: "people",
    remind: "Remind via WhatsApp", remindMsg: "Hello! Here is your personal link to confirm your attendance at our wedding: {link}",
    exportCatering: "Catering & dietary report (CSV)",
    companions: "Companions",
    logisticsTitle: "Hotels & shuttle for your guests", logisticsSub: "Shown on your guests' RSVP page instead of the sample info.",
    hotels: "Hotels (one per line)", hotelsPh: "e.g. Hotel Aegean, Anavyssos — 10% off with code KALESMA",
    shuttle: "Shuttle / transport info", shuttlePh: "e.g. Free shuttle from the church at 20:30",
    discount: "Discount code", logisticsSave: "Save", logisticsSaved: "Saved",
    thanksMark: "Mark as thanked", thanked: "Thanked ✓", thanksCopy: "Copy thank-you note",
    thanksTemplate: "Thank you so much for celebrating with us, {name}! Your presence made our day truly special.",
  },
  registry: {
    title: "Wedding Registry", sub: "Add your IBAN / IRIS so guests see it right after they confirm attendance.",
    iban: "IBAN", iris: "IRIS (phone)", note: "Note (optional)", notePh: "e.g. Thank you for your gift!",
    save: "Save", saved: "Saved", copy: "Copy", copied: "Copied!", notSet: "The couple has not added their bank details yet.",
  },
  invitation: {
    title: "Your Invitation", sub: "A double-sided invitation with a QR code your guests can scan. Print it or share it as PDF.",
    print: "Print / Save as PDF", qrHint: "The QR code opens your RSVP page.", sideFront: "Front", sideBack: "Back",
  },
  notFound: { title: "Page not found", body: "The page you're looking for doesn't exist or has been moved.", home: "Go home" },
  day: {
    title: "Wedding Day", sub: "Seating chart, door check-in, day-of timeline and music lists.",
    seating: "Seating chart", seatingSub: "Assign your confirmed guests to tables.", table: "Table", unseated: "Not seated", seatedOf: "guests seated",
    checkin: "Door check-in", checkinSub: "Mark guests as they arrive at the reception.", arrived: "Arrived", markIn: "Arrived", checkedInCount: "checked in",
    timeline: "Day-of timeline", timelineSub: "Minute-by-minute run of show for your vendors.", timePh: "Time", event: "Moment", add: "Add", empty: "Nothing here yet.", err: "Could not save. Please try again.",
    songs: "Music lists", songsSub: "Share the play list and the do-not-play list with your DJ.", play: "Play list", avoid: "Do NOT play", songTitle: "Song", artist: "Artist (optional)",
  },
  vendorPortal: {
    title: "Vendor Portal", sub: "Manage your public profile and follow the requests that arrive for you.",
    statusNone: "You have not applied yet.", applyCta: "Apply as a professional",
    pending: "Your application is under review. Your profile opens once it is approved.",
    rejected: "Your application was not approved.", reviewNote: "Reviewer note",
    profileTitle: "Public profile", business: "Business name", city: "City / area", description: "About your work",
    priceFrom: "Starting price (€)", packages: "Packages (one per line)", packagesPh: "e.g. Silver package — 800€\nGold package — 1,400€",
    portfolio: "Portfolio image link (https://…)", website: "Website (optional)",
    save: "Save profile", saved: "Profile saved — it now appears in the directory.",
    inquiriesTitle: "Requests for you", inquiriesNone: "No requests yet. Couples find you in the directory and send requests through Kalesma.",
    noContacts: "Couple contact details stay with Kalesma until a booking is confirmed — our team handles the communication on your behalf.",
    reqDate: "Event date", reqGuests: "Guests", reqMsg: "Message", reqOffer: "Offer", reply: "Reply (by Kalesma)",
    stSent: "New", stAnswered: "Answered", stAccepted: "Accepted", stDeclined: "Declined", stClosed: "Closed",
  },

};
export type Dict = typeof en;

const el: Dict = {
  brand: { tagline: "Ψηφιακό Προσκλητήριο" },
  eventTypes: { eyebrow: "Όχι μόνο γάμοι", title: "Μία πλατφόρμα για κάθε γιορτή", items: [{ t: "Γάμοι", d: "Προσκλήσεις, RSVP, βιβλίο ευχών, λίστα γάμου και επαγγελματίες." }, { t: "Βαπτίσεις", d: "Νονοί, εκκλησία και δεξίωση, ευχές και φωτογραφίες." }, { t: "Παιδικά πάρτι", d: "Γρήγορες προσκλήσεις, παρουσίες και αλλεργίες για κάθε μικρό καλεσμένο." }, { t: "Εκδηλώσεις", d: "Αρραβώνες, επέτειοι και γιορτές με τα ίδια εργαλεία." }] },
  nav: { features: "Λειτουργίες", pricing: "Τιμές", professionals: "Επαγγελματίες", getStarted: "Ξεκινήστε", language: "Γλώσσα", guests: "Καλεσμένοι", invitation: "Προσκλητήριο", day: "Ημέρα Γάμου", vendorPortal: "Portal" },
  hero: {
    eyebrow: "Η ολοκληρωμένη πλατφόρμα γάμου",
    subtitle: "Το πλήρες οικοσύστημα διαχείρισης εκδηλώσεων και καλεσμένων που ενώνει ζευγάρια, καλεσμένους και επαγγελματίες σε μία κομψή πλατφόρμα.",
    plan: "Οργανώστε τον Γάμο σας",
    demo: "Δείτε Demo RSVP",
  },
  features: {
    eyebrow: "Όλα όσα χρειάζεστε",
    title: "Μία πλατφόρμα, άπειρες δυνατότητες",
    subtitle: "Από λίστες καλεσμένων μέχρι πλάνα τραπεζιών, προσκλητήρια και γκαλερί φωτογραφιών — το Kalesma τα αναλαμβάνει όλα.",
    items: [
      { t: "Έξυπνη Λίστα Καλεσμένων", d: "Παρακολουθήστε RSVP, διατροφικές προτιμήσεις και συνοδούς σε πραγματικό χρόνο." },
      { t: "Προσκλήσεις μέσω Viber & SMS", d: "Στείλτε μηνύματα δωρεάν με αυτόματα PDF με κωδικό QR." },
      { t: "Οπτικό Πλάνο Τραπεζιών", d: "Διάταξη τραπεζιών με μεταφορά και απόθεση και τοποθέτηση με ένα κλικ." },
      { t: "Ενσωμάτωση Google Maps", d: "Χάρτες τελετής και δεξίωσης με πλοήγηση GPS με ένα άγγιγμα." },
      { t: "AI Φωτογραφίες", d: "Ζωντανή γκαλερί QR όπου οι καλεσμένοι ανεβάζουν φωτογραφίες από την εκδήλωση." },
      { t: "Κατάλογος Επαγγελματιών", d: "Ανακαλύψτε και κλείστε χώρους, DJ, catering και φωτογράφους." },
    ],
  },
  vendors: {
    eyebrow: "Για επαγγελματίες",
    title: "Κατάλογος Επαγγελματιών",
    subtitle: "Βρείτε τους ανθρώπους που θα δώσουν ζωή στον γάμο σας.",
    cta: "Εγγραφή Επαγγελματία",
    cats: ["Φωτογράφοι", "DJ / Μουσική", "Κτήματα / Venue", "Catering", "Ανθοστολισμός", "Decor", "Νυφική ομορφιά", "Τούρτες & candy bar", "Μπομπονιέρες & δώρα"],
  },
  pricing: {
    eyebrow: "Απλές τιμές",
    title: "Πακέτα για κάθε γάμο",
    early: "Τιμές γνωριμίας για τα πρώτα 50 ζευγάρια",
    spotsLeft: "Απομένουν μόνο {n} θέσεις!",
    earlyOver: "Η τιμή γνωριμίας ολοκληρώθηκε — ισχύουν οι κανονικές τιμές",
    popular: "Δημοφιλέστερο",
    note: "Οι τιμές γνωριμίας ισχύουν για τα πρώτα 50 ζευγάρια, στη συνέχεια ανεβαίνουν αυτόματα στις κανονικές τιμές (Standard €149, Premium €299).",
    regularNote: "Οι τιμές γνωριμίας ολοκληρώθηκαν. Ισχύουν οι κανονικές τιμές: Standard €149, Premium €299 — εφάπαξ ανά γάμο.",
    regularPrices: ["0€", "149€", "299€"],
    plans: [
      { name: "Δωρεάν", price: "0€", cta: "Ξεκινήστε Δωρεάν", f: ["Έως 40 καλεσμένοι", "Διαχείριση λίστας καλεσμένων", "Δημόσια σελίδα RSVP", "Ενσωμάτωση Google Maps"] },
      { name: "Standard", price: "79€", cta: "Επιλογή Standard", f: ["Έως 150 καλεσμένοι", "Όλα του Δωρεάν", "Αποστολή Viber & SMS", "Πλάνο τραπεζιών", "Προσκλητήρια PDF"] },
      { name: "Premium", price: "149€", cta: "Επιλογή Premium", f: ["Απεριόριστοι καλεσμένοι", "Όλα του Standard", "AI Φωτογραφίες", "Κατάλογος επαγγελματιών", "Προτεραιότητα υποστήριξης"] },
    ],
  },
  footer: { terms: "Όροι Χρήσης", privacy: "Απόρρητο", refund: "Πολιτική Επιστροφών" },
  guestbook: { eyebrow: "Ψηφιακό Βιβλίο Ευχών", title: "Αφήστε την ευχή σας", subtitle: "Σκανάρετε το QR στο τραπέζι σας, γράψτε μια ευχή και μοιραστείτε φωτογραφίες με το ζευγάρι.", name: "Το όνομά σας", message: "Η ευχή σας", photo: "Προσθέστε φωτογραφία (προαιρετικά, έως 8MB)", send: "Αποστολή ευχής", sending: "Αποστολή…", thanks: "Ευχαριστούμε! Η ευχή σας προστέθηκε.", empty: "Γίνετε οι πρώτοι που θα αφήσουν ευχή.", nameReq: "Συμπληρώστε όνομα και ευχή.", tooBig: "Η φωτογραφία πρέπει να είναι κάτω από 8MB.", failed: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.", qr: "QR για τα τραπέζια", qrHint: "Εκτυπώστε το και τοποθετήστε το στα τραπέζια.", print: "Εκτύπωση QR", open: "Βιβλίο Ευχών", note: "Οι ευχές και οι φωτογραφίες είναι ορατές σε όσους έχουν τον σύνδεσμο." },
  auth: {
    signIn: "Σύνδεση", signUp: "Δημιουργία λογαριασμού", email: "Email", password: "Κωδικός", name: "Ονοματεπώνυμο",
    submitIn: "Σύνδεση", submitUp: "Δημιουργία λογαριασμού", switchToUp: "Δεν έχετε λογαριασμό; Δημιουργήστε έναν", switchToIn: "Έχετε ήδη λογαριασμό; Συνδεθείτε",
    welcome: "Καλώς ήρθατε στο Kalesma", sub: "Οργανώστε κάθε λεπτομέρεια της μεγάλης σας μέρας σε ένα μέρος.",
    invalidEmail: "Εισάγετε ένα έγκυρο email", shortPw: "Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες", nameReq: "Εισάγετε το όνομά σας",
    checkEmail: "Σχεδόν έτοιμο! Στείλαμε σύνδεσμο επιβεβαίωσης στο", signedIn: "Έχετε συνδεθεί ως", logout: "Αποσύνδεση", account: "Ο λογαριασμός μου", save: "Αποθήκευση", saved: "Αποθηκεύτηκε", badLogin: "Λάθος email ή κωδικός", exists: "Αυτό το email είναι ήδη εγγεγραμμένο", unconfirmed: "Επιβεβαιώστε πρώτα το email σας", genericErr: "Κάτι πήγε στραβά. Δοκιμάστε ξανά", loading: "Παρακαλώ περιμένετε…", soon: "Οι λογαριασμοί έρχονται σύντομα. Καταχωρήσαμε το αίτημά σας και θα επικοινωνήσουμε στο", back: "Επιστροφή στην αρχική",
  },
  rsvp: {
    invited: "Σας προσκαλούμε στον γάμο των", title: "Μαρία & Νίκος — Η Ημέρα του Γάμου μας", deadline: "Παρακαλούμε επιβεβαιώστε την παρουσία σας έως τις 15 Αυγούστου 2026.", date: "Σάββατο, 12 Σεπτεμβρίου 2026 στις 18:30", ceremony: "Τελετή", reception: "Δεξίωση",
    ceremonyPlace: "Ιερός Ναός Αγίου Νικολάου, Αναβύσσος", receptionPlace: "Κτήμα Ορίζοντες, Κορωπί",
    directions: "Οδηγίες", question: "Θα παρευρεθείτε;", yes: "Με χαρά θα έρθω", no: "Δυστυχώς δεν μπορώ",
    guests: "Αριθμός ατόμων", diet: "Διατροφικές προτιμήσεις (προαιρετικά)", send: "Αποστολή RSVP", name: "Το όνομά σας",
    thanksYes: "Ευχαριστούμε! Ανυπομονούμε να γιορτάσουμε μαζί σας.", thanksNo: "Ευχαριστούμε που μας ενημερώσατε. Θα μας λείψετε.",
    demo: "Δοκιμαστική πρόσκληση", nameReq: "Εισάγετε το όνομά σας", change: "Αλλαγή απάντησης",
    companions: "Συνοδοί / παιδιά (ένα όνομα ανά γραμμή)", companionsPh: "π.χ. Μαρία\nΓιώργος (παιδί)",
  },
  legal: {
    termsTitle: "Όροι Χρήσης", privacyTitle: "Πολιτική Απορρήτου", refundTitle: "Πολιτική Επιστροφών", updated: "Τελευταία ενημέρωση: Οκτώβριος 2026",
    terms: [
      "Το Kalesma λειτουργεί από την Αγγελική Καρβέλα (ιδιώτης). Στοιχεία επικοινωνίας παρόχου: kalesmaonline@gmail.com. Οι παρόντες όροι διέπουν τη χρήση της πλατφόρμας από ζευγάρια, καλεσμένους και επαγγελματίες.",
      "Το Kalesma παρέχει προσωπικό δικαίωμα χρήσης της πλατφόρμας για νόμιμη οργάνωση και διαχείριση εκδηλώσεων. Οι χρήστες οφείλουν να σέβονται τα δικαιώματα και την ιδιωτικότητα των άλλων.",
      "Οι επαγγελματίες που εγγράφονται οφείλουν να παρέχουν ακριβή στοιχεία επιχείρησης και υπηρεσιών, να διατηρούν ενημερωμένο το προφίλ τους και να διαθέτουν τις απαραίτητες άδειες για τις υπηρεσίες τους. Η εγγραφή δεν αποτελεί εγγύηση ή έγκριση από το Kalesma.",
      "Για κάθε επιβεβαιωμένη κράτηση μέσω της πλατφόρμας, εφαρμόζεται προμήθεια υπηρεσίας 5%. Το αίτημα προσφοράς δεν αποτελεί από μόνο του επιβεβαιωμένη κράτηση. Η υπηρεσία, το συμφωνημένο ποσό και η προμήθεια γνωστοποιούνται πριν από την επιβεβαίωση.",
"Οι χρήστες είναι υπεύθυνοι για τις ευχές, τις φωτογραφίες και κάθε περιεχόμενο που ανεβάζουν. Πρέπει να διαθέτουν τα απαραίτητα δικαιώματα και άδειες και να μην αναρτούν παράνομο, προσβλητικό περιεχόμενο ή περιεχόμενο που παραβιάζει την ιδιωτικότητα.",
      "Οι εφάπαξ πληρωμές πακέτων (Standard, VIP/Pro) διεκπεραιώνονται από την υπηρεσία πληρωμών μας, η οποία λειτουργεί ως πωλητής (merchant of record) και αναλαμβάνει τον ΦΠΑ και τις αποδείξεις. Οι όροι επιστροφών περιγράφονται στην Πολιτική Επιστροφών.",
      "Για ερωτήσεις σχετικά με τους όρους, επικοινωνήστε στο kalesmaonline@gmail.com."
],
    refund: [
      "Η παρούσα πολιτική επιστροφών ισχύει για τις εφάπαξ αγορές πακέτων της πλατφόρμας Kalesma (Standard και VIP/Pro), που λειτουργεί από την Αγγελική Καρβέλα (ιδιώτης).",
      "Οι πληρωμές διεκπεραιώνονται από την υπηρεσία πληρωμών μας ως πωλητής (merchant of record), η οποία αναλαμβάνει τον ΦΠΑ και εκδίδει τις αποδείξεις. Γι' αυτό το όνομα που εμφανίζεται στην απόδειξή σας μπορεί να διαφέρει από το Kalesma.",
      "Μπορείτε να ζητήσετε πλήρη επιστροφή μέσα σε 14 ημέρες από την αγορά, εφόσον δεν έχετε ενεργοποιήσει κανένα πληρωμένο χαρακτηριστικό του πακέτου (πρόσκληση με λίστα καλεσμένων, συνδέσμους RSVP, βιβλίο ευχών, εργαλεία οργάνωσης).",
      "Αφού ενεργοποιηθεί πληρωμένο χαρακτηριστικό ή πραγματοποιηθεί η εκδήλωση, η αγορά δεν επιστρέφεται, καθώς η υπηρεσία έχει παρασχεθεί ολοκληρωμένα.",
      "Τα αιτήματα επιστροφής στέλνονται στο kalesmaonline@gmail.com με το email αγοράς και τον κωδικό παραγγελίας. Οι εγκεκριμένες επιστροφές καταβάλλονται στον αρχικό τρόπο πληρωμής εντός 14 εργάσιμων ημερών.",
      "Το πακέτο Free είναι δωρεάν και δεν περιλαμβάνει πληρωμή· οι όροι αυτοί δεν το αφορούν."
],
    privacy: [
      "Οι απαντήσεις RSVP, τα ονόματα προσκεκλημένων, τα emails και οι ευχές στο Βιβλίο Ευχών συλλέγονται αποκλειστικά για τη διαχείριση της εκδήλωσης.",
      "Τα δεδομένα αυτά δεν προωθούνται σε τρίτους, δεν πωλούνται και δεν χρησιμοποιούνται για διαφημιστικούς ή προωθητικούς σκοπούς.",
      "Τα στοιχεία λογαριασμού χρησιμοποιούνται για την πρόσβαση στην πλατφόρμα. Η πρόσβαση στα προσωπικά δεδομένα της εκδήλωσης περιορίζεται στα πρόσωπα που έχουν εξουσιοδότηση για τη διαχείρισή της.",
"Σύμφωνα με τον GDPR, μπορείτε να ζητήσετε πρόσβαση, διόρθωση, εξαγωγή ή διαγραφή των προσωπικών σας δεδομένων στο kalesmaonline@gmail.com. Τα αιτήματα εξετάζονται σύμφωνα με την ισχύουσα νομοθεσία.",
      "Υπεύθυνος επεξεργασίας των προσωπικών δεδομένων που επεξεργάζονται μέσω της πλατφόρμας είναι η Αγγελική Καρβέλα (ιδιώτης). Χρησιμοποιείται μόνο η απαραίτητη αποθήκευση για τη διατήρηση της σύνδεσης και της προτίμησης γλώσσας."
],
  },
  admin: {
    title: "Admin Panel",
    sub: "Εγκρίνετε επαγγελματίες, παρακολουθήστε την προμήθεια 5% και τον μετρητή των πρώτων 50.",
    counterTitle: "Πρώτα 50 ζευγάρια", placesLeft: "θέσεις διαθέσιμες", paidSignups: "ολοκληρωμένες πληρωμές",
    earlyActive: "Ισχύουν οι τιμές γνωριμίας", regularActive: "Ισχύουν οι κανονικές τιμές",
    applicationsTitle: "Αιτήσεις επαγγελματιών", applicationsNone: "Δεν υπάρχουν αιτήσεις ακόμη.",
    approve: "Έγκριση", reject: "Απόρριψη", pending: "Σε αναμονή", approved: "Εγκρίθηκε", rejected: "Απορρίφθηκε",
    notePlaceholder: "Σημείωση για τον επαγγελματία (προαιρετικά)",
    ledgerTitle: "Επιβεβαιωμένες κρατήσεις & προμήθεια 5%", ledgerNone: "Δεν έχουν καταχωρηθεί κρατήσεις.",
    couple: "Ζευγάρι", professional: "Επαγγελματίας", category: "Κατηγορία", date: "Ημερομηνία",
    bookingValue: "Αξία κράτησης", commission: "Προμήθεια 5%", status: "Κατάσταση",
    total: "Σύνολο", outstanding: "Οφειλόμενη προμήθεια", markedPaid: "Εισπραχθείσα",
    addBooking: "Καταγραφή επιβεβαιωμένης κράτησης", amount: "Ποσό (€)", note: "Σημείωση (προαιρετικά)",
    saveBooking: "Αποθήκευση κράτησης",
    paymentsTitle: "Πληρωμές", paymentsNone: "Δεν έχουν καταχωρηθεί πληρωμές.", package: "Πακέτο",
    savePayment: "Καταγραφή πληρωμής", paymentsHint: "Οι πληρωμές με κάρτα θα συμπληρώνουν αυτή τη λίστα αυτόματα.",
    error: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.", actions: "Ενέργειες",
  },
  vendorApply: {
    title: "Εγγραφή ως επαγγελματίας",
    sub: "Περιγράψτε τη δουλειά σας. Κάθε αίτηση ελέγχεται πριν εμφανιστεί στον κατάλογο.",
    business: "Επωνυμία", city: "Περιοχή", description: "Σχετικά με τη δουλειά σας",
    phone: "Τηλέφωνο (δεν εμφανίζεται δημόσια)", email: "Email (δεν εμφανίζεται δημόσια)", website: "Ιστοσελίδα (προαιρετικά)",
    priceFrom: "Αφετηρία τιμής (€)", submit: "Αποστολή αίτησης", submitted: "Η αίτησή σας στάλθηκε για έλεγχο.",
    required: "Συμπληρώστε τα υποχρεωτικά πεδία (τουλάχιστον 20 χαρακτήρες για τη δουλειά σας).",
    privacy: "Τα στοιχεία επικοινωνίας παραμένουν κρυφά έως την επιβεβαίωση της κράτησης.",
    statusTitle: "Οι αιτήσεις σας", statusNone: "Δεν έχετε στείλει αίτηση ακόμη.",
  },
  guests: {
    title: "Λίστα Καλεσμένων", sub: "Προσθέστε τους καλεσμένους σας, αντιγράψτε τον ιδιωτικό τους σύνδεσμο RSVP και δείτε τις απαντήσεις τους σε πραγματικό χρόνο.",
    addTitle: "Προσθήκη καλεσμένου", name: "Όνομα καλεσμένου", namePh: "π.χ. Μαρία Παπαδοπούλου", party: "Άτομα", add: "Προσθήκη",
    empty: "Δεν υπάρχουν καλεσμένοι ακόμη. Προσθέστε τον πρώτο σας καλεσμένο παραπάνω.",
    privateLink: "Ιδιωτικός σύνδεσμος RSVP", copy: "Αντιγραφή", copied: "Αντιγράφηκε!",
    stWaiting: "Αναμένεται απάντηση", stYes: "Θα έρθει", stNo: "Δεν θα έρθει",
    delete: "Διαγραφή", deleteAll: "Διαγραφή όλων των δεδομένων καλεσμένων (GDPR)", deleteAllConfirm: "Μόνιμη διαγραφή όλων των καλεσμένων και των απαντήσεων RSVP; Η ενέργεια δεν αναιρείται.",
    err: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.",
    confirmed: "επιβεβαιωμένοι", people: "άτομα",
    remind: "Υπενθύμιση (WhatsApp)", remindMsg: "Γεια σας! Εδώ είναι ο προσωπικός σας σύνδεσμος για να επιβεβαιώσετε την παρουσία σας στον γάμο μας: {link}",
    exportCatering: "Αναφορά catering & διατροφής (CSV)",
    companions: "Συνοδοί",
    logisticsTitle: "Ξενοδοχεία & μεταφορά για τους καλεσμένους σας", logisticsSub: "Εμφανίζεται στη σελίδα RSVP των καλεσμένων σας αντί των δειγμάτων.",
    hotels: "Ξενοδοχεία (ένα ανά γραμμή)", hotelsPh: "π.χ. Ξενοδοχείο Αιγαίο, Αναβύσσος — 10% έκπτωση με κωδικό KALESMA",
    shuttle: "Μεταφορά / shuttle", shuttlePh: "π.χ. Δωρεάν shuttle από την εκκλησία στις 20:30",
    discount: "Κωδικός έκπτωσης", logisticsSave: "Αποθήκευση", logisticsSaved: "Αποθηκεύτηκε",
    thanksMark: "Σήμανση ως ευχαριστημένος", thanked: "Ευχαριστήθηκε ✓", thanksCopy: "Αντιγραφή ευχαριστήριου μηνύματος",
    thanksTemplate: "Σας ευχαριστούμε πολύ που γιορτάσατε μαζί μας, {name}! Η παρουσία σας έκανε τη μέρα μας πραγματικά ξεχωριστή.",
  },
  registry: {
    title: "Λίστα Γάμου", sub: "Προσθέστε το IBAN / IRIS σας ώστε οι καλεσμένοι να το βλέπουν αμέσως μετά την επιβεβαίωση της παρουσίας τους.",
    iban: "IBAN", iris: "IRIS (τηλέφωνο)", note: "Σημείωση (προαιρετικά)", notePh: "π.χ. Ευχαριστούμε για το δώρο!",
    save: "Αποθήκευση", saved: "Αποθηκεύτηκε", copy: "Αντιγραφή", copied: "Αντιγράφηκε!", notSet: "Το ζευγάρι δεν έχει προσθέσει ακόμη τα τραπεζικά του στοιχεία.",
  },
  invitation: {
    title: "Το Προσκλητήριό σας", sub: "Δίπλωτο προσκλητήριο με κωδικό QR που σκανάρουν οι καλεσμένοι σας. Εκτυπώστε το ή μοιραστείτε το ως PDF.",
    print: "Εκτύπωση / Αποθήκευση ως PDF", qrHint: "Το QR ανοίγει τη σελίδα RSVP σας.", sideFront: "Μπροστινή όψη", sideBack: "Πίσω όψη",
  },
  notFound: { title: "Η σελίδα δεν βρέθηκε", body: "Η σελίδα που αναζητάτε δεν υπάρχει ή έχει μετακινηθεί.", home: "Αρχική" },
  day: {
    title: "Ημέρα Γάμου", sub: "Πλάνο τραπεζιών, έλεγχος εισόδου, πρόγραμμα ημέρας και λίστες μουσικής.",
    seating: "Πλάνο Τραπεζιών", seatingSub: "Τοποθετήστε τους επιβεβαιωμένους καλεσμένους σας στα τραπέζια.", table: "Τραπέζι", unseated: "Χωρίς τραπέζι", seatedOf: "καλεσμένοι τοποθετημένοι",
    checkin: "Έλεγχος εισόδου", checkinSub: "Σημειώστε τους καλεσμένους καθώς φτάνουν στη δεξίωση.", arrived: "Ήρθε", markIn: "Έφτασε", checkedInCount: "παρόντες",
    timeline: "Πρόγραμμα Ημέρας", timelineSub: "Λεπτό προς λεπτό πρόγραμμα για τους συνεργάτες σας.", timePh: "Ώρα", event: "Στιγμή", add: "Προσθήκη", empty: "Δεν υπάρχει κάτι εδώ ακόμη.", err: "Δεν αποθηκεύτηκε. Δοκιμάστε ξανά.",
    songs: "Λίστες Μουσικής", songsSub: "Μοιραστείτε με τον DJ τη λίστα επιθυμιών και ό,τι ΔΕΝ θέλετε να παίζει.", play: "Λίστα επιθυμιών", avoid: "ΔΕΝ παίζουμε", songTitle: "Τραγούδι", artist: "Καλλιτέχνης (προαιρετικά)",
  },
  vendorPortal: {
    title: "Portal Επαγγελματία", sub: "Διαχειριστείτε το δημόσιο προφίλ σας και δείτε τα αιτήματα που σας έφτασαν.",
    statusNone: "Δεν έχετε στείλει αίτηση ακόμη.", applyCta: "Κάντε αίτηση ως επαγγελματίας",
    pending: "Η αίτησή σας είναι σε έλεγχο. Το προφίλ σας ανοίγει μετά την έγκριση.",
    rejected: "Η αίτησή σας δεν εγκρίθηκε.", reviewNote: "Σημείωση ελέγχου",
    profileTitle: "Δημόσιο προφίλ", business: "Επωνυμία", city: "Περιοχή", description: "Σχετικά με τη δουλειά σας",
    priceFrom: "Αφετηρία τιμής (€)", packages: "Πακέτα (ένα ανά γραμμή)", packagesPh: "π.χ. Πακέτο Silver — 800€\nΠακέτο Gold — 1.400€",
    portfolio: "Σύνδεσμος εικόνας portfolio (https://…)", website: "Ιστοσελίδα (προαιρετικά)",
    save: "Αποθήκευση προφίλ", saved: "Το προφίλ αποθηκεύτηκε — εμφανίζεται πλέον στον κατάλογο.",
    inquiriesTitle: "Αιτήματα για εσάς", inquiriesNone: "Κανένα αίτημα ακόμη. Τα ζευγάρια σας βρίσκουν στον κατάλογο και στέλνουν αιτήματα μέσω Kalesma.",
    noContacts: "Τα στοιχεία επικοινωνίας των ζευγαριών παραμένουν στην Kalesma έως την επιβεβαίωση της κράτησης — η ομάδα μας αναλαμβάνει την επικοινωνία για εσάς.",
    reqDate: "Ημερομηνία εκδήλωσης", reqGuests: "Καλεσμένοι", reqMsg: "Μήνυμα", reqOffer: "Προσφορά", reply: "Απάντηση (από Kalesma)",
    stSent: "Νέο", stAnswered: "Απαντήθηκε", stAccepted: "Αποδεκτό", stDeclined: "Απορρίφθηκε", stClosed: "Κλειστό",
  },

};

const it: Dict = {
  brand: { tagline: "Partecipazione di Nozze" },
  eventTypes: { eyebrow: "Non solo matrimoni", title: "Una piattaforma per ogni festa", items: [{ t: "Matrimoni", d: "Inviti, RSVP, libro degli auguri, lista nozze e professionisti." }, { t: "Battesimi", d: "Padrini, chiesa e ricevimento, auguri e foto." }, { t: "Feste per bambini", d: "Inviti veloci, presenze e allergie per ogni piccolo ospite." }, { t: "Celebrazioni", d: "Fidanzamenti, anniversari e onomastici con gli stessi strumenti." }] },
  nav: { features: "Funzionalità", pricing: "Prezzi", professionals: "Professionisti", getStarted: "Inizia", language: "Lingua", guests: "Invitati", invitation: "Partecipazione", day: "Giorno del Matrimonio", vendorPortal: "Portale" },
  hero: {
    eyebrow: "La piattaforma per matrimoni tutto-in-uno",
    subtitle: "L'ecosistema completo per la gestione di eventi e ospiti che unisce sposi, invitati e professionisti in un'unica elegante piattaforma.",
    plan: "Organizza il tuo Matrimonio",
    demo: "Vedi Demo RSVP",
  },
  features: {
    eyebrow: "Tutto ciò che ti serve",
    title: "Una piattaforma, infinite possibilità",
    subtitle: "Dalle liste degli invitati ai tableau, dalle partecipazioni alle gallerie fotografiche — Kalesma pensa a tutto.",
    items: [
      { t: "Lista Invitati Intelligente", d: "Monitora RSVP, preferenze alimentari e accompagnatori in tempo reale." },
      { t: "Inviti via Viber & SMS", d: "Invia messaggi gratuitamente con PDF automatici con codice QR." },
      { t: "Tableau Visivo", d: "Disposizione dei tavoli drag-and-drop con assegnazione in un clic." },
      { t: "Integrazione Google Maps", d: "Mappe di cerimonia e ricevimento con navigazione GPS in un tocco." },
      { t: "Foto AI", d: "Galleria QR dal vivo dove gli ospiti caricano le foto dell'evento." },
      { t: "Elenco Professionisti", d: "Scopri e prenota location, DJ, catering e fotografi." },
    ],
  },
  vendors: {
    eyebrow: "Per i professionisti",
    title: "Elenco Professionisti",
    subtitle: "Trova i professionisti che daranno vita al tuo matrimonio.",
    cta: "Registrati come Professionista",
    cats: ["Fotografi", "DJ / Musica", "Tenute / Location", "Catering", "Allestimenti floreali", "Decor", "Bellezza sposa", "Torte & candy bar", "Bomboniere & regali"],
  },
  pricing: {
    eyebrow: "Prezzi semplici",
    title: "Pacchetti per ogni matrimonio",
    early: "Prezzi di presentazione per i primi 50 sposi",
    spotsLeft: "Restano solo {n} posti!",
    earlyOver: "Il prezzo di presentazione è terminato — valgono i prezzi regolari",
    popular: "Il più scelto",
    note: "I prezzi di presentazione valgono per i primi 50 sposi, poi salgono automaticamente agli importi regolari (Standard €149, Premium €299).",
    regularNote: "I prezzi di presentazione sono terminati. Valgono i prezzi regolari: Standard €149, Premium €299 — un solo pagamento per matrimonio.",
    regularPrices: ["0€", "149€", "299€"],
    plans: [
      { name: "Gratis", price: "0€", cta: "Inizia Gratis", f: ["Fino a 40 invitati", "Gestione lista invitati", "Pagina RSVP pubblica", "Integrazione Google Maps"] },
      { name: "Standard", price: "79€", cta: "Scegli Standard", f: ["Fino a 150 invitati", "Tutto del piano Gratis", "Invio Viber & SMS", "Tableau dei tavoli", "Partecipazioni PDF"] },
      { name: "Premium", price: "149€", cta: "Scegli Premium", f: ["Invitati illimitati", "Tutto del piano Standard", "Foto AI", "Elenco professionisti", "Supporto prioritario"] },
    ],
  },
  footer: { terms: "Termini di Servizio", privacy: "Privacy", refund: "Politica di Rimborso" },
  guestbook: { eyebrow: "Libro degli Auguri Digitale", title: "Lascia i tuoi auguri", subtitle: "Scansiona il QR sul tuo tavolo, scrivi un augurio e condividi le tue foto con gli sposi.", name: "Il tuo nome", message: "Il tuo augurio", photo: "Aggiungi una foto (facoltativa, max 8MB)", send: "Invia augurio", sending: "Invio…", thanks: "Grazie! Il tuo augurio è stato aggiunto.", empty: "Sii il primo a lasciare un augurio.", nameReq: "Inserisci nome e augurio.", tooBig: "La foto deve essere inferiore a 8MB.", failed: "Qualcosa è andato storto. Riprova.", qr: "QR per i tavoli", qrHint: "Stampalo e posizionalo sui tavoli.", print: "Stampa QR", open: "Libro degli Auguri", note: "Auguri e foto sono visibili a chiunque abbia questo link." },
  auth: {
    signIn: "Accedi", signUp: "Crea account", email: "Email", password: "Password", name: "Nome e cognome",
    submitIn: "Accedi", submitUp: "Crea account", switchToUp: "Non hai un account? Creane uno", switchToIn: "Hai già un account? Accedi",
    welcome: "Benvenuti su Kalesma", sub: "Organizza ogni dettaglio del tuo grande giorno in un unico posto.",
    invalidEmail: "Inserisci un'email valida", shortPw: "La password deve avere almeno 6 caratteri", nameReq: "Inserisci il tuo nome",
    checkEmail: "Quasi fatto! Abbiamo inviato un link di conferma a", signedIn: "Hai effettuato l'accesso come", logout: "Esci", account: "Il mio account", save: "Salva", saved: "Salvato", badLogin: "Email o password errati", exists: "Questa email è già registrata", unconfirmed: "Conferma prima la tua email", genericErr: "Qualcosa è andato storto. Riprova", loading: "Attendere…", soon: "Gli account arriveranno presto. Abbiamo registrato la tua richiesta e ti contatteremo a", back: "Torna alla home",
  },
  rsvp: {
    invited: "Siete invitati al matrimonio di", title: "Maria & Nikos — Il giorno del nostro matrimonio", deadline: "Vi preghiamo di confermare la presenza entro il 15 agosto 2026.", date: "Sabato 12 settembre 2026 alle 18:30", ceremony: "Cerimonia", reception: "Ricevimento",
    ceremonyPlace: "Chiesa di Agios Nikolaos, Anavyssos", receptionPlace: "Tenuta Orizontes, Koropi",
    directions: "Indicazioni", question: "Parteciperai?", yes: "Accetto con gioia", no: "Purtroppo non posso",
    guests: "Numero di ospiti", diet: "Preferenze alimentari (facoltativo)", send: "Invia RSVP", name: "Il tuo nome",
    thanksYes: "Grazie! Non vediamo l'ora di festeggiare con te.", thanksNo: "Grazie per avercelo fatto sapere. Ci mancherai.",
    demo: "Invito dimostrativo", nameReq: "Inserisci il tuo nome", change: "Modifica risposta",
    companions: "Accompagnatori / bambini (un nome per riga)", companionsPh: "es. Maria\nGiorgio (bambino)",
  },
  legal: {
    termsTitle: "Termini di Servizio", privacyTitle: "Informativa sulla Privacy", refundTitle: "Politica di Rimborso", updated: "Ultimo aggiornamento: ottobre 2026",
    terms: [
      "Kalesma è gestita da Aggeliki Karbela (persona fisica). Contatti del fornitore: kalesmaonline@gmail.com. I presenti termini regolano l'uso della piattaforma da parte di coppie, ospiti e professionisti.",
      "Kalesma concede un diritto personale di utilizzo della piattaforma per organizzare e gestire eventi leciti. Gli utenti devono rispettare i diritti e la privacy altrui.",
      "I professionisti registrati devono fornire informazioni accurate sulla propria attività e sui servizi, mantenere aggiornato il profilo e possedere le autorizzazioni necessarie. La registrazione non costituisce una garanzia o approvazione da parte di Kalesma.",
      "Per ogni prenotazione confermata tramite la piattaforma si applica una commissione di servizio del 5%. Una richiesta di preventivo non è una prenotazione confermata. Il servizio, l'importo concordato e la commissione sono comunicati prima della conferma.",
"Gli utenti sono responsabili degli auguri, delle foto e degli altri contenuti caricati. Devono avere i diritti e i permessi necessari e non pubblicare contenuti illeciti, offensivi o che violino la privacy.",
      "I pagamenti una tantum dei pacchetti (Standard, VIP/Pro) sono elaborati dal nostro fornitore di pagamenti, che agisce come venditore (merchant of record) e gestisce l'IVA e le ricevute. Le condizioni di rimborso sono indicate nella Politica di Rimborso.",
      "Per domande sui termini, contatta kalesmaonline@gmail.com."
],
    refund: [
      "La presente politica di rimborso si applica agli acquisti una tantum dei pacchetti della piattaforma Kalesma (Standard e VIP/Pro), gestita da Aggeliki Karbela (persona fisica).",
      "I pagamenti sono elaborati dal nostro fornitore di pagamenti in qualità di venditore (merchant of record), che gestisce l'IVA e emette le ricevute. Per questo il nome indicato sulla ricevuta può differire da Kalesma.",
      "Puoi richiedere un rimborso completo entro 14 giorni dall'acquisto, a condizione di non aver ancora attivato alcuna funzionalità a pagamento del pacchetto (invito con lista invitati, link RSVP, libro degli ospiti, strumenti di organizzazione).",
      "Dopo l'attivazione di una funzionalità a pagamento o lo svolgimento dell'evento, l'acquisto non è rimborsabile, poiché il servizio è stato interamente fornito.",
      "Le richieste di rimborso vanno inviate a kalesmaonline@gmail.com con l'email d'acquisto e il codice ordine. I rimborsi approvati vengono accreditati sul metodo di pagamento originale entro 14 giorni lavorativi.",
      "Il pacchetto Free è gratuito e non prevede pagamenti; questi termini non lo riguardano."
],
    privacy: [
      "Le risposte RSVP, i nomi degli invitati, le email e gli auguri nel Libro degli Ospiti sono raccolti esclusivamente per gestire l'evento.",
      "Questi dati non sono condivisi con terzi, venduti o usati per pubblicità o promozioni.",
      "I dati dell'account consentono l'accesso alla piattaforma. L'accesso ai dati personali dell'evento è limitato alle persone autorizzate a gestirlo.",
"Ai sensi del GDPR, puoi richiedere accesso, rettifica, esportazione o cancellazione dei tuoi dati personali scrivendo a kalesmaonline@gmail.com. Le richieste sono gestite secondo la normativa vigente.",
      "Il titolare del trattamento dei dati personali elaborati tramite la piattaforma è Aggeliki Karbela (persona fisica). Utilizziamo solo la memorizzazione essenziale per mantenere l'accesso e la preferenza di lingua."
],
  },
  admin: {
    title: "Admin Panel",
    sub: "Approva i professionisti, segui la commissione del 5% e il contatore dei primi 50.",
    counterTitle: "Primi 50 sposi", placesLeft: "posti disponibili", paidSignups: "pagamenti registrati",
    earlyActive: "Sono attivi i prezzi di presentazione", regularActive: "Sono attivi i prezzi regolari",
    applicationsTitle: "Candidature dei professionisti", applicationsNone: "Nessuna candidatura.",
    approve: "Approva", reject: "Rifiuta", pending: "In attesa", approved: "Approvata", rejected: "Rifiutata",
    notePlaceholder: "Nota per il professionista (facoltativa)",
    ledgerTitle: "Prenotazioni confermate e commissione 5%", ledgerNone: "Nessuna prenotazione registrata.",
    couple: "Coppia", professional: "Professionista", category: "Categoria", date: "Data",
    bookingValue: "Valore prenotazione", commission: "Commissione 5%", status: "Stato",
    total: "Totale", outstanding: "Commissione da riscuotere", markedPaid: "Incassata",
    addBooking: "Registra una prenotazione confermata", amount: "Importo (€)", note: "Nota (facoltativa)",
    saveBooking: "Salva prenotazione",
    paymentsTitle: "Pagamenti", paymentsNone: "Nessun pagamento registrato.", package: "Pacchetto",
    savePayment: "Registra pagamento", paymentsHint: "I pagamenti con carta compileranno questo elenco automaticamente.",
    error: "Qualcosa è andato storto. Riprova.", actions: "Azioni",
  },
  vendorApply: {
    title: "Iscriviti come professionista",
    sub: "Descrivi il tuo lavoro. Ogni candidatura viene verificata prima di comparire nell'elenco.",
    business: "Nome attività", city: "Città / zona", description: "Sul tuo lavoro",
    phone: "Telefono (non visibile pubblicamente)", email: "Email (non visibile pubblicamente)", website: "Sito web (facoltativo)",
    priceFrom: "Prezzo di partenza (€)", submit: "Invia candidatura", submitted: "La tua candidatura è stata inviata per la verifica.",
    required: "Completa i campi obbligatori (almeno 20 caratteri sul tuo lavoro).",
    privacy: "I contatti restano nascosti fino alla conferma di una prenotazione.",
    statusTitle: "Le tue candidature", statusNone: "Non hai ancora inviato candidature.",
  },
  guests: {
    title: "Lista Invitati", sub: "Aggiungi i tuoi invitati, copia il loro link RSVP privato e segui le risposte in tempo reale.",
    addTitle: "Aggiungi invitato", name: "Nome dell'invitato", namePh: "es. Maria Rossi", party: "Persone", add: "Aggiungi",
    empty: "Nessun invitato ancora. Aggiungi il primo invitato qui sopra.",
    privateLink: "Link RSVP privato", copy: "Copia", copied: "Copiato!",
    stWaiting: "In attesa di risposta", stYes: "Parteciperà", stNo: "Non parteciperà",
    delete: "Elimina", deleteAll: "Elimina tutti i dati degli invitati (GDPR)", deleteAllConfirm: "Eliminare definitivamente tutti gli invitati e le risposte RSVP? L'operazione non è annullabile.",
    err: "Qualcosa è andato storto. Riprova.",
    confirmed: "confermati", people: "persone",
    remind: "Promemoria (WhatsApp)", remindMsg: "Ciao! Ecco il tuo link personale per confermare la presenza al nostro matrimonio: {link}",
    exportCatering: "Report catering & alimentare (CSV)",
    companions: "Accompagnatori",
    logisticsTitle: "Hotel & navetta per i tuoi invitati", logisticsSub: "Visibile sulla pagina RSVP dei tuoi invitati al posto delle informazioni d'esempio.",
    hotels: "Hotel (uno per riga)", hotelsPh: "es. Hotel Egeo, Anavyssos — 10% di sconto con codice KALESMA",
    shuttle: "Navetta / trasporto", shuttlePh: "es. Navetta gratuita dalla chiesa alle 20:30",
    discount: "Codice sconto", logisticsSave: "Salva", logisticsSaved: "Salvato",
    thanksMark: "Segna come ringraziato", thanked: "Ringraziato ✓", thanksCopy: "Copia messaggio di ringraziamento",
    thanksTemplate: "Grazie di cuore per aver festeggiato con noi, {name}! La tua presenza ha reso il nostro giorno davvero speciale.",
  },
  registry: {
    title: "Lista Nozze", sub: "Aggiungi il tuo IBAN / IRIS così gli invitati lo vedono subito dopo la conferma della presenza.",
    iban: "IBAN", iris: "IRIS (telefono)", note: "Nota (facoltativo)", notePh: "es. Grazie per il regalo!",
    save: "Salva", saved: "Salvato", copy: "Copia", copied: "Copiato!", notSet: "La coppia non ha ancora aggiunto i propri dati bancari.",
  },
  invitation: {
    title: "La tua Partecipazione", sub: "Partecipazione a due facce con codice QR che i tuoi invitati possono scansionare. Stampala o condividila in PDF.",
    print: "Stampa / Salva in PDF", qrHint: "Il codice QR apre la tua pagina RSVP.", sideFront: "Fronte", sideBack: "Retro",
  },
  notFound: { title: "Pagina non trovata", body: "La pagina che cerchi non esiste o è stata spostata.", home: "Vai alla home" },
  day: {
    title: "Giorno del Matrimonio", sub: "Tableau dei tavoli, check-in all'ingresso, programma della giornata e liste musicali.",
    seating: "Tableau dei tavoli", seatingSub: "Assegna gli invitati confermati ai tavoli.", table: "Tavolo", unseated: "Senza tavolo", seatedOf: "invitati assegnati",
    checkin: "Check-in all'ingresso", checkinSub: "Segna gli invitati quando arrivano al ricevimento.", arrived: "Arrivato", markIn: "È arrivato", checkedInCount: "presenti",
    timeline: "Programma della giornata", timelineSub: "Programma minuto per minuto per i tuoi fornitori.", timePh: "Ora", event: "Momento", add: "Aggiungi", empty: "Ancora niente qui.", err: "Salvataggio non riuscito. Riprova.",
    songs: "Liste musicali", songsSub: "Condividi con il DJ la lista dei desideri e i brani da non suonare.", play: "Lista desideri", avoid: "Da NON suonare", songTitle: "Brano", artist: "Artista (facoltativo)",
  },
  vendorPortal: {
    title: "Portale Professionista", sub: "Gestisci il tuo profilo pubblico e segui le richieste che ti arrivano.",
    statusNone: "Non hai ancora inviato una candidatura.", applyCta: "Candidati come professionista",
    pending: "La tua candidatura è in verifica. Il tuo profilo si apre dopo l'approvazione.",
    rejected: "La tua candidatura non è stata approvata.", reviewNote: "Nota di revisione",
    profileTitle: "Profilo pubblico", business: "Nome attività", city: "Città / zona", description: "Sul tuo lavoro",
    priceFrom: "Prezzo di partenza (€)", packages: "Pacchetti (uno per riga)", packagesPh: "es. Pacchetto Silver — 800€\nPacchetto Gold — 1.400€",
    portfolio: "Link immagine portfolio (https://…)", website: "Sito web (facoltativo)",
    save: "Salva profilo", saved: "Profilo salvato — ora compare nell'elenco.",
    inquiriesTitle: "Richieste per te", inquiriesNone: "Nessuna richiesta. Le coppie ti trovano nell'elenco e inviano richieste tramite Kalesma.",
    noContacts: "I contatti delle coppie restano a Kalesma fino alla conferma della prenotazione — il nostro team gestisce la comunicazione per te.",
    reqDate: "Data evento", reqGuests: "Invitati", reqMsg: "Messaggio", reqOffer: "Offerta", reply: "Risposta (di Kalesma)",
    stSent: "Nuova", stAnswered: "Risposta inviata", stAccepted: "Accettata", stDeclined: "Rifiutata", stClosed: "Chiusa",
  },

};

export const dictionaries: Record<Lang, Dict> = { en, el, it };
const STORAGE_KEY = "kalesma-lang";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const I18nContext = createContext<Ctx>({ lang: "en", t: en, setLang: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
    if (saved && saved in dictionaries) setLangState(saved);
    else if (navigator.language?.toLowerCase().startsWith("el")) setLangState("el");
    else if (navigator.language?.toLowerCase().startsWith("it")) setLangState("it");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* ignore */ }
  }, []);

  return <I18nContext.Provider value={{ lang, t: dictionaries[lang], setLang }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
