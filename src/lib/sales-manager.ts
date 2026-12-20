/**
 * AI Sales Manager: browser-safe rules. Pure functions only, so the selection rules, the caps,
 * the consent checks and the checks on AI output are tested without a database or a model.
 */
export const FREE_GUEST_LIMIT = 20;
export const HOT_GUEST_THRESHOLD = 16;
export const SALES_WEEK_MS = 7 * 86400_000;
export const DEFAULT_DAILY_CAP = 30;
export const MAX_DAILY_CAP = 200;
/** New AI drafts prepared per scheduled run, per group. Keeps one run short and its cost bounded. */
export const DRAFTS_PER_RUN = 5;
export const B2B_NAMES_MAX = 6;
export const QUICK_REPLY_MAX = 2000;

export type CoupleTrigger = "guests16" | "checklist" | "invitation48";
export const TRIGGER_LABEL: Record<CoupleTrigger, string> = {
  guests16: "Έφτασε 16+ καλεσμένους (όριο δωρεάν: 20)",
  checklist: "Κατέβασε το Checklist 12 μηνών πριν από 3+ ημέρες",
  invitation48: "Έφτιαξε δωρεάν προσκλητήριο πριν από 48+ ώρες",
};
const TRIGGER_SCORE: Record<CoupleTrigger, number> = { guests16: 3, checklist: 2, invitation48: 1 };

export type CoupleSignals = {
  hasPaidPlan: boolean;
  guestCount: number;
  /** When the free invitation was created (ISO), or null when there is none. */
  invitationAt: string | null;
  /** When the checklist was requested (ISO), or null. */
  checklistAt: string | null;
  now: number;
};

/** Which sales triggers apply. A window (not a single instant) so a missed run loses nobody. */
export function coupleTriggers(s: CoupleSignals): CoupleTrigger[] {
  if (s.hasPaidPlan) return [];
  const out: CoupleTrigger[] = [];
  if (s.guestCount >= HOT_GUEST_THRESHOLD) out.push("guests16");
  const checklistAge = s.checklistAt ? s.now - Date.parse(s.checklistAt) : -1;
  if (checklistAge >= 3 * 86400_000 && checklistAge <= 14 * 86400_000) out.push("checklist");
  const invitationAge = s.invitationAt ? s.now - Date.parse(s.invitationAt) : -1;
  if (invitationAge >= 48 * 3600_000 && invitationAge <= 7 * 86400_000) out.push("invitation48");
  return out;
}
export function hotLeadScore(triggers: readonly CoupleTrigger[], pendingOrder: boolean): number {
  return triggers.reduce((sum, t) => sum + TRIGGER_SCORE[t], 0) + (pendingOrder ? 3 : 0);
}
/** The checklist coupon is valid on Premium only, so that trigger recommends Premium; the rest start with Basic. */
export function recommendedPlan(trigger: CoupleTrigger): "standard" | "premium" {
  return trigger === "checklist" ? "premium" : "standard";
}

export type ConsentInput = {
  hasAccount: boolean;
  /** marketing_consents.consent for the account; null when no choice is recorded. */
  accountConsent: boolean | null;
  withdrawn: boolean;
  emailConfirmed: boolean;
  /** Email-list consent; null when the address is not on the list. */
  listConsent: boolean | null;
  listConfirmed: boolean;
  /** The address used any unsubscribe link of the site. */
  unsubscribed: boolean;
  privileged: boolean;
};
/** Null when a couple may receive a sales email; otherwise the reason it is skipped. */
export function coupleConsentBlock(i: ConsentInput): string | null {
  if (i.unsubscribed || i.withdrawn || i.listConsent === false) return "unsubscribed";
  if (i.privileged) return "not_a_couple";
  if (i.hasAccount) {
    if (i.accountConsent !== true) return "no_consent";
    if (!i.emailConfirmed) return "email_not_confirmed";
    return null;
  }
  if (i.listConsent !== true) return "no_consent";
  if (!i.listConfirmed) return "email_not_confirmed";
  return null;
}

