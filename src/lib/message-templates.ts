import type { Lang } from "@/lib/i18n";
import type { EventKind } from "@/lib/invitation-themes";

/** Ready-made invitation messages per event type. Each fits the 300-character message field. */
export type MessageTemplate = { id: string; label: Record<Lang, string>; text: Record<Lang, string> };
export const MESSAGE_MAX = 300;

export const MESSAGE_TEMPLATES: Record<EventKind, MessageTemplate[]> = {
  wedding: [
    { id: "wedding-classic", label: { el: "Κλασικό", en: "Classic", it: "Classico" }, text: {
      el: "Με ιδιαίτερη χαρά σας προσκαλούμε να τιμήσετε με την παρουσία σας τον γάμο μας και να μοιραστείτε μαζί μας την ευτυχία αυτής της ημέρας.",
      en: "With great joy we invite you to honour us with your presence at our wedding and to share the happiness of this day with us.",
      it: "Con grande gioia vi invitiamo a onorarci della vostra presenza al nostro matrimonio e a condividere con noi la felicità di questo giorno." } },
    { id: "wedding-romantic", label: { el: "Ρομαντικό", en: "Romantic", it: "Romantico" }, text: {
      el: "Δύο καρδιές, ένας δρόμος. Λέμε το «ναι» και θα χαρούμε πολύ να είστε δίπλα μας την πιο όμορφη μέρα της ζωής μας.",
      en: "Two hearts, one path. We are saying “yes”, and we would be so happy to have you by our side on the most beautiful day of our lives.",
      it: "Due cuori, una strada. Ci diciamo «sì» e saremo felici di avervi accanto nel giorno più bello della nostra vita." } },
    { id: "wedding-modern", label: { el: "Λιτό / σύγχρονο", en: "Simple / modern", it: "Semplice / moderno" }, text: {
      el: "Παντρευόμαστε! Ελάτε να το γιορτάσουμε μαζί.",
      en: "We're getting married! Come celebrate with us.",
      it: "Ci sposiamo! Venite a festeggiare con noi." } },
    { id: "wedding-parents", label: { el: "Από τους γονείς", en: "From the parents", it: "Dai genitori" }, text: {
      el: "Με χαρά και συγκίνηση σας προσκαλούμε στον γάμο των παιδιών μας. Η παρουσία σας θα μας τιμήσει ιδιαίτερα.",
      en: "With joy and emotion we invite you to our children's wedding. Your presence would honour us greatly.",
      it: "Con gioia ed emozione vi invitiamo al matrimonio dei nostri figli. La vostra presenza ci onorerà moltissimo." } },
  ],
  christening: [
    { id: "christening-sweet", label: { el: "Γλυκό / παιχνιδιάρικο", en: "Sweet / playful", it: "Dolce / giocoso" }, text: {
      el: "Ήρθε η ώρα να πάρω το όνομά μου! Σας περιμένω να γιορτάσουμε μαζί με γλυκά, χαμόγελα και πολλή αγάπη.",
      en: "It's time for me to get my name! I can't wait to celebrate with you, with sweets, smiles and lots of love.",
      it: "È arrivato il momento di ricevere il mio nome! Vi aspetto per festeggiare insieme con dolci, sorrisi e tanto amore." } },
    { id: "christening-parents", label: { el: "Παραδοσιακό (από τους γονείς)", en: "Traditional (from the parents)", it: "Tradizionale (dai genitori)" }, text: {
      el: "Με χαρά σας προσκαλούμε στη βάπτιση του παιδιού μας και θα χαρούμε να είστε κοντά μας σε αυτή την ξεχωριστή στιγμή της οικογένειάς μας.",
      en: "We are delighted to invite you to our child's christening and would be very happy to have you with us at this special moment for our family.",
      it: "Siamo lieti di invitarvi al battesimo di nostro figlio e saremo felici di avervi con noi in questo momento speciale per la nostra famiglia." } },
    { id: "christening-baby", label: { el: "Από τη σκοπιά του μωρού", en: "From the baby", it: "Dal punto di vista del bimbo" }, text: {
      el: "Είμαι μικρός, αλλά έχω μεγάλα νέα: βαφτίζομαι! Η μαμά και ο μπαμπάς λένε πως η γιορτή δεν θα είναι ίδια χωρίς εσάς.",
      en: "I'm little, but I have big news: I'm getting christened! Mum and Dad say the party won't be the same without you.",
      it: "Sono piccolo, ma ho una grande notizia: mi battezzo! Mamma e papà dicono che la festa non sarà la stessa senza di voi." } },
    { id: "christening-godparents", label: { el: "Από τους νονούς", en: "From the godparents", it: "Dai padrini" }, text: {
      el: "Με συγκίνηση και χαρά γινόμαστε νονοί και σας προσκαλούμε να μοιραστείτε μαζί μας τη βάπτιση του βαφτιστικού μας.",
      en: "With joy and emotion we are becoming godparents, and we invite you to share our godchild's christening with us.",
      it: "Con gioia ed emozione diventiamo padrini e vi invitiamo a condividere con noi il battesimo del nostro figlioccio." } },
  ],
  "kids-party": [
    { id: "party-fun", label: { el: "Χαρούμενο", en: "Fun", it: "Allegro" }, text: {
      el: "Πάρτι, παιχνίδια και τούρτα! Έλα να γιορτάσουμε μαζί. Η διασκέδαση ξεκινά στην ώρα που γράφει η πρόσκληση, γι' αυτό μην αργήσεις!",
      en: "Party, games and cake! Come and celebrate with me. The fun starts at the time on the invitation, so don't be late!",
      it: "Festa, giochi e torta! Vieni a festeggiare con me. Il divertimento inizia all'ora indicata nell'invito, quindi non tardare!" } },
    { id: "party-parents", label: { el: "Προς τους γονείς", en: "To the parents", it: "Ai genitori" }, text: {
      el: "Σας περιμένουμε για ένα πάρτι γεμάτο παιχνίδι! Παρακαλούμε ελάτε στην ώρα που αναφέρεται, ώστε τα παιδιά να προλάβουν όλες τις δραστηριότητες.",
      en: "We're waiting for you at a party full of games! Please arrive at the stated time so the children can enjoy every activity.",
      it: "Vi aspettiamo per una festa piena di giochi! Vi preghiamo di arrivare all'ora indicata, così i bambini potranno godersi tutte le attività." } },
    { id: "party-birthday", label: { el: "Γενέθλια", en: "Birthday", it: "Compleanno" }, text: {
      el: "Γίνομαι χρονών και θέλω να το γιορτάσω μαζί σου! Φέρε καλή διάθεση και πολλά χαμόγελα, τα υπόλοιπα τα έχουμε εμείς.",
      en: "I'm having a birthday and I want to celebrate it with you! Bring a good mood and lots of smiles, we'll take care of the rest.",
      it: "Faccio il compleanno e voglio festeggiarlo con te! Porta buon umore e tanti sorrisi, al resto pensiamo noi." } },
  ],
  celebration: [
    { id: "celebration-anniversary", label: { el: "Κομψό (επέτειος)", en: "Elegant (anniversary)", it: "Elegante (anniversario)" }, text: {
      el: "Γιορτάζουμε μια ξεχωριστή επέτειο και θα ήταν τιμή μας να βρίσκεστε κοντά μας για να μοιραστούμε αναμνήσεις, χαρά και ένα ποτήρι κρασί.",
      en: "We are celebrating a special anniversary and it would be an honour to have you with us to share memories, joy and a glass of wine.",
      it: "Festeggiamo un anniversario speciale e sarebbe un onore avervi con noi per condividere ricordi, gioia e un bicchiere di vino." } },
    { id: "celebration-birthday", label: { el: "Κομψό (γενέθλια)", en: "Elegant (birthday)", it: "Elegante (compleanno)" }, text: {
      el: "Με αφορμή τα γενέθλιά μου, σας προσκαλώ σε μια βραδιά με καλή παρέα, μουσική και όμορφες στιγμές. Η παρουσία σας είναι το καλύτερο δώρο.",
      en: "To celebrate my birthday, I invite you to an evening of good company, music and lovely moments. Your presence is the best gift.",
      it: "Per festeggiare il mio compleanno vi invito a una serata di buona compagnia, musica e bei momenti. La vostra presenza è il regalo più bello." } },
    { id: "celebration-simple", label: { el: "Απλό", en: "Simple", it: "Semplice" }, text: {
      el: "Σας προσκαλούμε σε μια ξεχωριστή βραδιά. Ελάτε να περάσουμε όμορφα όλοι μαζί.",
      en: "You are invited to a special evening. Come and let's have a lovely time together.",
      it: "Siete invitati a una serata speciale. Venite, passeremo insieme dei bei momenti." } },
  ],
};
