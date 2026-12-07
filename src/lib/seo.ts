// Browser-safe SEO registry: per-page localized titles/descriptions, canonical,
// hreflang and social tags. Used by route head() and by the client language switcher.
import type { Lang } from "@/lib/i18n";

export const SITE = "https://kalesma.online";
export const OG_IMAGE = `${SITE}/og-image.jpg`;

type TD = { t: string; d: string };
export type SeoEntry = Record<Lang, TD> & { lastmod?: string; noindex?: boolean };

export const SEO: Record<string, SeoEntry> = {
  "/destination-weddings-greece": {
    el: { t: "Γάμοι στην Ελλάδα — Πολύγλωσσα προσκλητήρια & RSVP | Kalesma", d: "Οργανώστε τον γάμο σας στην Ελλάδα με ψηφιακά προσκλητήρια σε τρεις γλώσσες, RSVP, ταξιδιωτικές πληροφορίες, φωτογραφίες QR και τοπικούς επαγγελματίες." },
    en: { t: "Destination Weddings in Greece — Invitations & RSVP | Kalesma", d: "Plan your wedding in Greece with multilingual digital invitations, online RSVP, guest travel details, a live QR photo gallery and local wedding vendors." },
    it: { t: "Matrimoni in Grecia — Inviti multilingue & RSVP | Kalesma", d: "Organizzate il matrimonio in Grecia con inviti digitali multilingue, RSVP online, informazioni di viaggio, galleria foto QR e professionisti locali." },
    lastmod: "2026-11-04",
  },
  "/": {
    el: { t: "Ψηφιακό προσκλητήριο γάμου με RSVP online | Kalesma", d: "Φτιάξτε δωρεάν ψηφιακό προσκλητήριο γάμου και στείλτε το με ένα link. RSVP online, λίστα καλεσμένων και ελληνικά, αγγλικά και ιταλικά για καλεσμένους από το εξωτερικό." },
    en: { t: "Digital wedding invitations & RSVP for weddings in Greece | Kalesma", d: "Getting married in Greece? Create a free digital wedding invitation in English, Greek or Italian and keep RSVPs, travel details and photos in one link." },
    it: { t: "Inviti digitali di matrimonio & RSVP per matrimoni in Grecia | Kalesma", d: "Vi sposate in Grecia? Create gratis un invito digitale in italiano, inglese o greco e tenete RSVP, info di viaggio e foto in un solo link." },
    lastmod: "2026-11-13",
  },
  "/psifiakes-prosklisis-gamou": {
    el: { t: "Ψηφιακή πρόσκληση γάμου με RSVP online | Kalesma", d: "Ψηφιακή πρόσκληση γάμου με RSVP online, υπολογιστή budget, επαγγελματίες και live photo stream. Ξεκινήστε δωρεάν." },
    en: { t: "Digital wedding invitation with online RSVP | Kalesma", d: "Digital wedding invitation with online RSVP, budget calculator, professionals and a live photo stream. Start for free." },
    it: { t: "Invito digitale di matrimonio con RSVP online | Kalesma", d: "Invito digitale di matrimonio con RSVP online, calcolatore budget, professionisti e live photo stream. Inizia gratis." },
    lastmod: "2026-10-28",
  },
  "/psifiakes-prosklisis-vaptisis": {
    el: { t: "Ψηφιακές προσκλήσεις βάπτισης με RSVP | Kalesma", d: "Ψηφιακή πρόσκληση βάπτισης σε λίγα λεπτά: στείλτε τη με WhatsApp ή email και δείτε ποιος έρχεται. Δωρεάν έναρξη." },
    en: { t: "Digital christening invitations with RSVP | Kalesma", d: "Create a christening invitation in minutes, send it via WhatsApp or email and see who is coming. Free to start." },
    it: { t: "Inviti digitali per battesimo con RSVP | Kalesma", d: "Crea un invito di battesimo in pochi minuti, invialo via WhatsApp o email e scopri chi viene. Inizio gratuito." },
    lastmod: "2026-10-28",
  },
  "/psifiakes-prosklisis-paidiko-party": {
    el: { t: "Ψηφιακές προσκλήσεις για παιδικό πάρτι | Kalesma", d: "Χαρούμενη ψηφιακή πρόσκληση για παιδικό πάρτι με RSVP: οι γονείς απαντούν με ένα κλικ. Φτιάξτε τη δωρεάν." },
    en: { t: "Digital kids' party invitations with RSVP | Kalesma", d: "A cheerful digital kids' party invitation with RSVP: parents reply in one tap. Create yours for free." },
    it: { t: "Inviti digitali per feste di bambini | Kalesma", d: "Un invito digitale allegro per la festa dei bambini con RSVP: i genitori rispondono con un tocco. Crealo gratis." },
    lastmod: "2026-10-28",
  },
  "/vendors": {
    el: { t: "Επαγγελματίες γάμου & βάπτισης | Kalesma", d: "Φωτογράφοι, DJ, κτήματα, catering, στολισμός και άλλοι επαγγελματίες. Ζητήστε προσφορές σε ένα μέρος." },
    en: { t: "Wedding & christening professionals | Kalesma", d: "Photographers, DJs, venues, catering, decor and more. Request quotes and compare offers in one place." },
    it: { t: "Professionisti per matrimoni e battesimi | Kalesma", d: "Fotografi, DJ, location, catering, decorazioni e altro. Richiedi preventivi e confronta offerte in un posto." },
  },
  "/for-professionals": {
    el: { t: "Για επαγγελματίες γάμου | Kalesma", d: "Δωρεάν καταχώριση στον κατάλογο του Kalesma, προαιρετική συνδρομή PRO και πρόγραμμα συνεργατών." },
    en: { t: "For wedding professionals | Kalesma", d: "Free listing in the Kalesma directory, an optional PRO subscription and a partner programme." },
    it: { t: "Per i professionisti del matrimonio | Kalesma", d: "Inserimento gratuito nel catalogo Kalesma, abbonamento PRO facoltativo e programma partner." },
  },
  "/digital-invitations": {
    el: { t: "Ψηφιακά προσκλητήρια με RSVP και QR | Kalesma", d: "Ψηφιακά προσκλητήρια για γάμο και εκδηλώσεις με RSVP, QR και αποστολή σε WhatsApp ή email." },
    en: { t: "Digital invitations with RSVP and QR | Kalesma", d: "Digital invitations for weddings and events with RSVP, QR codes and sharing via WhatsApp or email." },
    it: { t: "Inviti digitali con RSVP e QR | Kalesma", d: "Inviti digitali per matrimoni ed eventi con RSVP, codice QR e invio via WhatsApp o email." },
  },
  "/digital-christening-invitations": {
    el: { t: "Προσκλητήρια βάπτισης online | Kalesma", d: "Online προσκλητήρια βάπτισης με RSVP και QR για την εκκλησία και τη δεξίωση." },
    en: { t: "Online christening invitations | Kalesma", d: "Online christening invitations with RSVP and QR for the church and the reception." },
    it: { t: "Inviti di battesimo online | Kalesma", d: "Inviti di battesimo online con RSVP e QR per la chiesa e il ricevimento." },
  },
  "/godparents": {
    el: { t: "Οδηγός για νονούς και κουμπάρους | Kalesma", d: "Τι χρειάζεται να ξέρουν οι νονοί και οι κουμπάροι: έθιμα, λίστα και πρακτικές συμβουλές." },
    en: { t: "Guide for godparents and best men | Kalesma", d: "What godparents and best men should know: customs, checklists and practical tips." },
    it: { t: "Guida per padrini e testimoni | Kalesma", d: "Cosa devono sapere padrini e testimoni: usanze, liste e consigli pratici." },
  },
  "/budget": {
    el: { t: "Υπολογιστής budget γάμου | Kalesma", d: "Βάλτε το ποσό και τους καλεσμένους σας και δείτε ενδεικτική κατανομή του προϋπολογισμού ανά κατηγορία." },
    en: { t: "Wedding budget calculator | Kalesma", d: "Enter your total and guest count to see an indicative budget split by category." },
    it: { t: "Calcolatore budget matrimonio | Kalesma", d: "Inserisci il totale e il numero di ospiti per vedere una ripartizione indicativa del budget." },
  },
  "/create": {
    el: { t: "Φτιάξτε την πρόσκλησή σας δωρεάν | Kalesma", d: "Συμπληρώστε τα στοιχεία σας και δείτε ζωντανά την ψηφιακή πρόσκληση. Χωρίς πιστωτική κάρτα · Δωρεάν έναρξη." },
    en: { t: "Create your invitation for free | Kalesma", d: "Fill in your details and see your digital invitation live. No credit card · Free to start." },
    it: { t: "Crea il tuo invito gratis | Kalesma", d: "Inserisci i tuoi dati e guarda il tuo invito digitale in diretta. Nessuna carta · Inizio gratuito." },
  },
  "/vendor-apply": {
    el: { t: "Αίτηση επαγγελματία | Kalesma", d: "Υποβάλετε δωρεάν αίτηση για να εμφανιστείτε στον κατάλογο επαγγελματιών του Kalesma." },
    en: { t: "Apply as a professional | Kalesma", d: "Apply for free to be listed in the Kalesma directory of event professionals." },
    it: { t: "Candidatura professionisti | Kalesma", d: "Candidati gratis per comparire nella directory dei professionisti di Kalesma." },
  },
  "/about": {
    el: { t: "Ποιοι είμαστε | Kalesma", d: "Γνωρίστε την Αγγελική και την ιστορία πίσω από το Kalesma: ψηφιακά προσκλητήρια, RSVP και οργάνωση γάμου με ανθρώπινη φροντίδα από την Πάτρα." },
    en: { t: "About us | Kalesma", d: "Meet Angeliki and the story behind Kalesma: digital invitations, RSVP and wedding planning with a personal touch from Patras, Greece." },
    it: { t: "Chi siamo | Kalesma", d: "Conosci Angeliki e la storia di Kalesma: inviti digitali, RSVP e organizzazione del matrimonio con un tocco personale da Patrasso." },
  },
  "/contact": {
    el: { t: "Επικοινωνία | Kalesma", d: "Επικοινωνήστε με την ομάδα του Kalesma για πακέτα, επαγγελματίες ή την εκδήλωσή σας." },
    en: { t: "Contact | Kalesma", d: "Contact the Kalesma team about plans, professionals or your event." },
    it: { t: "Contatti | Kalesma", d: "Contatta il team di Kalesma per pacchetti, professionisti o il tuo evento." },
  },
  "/blog": {
    el: { t: "Άρθρα & ιδέες για γάμο και βάπτιση | Kalesma", d: "Ιδέες, οδηγοί και συμβουλές για την οργάνωση γάμου, βάπτισης και εκδηλώσεων." },
    en: { t: "Wedding & christening ideas blog | Kalesma", d: "Ideas, guides and tips for planning weddings, christenings and celebrations." },
    it: { t: "Blog di idee per matrimoni e battesimi | Kalesma", d: "Idee, guide e consigli per organizzare matrimoni, battesimi ed eventi." },
  },
  "/terms": {
    el: { t: "Όροι χρήσης | Kalesma", d: "Οι όροι χρήσης της πλατφόρμας Kalesma για ζευγάρια, καλεσμένους και επαγγελματίες." },
    en: { t: "Terms of service | Kalesma", d: "The terms for using the Kalesma platform for couples, guests and professionals." },
    it: { t: "Termini di servizio | Kalesma", d: "I termini di utilizzo della piattaforma Kalesma per coppie, ospiti e professionisti." },
  },
  "/privacy": {
    el: { t: "Πολιτική απορρήτου | Kalesma", d: "Πώς το Kalesma συλλέγει, χρησιμοποιεί και προστατεύει τα προσωπικά σας δεδομένα." },
    en: { t: "Privacy policy | Kalesma", d: "How Kalesma collects, uses and protects your personal data." },
    it: { t: "Informativa sulla privacy | Kalesma", d: "Come Kalesma raccoglie, usa e protegge i tuoi dati personali." },
  },
  "/refund": {
    el: { t: "Πολιτική επιστροφών | Kalesma", d: "Η πολιτική επιστροφής χρημάτων για τις αγορές πακέτων στο Kalesma." },
    en: { t: "Refund policy | Kalesma", d: "The refund policy for Kalesma package purchases." },
    it: { t: "Politica di rimborso | Kalesma", d: "La politica di rimborso per l'acquisto dei pacchetti Kalesma." },
  },
  "/events/wedding": {
    el: { t: "Οργάνωση γάμου online | Kalesma", d: "Πρόσκληση, RSVP, τραπέζια, πρόγραμμα και επαγγελματίες για τον γάμο σας σε ένα μέρος." },
    en: { t: "Plan your wedding online | Kalesma", d: "Invitation, RSVP, seating, timeline and professionals for your wedding in one place." },
    it: { t: "Organizza il matrimonio online | Kalesma", d: "Invito, RSVP, tavoli, programma e professionisti per il tuo matrimonio in un unico posto." },
    lastmod: "2026-10-28",
  },
  "/events/christening": {
    el: { t: "Οργάνωση βάπτισης online | Kalesma", d: "Πρόσκληση βάπτισης, RSVP, λίστα καλεσμένων και επαγγελματίες για την ημέρα του μικρού σας." },
    en: { t: "Plan a christening online | Kalesma", d: "Christening invitation, RSVP, guest list and professionals for your little one's day." },
    it: { t: "Organizza il battesimo online | Kalesma", d: "Invito di battesimo, RSVP, lista ospiti e professionisti per il giorno del tuo piccolo." },
    lastmod: "2026-10-28",
  },
  "/events/kids-party": {
    el: { t: "Οργάνωση παιδικού πάρτι | Kalesma", d: "Πρόσκληση παιδικού πάρτι με RSVP, λίστα καλεσμένων και ιδέες για μια χαρούμενη γιορτή." },
    en: { t: "Plan a kids' party | Kalesma", d: "Kids' party invitation with RSVP, guest list and ideas for a joyful celebration." },
    it: { t: "Organizza una festa per bambini | Kalesma", d: "Invito per la festa dei bambini con RSVP, lista ospiti e idee per una festa allegra." },
    lastmod: "2026-10-28",
  },
  "/events/celebration": {
    el: { t: "Οργάνωση εκδήλωσης & γιορτής | Kalesma", d: "Ψηφιακή πρόσκληση και RSVP για αρραβώνα, επέτειο, γενέθλια ή εταιρική εκδήλωση." },
    en: { t: "Plan an event or celebration | Kalesma", d: "Digital invitation and RSVP for engagements, anniversaries, birthdays or corporate events." },
    it: { t: "Organizza un evento o una festa | Kalesma", d: "Invito digitale e RSVP per fidanzamenti, anniversari, compleanni o eventi aziendali." },
    lastmod: "2026-10-28",
  },
  "/reviews": {
    el: { t: "Κριτικές χρηστών | Kalesma", d: "Διαβάστε τι λένε τα ζευγάρια και οι οικογένειες για την πλατφόρμα Kalesma και αφήστε τη δική σας κριτική." },
    en: { t: "User reviews | Kalesma", d: "Read what couples and families say about Kalesma and leave your own review." },
    it: { t: "Recensioni degli utenti | Kalesma", d: "Leggi cosa dicono le coppie e le famiglie di Kalesma e lascia la tua recensione." },
    lastmod: "2026-10-29",
  },
};