export type SendInput = {
  autopilot: boolean;
  approved: boolean;
  consentBlock: string | null;
  /** Last sales email to this address (ISO) or null. */
  lastSalesSentAt: string | null;
  sentLast24h: number;
  dailyCap: number;
  providerReady: boolean;
  now: number;
};
export type SendDecision = { action: "send" } | { action: "hold" | "queue" | "skip"; reason: string };
/** One place decides whether a prepared email leaves, waits or is dropped. */
export function salesSendDecision(i: SendInput): SendDecision {
  if (!i.autopilot && !i.approved) return { action: "hold", reason: "autopilot_off" };
  if (i.consentBlock) return { action: "skip", reason: i.consentBlock };
  if (i.lastSalesSentAt && i.now - Date.parse(i.lastSalesSentAt) < SALES_WEEK_MS) return { action: "queue", reason: "weekly_limit" };
  if (i.sentLast24h >= i.dailyCap) return { action: "queue", reason: "daily_cap" };
  if (!i.providerReady) return { action: "queue", reason: "no_provider" };
  return { action: "send" };
}
export function clampDailyCap(value: number): number {
  return Number.isFinite(value) ? Math.min(MAX_DAILY_CAP, Math.max(0, Math.floor(value))) : DEFAULT_DAILY_CAP;
}

