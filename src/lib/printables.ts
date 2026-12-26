// Browser-safe printable products. Prices here are display copies; create_printable_order sets the real amount.
import type { Lang } from "@/lib/i18n";

export type PrintableFile = "planner" | "guestbook";
export type PrintableProduct = PrintableFile | "bundle";

export const PRINTABLE_PRICES: Record<PrintableProduct, number> = { planner: 7, guestbook: 6, bundle: 11 };
export const PRINTABLE_PRODUCTS: PrintableProduct[] = ["planner", "guestbook", "bundle"];

/** Which PDF files an order unlocks. */
export const filesFor = (p: PrintableProduct): PrintableFile[] => (p === "bundle" ? ["planner", "guestbook"] : [p]);

/** A product can be sold only when every file it includes has been uploaded. */
export const canSell = (p: PrintableProduct, available: Partial<Record<PrintableFile, boolean>>) => filesFor(p).every((f) => available[f] === true);

/** An order lets its buyer download a file only once it is paid and covers that file. */
export const canDownload = (order: { status: string; product: string }, file: PrintableFile) =>
  order.status === "paid" && PRINTABLE_PRODUCTS.includes(order.product as PrintableProduct) && filesFor(order.product as PrintableProduct).includes(file);

export const isPrintableProduct = (v: unknown): v is PrintableProduct => typeof v === "string" && (PRINTABLE_PRODUCTS as string[]).includes(v);
export const isPrintableFile = (v: unknown): v is PrintableFile => v === "planner" || v === "guestbook";

type L = Record<Lang, string>;
export const PRINTABLES_LABEL: L = { el: "Εκτυπώσιμα PDF", en: "Printables", it: "Stampabili" };

export const PRINTABLES_TEASER: L = {
  el: "Οργανώνετε από το εξωτερικό; Δείτε τα εκτυπώσιμα Planner και Guest Book →",
  en: "Planning from abroad? See our printable Planner and Guest Book →",
  it: "Organizzate dall'estero? Scoprite Planner e Guest Book stampabili →",
};

export const PRINTABLE_NAMES: Record<PrintableProduct, string> = {
  planner: "Greece Destination Wedding Planner",
  guestbook: "Our Wedding in Greece – Guest Book",
  bundle: "Planner + Guest Book",
};