export const LANG_CODES: Lang[] = ["el", "en", "it"];

export function langFromSearch(search: unknown): Lang {
  const l = (search as { lang?: unknown } | undefined)?.lang;
  return l === "en" || l === "it" ? l : "el";
}

const hrefFor = (path: string, l: Lang) => `${SITE}${path === "/" ? "/" : path}${l === "el" ? "" : `?lang=${l}`}`;

/** Full head (meta + links) for a public, indexable page. */
export function seoHead(path: string, opts: { lang?: Lang; type?: string; title?: string; description?: string; image?: string } = {}) {
  const lang = opts.lang ?? "el";
  const e = SEO[path];
  const title = opts.title ?? e?.[lang].t ?? "Kalesma";
  const description = opts.description ?? e?.[lang].d ?? "";
  const url = hrefFor(path, lang);
  const image = opts.image ?? OG_IMAGE;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: opts.type ?? "website" },
      { property: "og:url", content: url },
      { property: "og:locale", content: lang === "el" ? "el_GR" : lang === "it" ? "it_IT" : "en_US" },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Στολισμένο τραπέζι δεξίωσης — Kalesma" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
    ],
    links: [
      { rel: "canonical", href: url },
      ...LANG_CODES.map((l) => ({ rel: "alternate", hrefLang: l, href: hrefFor(path, l) })),
      { rel: "alternate", hrefLang: "x-default", href: hrefFor(path, "el") },
    ],
  };
}

/** Head for private / guest-only pages that must not be indexed. */
export function noindexHead(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  };
}