export type AllowedFacts = { amounts: readonly number[]; percents: readonly number[]; codes: readonly string[] };
function cleanText(value: string, limit: number): string {
  return value.replace(/<[^>]*>/g, "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, limit);
}
/**
 * AI output is plain text and may only repeat prices, percentages and codes that exist in the app.
 * Throws when it mentions anything else, so an invented price or discount is never saved or sent.
 */
export function validateSalesDraft(raw: unknown, allowed: AllowedFacts, needsSubject = true): { subject: string; body: string } {
  const r = (raw ?? {}) as Record<string, unknown>;
  const subject = cleanText(typeof r["subject"] === "string" ? r["subject"] : "", 120).replace(/[\r\n]+/g, " ");
  const body = cleanText(typeof r["body"] === "string" ? r["body"] : "", 1800);
  if ((needsSubject && subject.length < 3) || body.length < 40) throw new Error("ai_output_empty");
  const text = `${subject}\n${body}`;
  for (const m of text.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:€|ευρώ|euro)|€\s*(\d+(?:[.,]\d+)?)/gi)) {
    const n = Number((m[1] ?? m[2] ?? "").replace(",", "."));
    if (!allowed.amounts.includes(n)) throw new Error("ai_output_unknown_price");
  }
  for (const m of text.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)) {
    if (!allowed.percents.includes(Number((m[1] ?? "").replace(",", ".")))) throw new Error("ai_output_unknown_percent");
  }
  for (const m of text.matchAll(/\b[A-Z]{3,}\d{2,}\b/g)) {
    if (!allowed.codes.includes(m[0])) throw new Error("ai_output_unknown_code");
  }
  for (const m of text.matchAll(/(?:https?:\/\/|www\.)[^\s)]+/gi)) {
    if (!/^https:\/\/(?:kalesma\.online(?:\/[A-Za-z0-9\-/#?=&_.]*)?|wa\.me\/306934489451)[.,;!]?$/i.test(m[0])) throw new Error("ai_output_unknown_link");
  }
  return { subject, body };
}

export const B2B_STAGES = ["new", "proposal_sent", "active", "vip_featured"] as const;
export type B2bStage = (typeof B2B_STAGES)[number];
export const B2B_STAGE_LABEL: Record<B2bStage, string> = { new: "Νέος Επαγγελματίας", proposal_sent: "Στάλθηκε Πρόταση", active: "Ενεργός Συνεργάτης", vip_featured: "VIP Featured" };
export const B2B_CATEGORIES = ["Κτήματα", "Φωτογράφοι", "Wedding Planners", "Catering", "Μουσική/DJ"] as const;
export type B2bCategory = (typeof B2B_CATEGORIES)[number];
export const B2B_CITIES = ["Πάτρα", "Αθήνα", "Νησιά"] as const;
/** What each kind of professional hears about first. Only features the app really has. */
export function b2bAngle(category: string): string {
  const c = category.toLowerCase();
  if (/φωτογρ|photo|βίντεο|video/.test(c)) return "Live Photo Stream: οι καλεσμένοι σκανάρουν ένα QR και ανεβάζουν φωτογραφίες και ευχές σε κοινό άλμπουμ, με ζωντανή προβολή σε οθόνη.";
  if (/κτήμ|κτημ|venue|χώρο|planner|διοργ|catering|τροφοδ/.test(c)) return "Πλάνο τραπεζιών και RSVP με διατροφικές προτιμήσεις και αλλεργίες των καλεσμένων, συγκεντρωμένα σε μία λίστα.";
  return "Ψηφιακό προσκλητήριο με RSVP και λίστα καλεσμένων, και παρουσία στον κατάλογο επαγγελματιών του Kalesma.";
}
/** Pasted names: one per line or comma, trimmed, without duplicates, at most B2B_NAMES_MAX. */
export function parseBusinessNames(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of text.split(/[\n,;]+/)) {
    const name = part.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80);
    const key = name.toLowerCase();
    if (name.length < 2 || seen.has(key)) continue;
    seen.add(key); out.push(name);
    if (out.length >= B2B_NAMES_MAX) break;
  }
  return out;
}

export const SALES_STATUS_LABEL: Record<string, string> = {
  draft: "Προσχέδιο", sending: "Αποστέλλεται", queued: "Σε αναμονή", sent: "Στάλθηκε", sent_manually: "Στάλθηκε από εσάς",
  skipped: "Παραλείφθηκε", failed: "Απέτυχε", dismissed: "Απορρίφθηκε", done: "Έγινε",
};
export const SALES_KIND_LABEL: Record<string, string> = {
  couple: "Ζευγάρι", vendor_welcome: "Καλωσόρισμα επαγγελματία", b2b_proposal: "Πρόταση B2B", reward: "Ευχαριστήριο συνεργάτη", quick_reply: "Γρήγορη απάντηση", settings: "Ρύθμιση",
};
export const SALES_REASON_LABEL: Record<string, string> = {
  autopilot_off: "Auto-Pilot κλειστό: περιμένει έγκριση", no_consent: "Δεν έχει δώσει συγκατάθεση για ενημερώσεις", unsubscribed: "Έχει διαγραφεί από τις ενημερώσεις",
  email_not_confirmed: "Δεν έχει επιβεβαιώσει το email", not_a_couple: "Λογαριασμός επαγγελματία ή διαχειριστή", weekly_limit: "Έλαβε ήδη μήνυμα πωλήσεων τις τελευταίες 7 ημέρες",
  daily_cap: "Συμπληρώθηκε το ημερήσιο όριο", no_provider: "Η υπηρεσία αποστολής δεν είναι διαθέσιμη", recent_email: "Έλαβε άλλη ενημέρωση το τελευταίο 24ωρο",
  already_sent: "Έχει ήδη σταλεί", outcome_unknown: "Άγνωστο αποτέλεσμα αποστολής: δεν ξαναστέλνεται αυτόματα", no_recipient: "Δεν υπάρχει διεύθυνση παραλήπτη",
  ai_unavailable: "Το AI δεν ήταν διαθέσιμο", paid_meanwhile: "Αγόρασε πακέτο στο μεταξύ",
};
export function reasonLabel(reason: string | null | undefined): string {
  if (!reason) return "";
  if (reason.startsWith("ai_output_")) return "Το κείμενο του AI απορρίφθηκε (ανέφερε τιμή, ποσοστό, κωδικό ή σύνδεσμο που δεν υπάρχει)";
  if (reason.startsWith("provider_")) return `Η υπηρεσία αποστολής απάντησε με σφάλμα (${reason.slice(9)})`;
  return SALES_REASON_LABEL[reason] ?? reason;
}

// ---------- Languages: Greek, English, Italian ----------
export const SALES_LANGS = ["el", "en", "it"] as const;
export type SalesLang = (typeof SALES_LANGS)[number];
export const SALES_LANG_LABEL: Record<SalesLang, string> = { el: "🇬🇷 EL", en: "🇬🇧 EN", it: "🇮🇹 IT" };
/** Any stored language value (el, en-GB, IT, null) becomes one of the three; unknown or missing means Greek. */
export function parseSalesLang(value: unknown): SalesLang {
  const v = typeof value === "string" ? value.trim().toLowerCase().slice(0, 2) : "";
  return v === "en" || v === "it" ? v : "el";
}
/** Language of a pasted customer message: Greek letters mean Greek, Italian words mean Italian, otherwise English. */
export function detectMessageLang(text: string): SalesLang {
  if (/[\u0370-\u03ff\u1f00-\u1fff]/.test(text)) return "el";
  const italian = text.toLowerCase().match(/\b(ciao|grazie|buongiorno|buonasera|vorrei|matrimonio|invito|inviti|ospiti|per favore|quanto|costa|sposi|nozze|salve|siamo|abbiamo)\b/g) ?? [];
  return italian.length >= 2 ? "it" : "en";
}
const SIGN_NAME: Record<SalesLang, string> = { el: "Αγγελική Καρβελά · Kalesma", en: "Angeliki Karvela · Kalesma", it: "Angeliki Karvela · Kalesma" };
const SIGN_CLOSING: Record<SalesLang, string> = { el: "Με εκτίμηση,", en: "Kind regards,", it: "Cordiali saluti," };
const SIGN_PHONE: Record<SalesLang, string> = { el: "693 448 9451", en: "+30 693 448 9451", it: "+30 693 448 9451" };
/** Signature added to every email after the AI text, in the recipient's language. */
export function salesSignature(lang: SalesLang): string {
  return `\n\n${SIGN_CLOSING[lang]}\n${SIGN_NAME[lang]}\nKalesma.online · WhatsApp ${SIGN_PHONE[lang]}`;
}
/** Short signature for a pasted-reply (WhatsApp or email) that is copied by hand. */
export function quickReplySignature(lang: SalesLang): string {
  return `\n\n${SIGN_NAME[lang]}\nKalesma.online`;
}
export const UNSUBSCRIBE_LABEL: Record<SalesLang, string> = { el: "Διαγραφή από τις ενημερώσεις", en: "Unsubscribe from updates", it: "Annulla l'iscrizione agli aggiornamenti" };
/** Added to the AI task when the email is not Greek. The facts stay Greek: only the output language changes. */
export function languageInstruction(lang: SalesLang): string {
  if (lang === "en") return "ΓΛΩΣΣΑ ΕΞΟΔΟΥ: γράψε το θέμα και το κείμενο στα ΑΓΓΛΙΚΑ (ζεστό, ευγενικό ύφος, όχι ελληνικά), παρά το ότι οι κανόνες και τα στοιχεία είναι στα ελληνικά. Ίδιοι κανόνες για τιμές, κωδικούς και συνδέσμους.";
  if (lang === "it") return "ΓΛΩΣΣΑ ΕΞΟΔΟΥ: γράψε το θέμα και το κείμενο στα ΙΤΑΛΙΚΑ (ζεστό, ευγενικό ύφος, σε «Lei», όχι ελληνικά), παρά το ότι οι κανόνες και τα στοιχεία είναι στα ελληνικά. Ίδιοι κανόνες για τιμές, κωδικούς και συνδέσμους.";
  return "";
}
/** Unsubscribe links carry the language so the page that opens is in the recipient's language. */
export function withLang(url: string, lang: SalesLang): string {
  if (!url) return url;
  return /([?&])lang=/.test(url) ? url.replace(/([?&])lang=[a-z]{2}/i, `$1lang=${lang}`) : `${url}${url.includes("?") ? "&" : "?"}lang=${lang}`;
}