export const PRINTABLES_COPY = {
  el: {
    title: "Εκτυπώσιμα για γάμο στην Ελλάδα",
    intro: "Δύο εκτυπώσιμα PDF A4 για να οργανώσετε τον γάμο σας στην Ελλάδα και να κρατήσετε τις ευχές των καλεσμένων. Τα αρχεία είναι στα αγγλικά.",
    pages: "111 σελίδες · PDF A4 · QR προς το Kalesma · για προσωπική χρήση",
    desc: {
      planner: "Παρακολούθηση προϋπολογισμού, λίστες ανά μήνα, αρχείο εγγράφων, σύγκριση επαγγελματιών, ταξίδια καλεσμένων και πλάνο τραπεζιών.",
      guestbook: "Σελίδες για ευχές και συμβουλές, μαζί με πλαίσια φωτογραφιών, για να σας αφήσουν οι καλεσμένοι κάτι να κρατήσετε.",
      bundle: "Και τα δύο PDF μαζί σε καλύτερη τιμή.",
    },
    buy: "Αγορά", unavailable: "Σύντομα διαθέσιμο",
    exception: "Ψηφιακό περιεχόμενο: με την αγορά ζητάτε άμεση πρόσβαση και, μόλις κατεβάσετε το αρχείο, χάνετε το δικαίωμα υπαναχώρησης 14 ημερών.",
    consent: "Ζητώ άμεση πρόσβαση στο ψηφιακό περιεχόμενο και αναγνωρίζω ότι χάνω το δικαίωμα υπαναχώρησης 14 ημερών μόλις το κατεβάσω.",
    consentNeeded: "Τσεκάρετε το κουτάκι για να συνεχίσετε.",
    signIn: "Συνδεθείτε για να αγοράσετε", paid: "Έκανα την πληρωμή",
    sent: "Ευχαριστούμε! Η παραγγελία καταγράφηκε. Μόλις επιβεβαιώσουμε την πληρωμή, το αρχείο θα εμφανιστεί εδώ, στην ενότητα «Οι λήψεις μου», σε αυτή τη σελίδα.",
    mine: "Οι λήψεις μου", where: "Μετά την επιβεβαίωση της πληρωμής, τα αρχεία σας βρίσκονται εδώ. Ο σύνδεσμος λήψης ισχύει λίγα λεπτά· πατήστε ξανά όποτε χρειαστεί.",
    pending: "Αναμονή επιβεβαίωσης πληρωμής", download: "Λήψη", fail: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.", close: "Κλείσιμο",
  },
  en: {
    title: "Printables for your wedding in Greece",
    intro: "Two A4 printable PDFs to plan your wedding in Greece and keep your guests' wishes. The files are in English.",
    pages: "111 pages · A4 PDF · QR to Kalesma · personal use",
    desc: {
      planner: "Budget trackers, month-by-month checklists, a paperwork log, vendor comparisons, guest travel and seating plans.",
      guestbook: "Pages for wishes and advice, plus photo frames, so your guests leave you something to keep.",
      bundle: "Both PDFs together at a better price.",
    },
    buy: "Buy", unavailable: "Coming soon",
    exception: "Digital content: by buying you ask for immediate access, and once you download the file you lose the 14-day right of withdrawal.",
    consent: "I ask for immediate access to the digital content and acknowledge that I lose my 14-day right of withdrawal once I download it.",
    consentNeeded: "Please tick the box to continue.",
    signIn: "Sign in to buy", paid: "I have paid",
    sent: "Thank you! Your order is recorded. Once we confirm your payment, the file will appear right here on this page under “My downloads”.",
    mine: "My downloads", where: "After your payment is confirmed, your files are here. Each download link works for a few minutes; tap again whenever you need it.",
    pending: "Waiting for payment confirmation", download: "Download", fail: "Something went wrong. Please try again.", close: "Close",
  },
  it: {
    title: "Stampabili per il vostro matrimonio in Grecia",
    intro: "Due PDF A4 stampabili per organizzare il matrimonio in Grecia e conservare gli auguri degli ospiti. I file sono in inglese.",
    pages: "111 pagine · PDF A4 · QR per Kalesma · uso personale",
    desc: {
      planner: "Gestione del budget, checklist mese per mese, registro dei documenti, confronto tra fornitori, viaggi degli ospiti e disposizione dei tavoli.",
      guestbook: "Pagine per auguri e consigli, con cornici per foto, così gli ospiti vi lasciano un ricordo da conservare.",
      bundle: "Entrambi i PDF insieme a un prezzo migliore.",
    },
    buy: "Acquista", unavailable: "Presto disponibile",
    exception: "Contenuto digitale: acquistando chiedete l'accesso immediato e, una volta scaricato il file, perdete il diritto di recesso di 14 giorni.",
    consent: "Chiedo l'accesso immediato al contenuto digitale e riconosco di perdere il diritto di recesso di 14 giorni una volta scaricato.",
    consentNeeded: "Spunta la casella per continuare.",
    signIn: "Accedi per acquistare", paid: "Ho pagato",
    sent: "Grazie! L'ordine è registrato. Appena confermato il pagamento, il file comparirà qui in questa pagina, in «I miei download».",
    mine: "I miei download", where: "Dopo la conferma del pagamento, i file sono qui. Ogni link di download vale pochi minuti; toccate di nuovo quando serve.",
    pending: "In attesa di conferma del pagamento", download: "Scarica", fail: "Qualcosa è andato storto. Riprova.", close: "Chiudi",
  },
} as const;
