import { InvitationPhotoField } from "@/components/InvitationPhotoField";
import { normalizePhotoPosition, type PhotoPosition } from "@/lib/invitation-photo";
import { InvitationArt } from "@/components/InvitationArt";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Heart, ImagePlus, Printer, Save, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { getMyPlan } from "@/lib/account.functions";
import { getRegistry } from "@/lib/guests.functions";
import { useI18n, type Lang } from "@/lib/i18n";
import { launchCopy } from "@/lib/launch-copy";
import { SIGNATURE_BY_KIND, THEMES, THEMES_BY_KIND, THEME_LABELS, isSignatureTheme, signatureKind, type EventKind, type ThemeId } from "@/lib/invitation-themes";
import { SAMPLE_NAMES, SignatureBack, SignatureFront, monogramOf, signatureQrDark } from "@/components/invitation-designs";
import { EnvelopeReveal } from "@/components/EnvelopeReveal";
import { TemplatePickerModal } from "@/components/TemplatePickerModal";
import type { InvitationTemplate } from "@/lib/invitation-templates";
import { QuickFillModal } from "@/components/QuickFillModal";
import type { QuickFillResult } from "@/lib/quick-fill";
import { ThemeToggle } from "@/components/ThemeToggle";

export const Route = createFileRoute("/_authenticated/invitation")({
  head: () => ({ meta: [{ title: "Invitation Studio — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: InvitationPage,
});

const PRINT_CSS = `
@media print {
  body * { visibility: hidden; }
  #invitation-print, #invitation-print * { visibility: visible; }
  #invitation-print { position: absolute; inset: 0; margin: 0; }
  .inv-side { break-after: page; page-break-after: always; box-shadow: none !important; }
  .inv-side:last-child { break-after: auto; page-break-after: auto; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;
/** Signature designs print edge to edge on A5 (148×210 mm), one side per page. */
const PRINT_A5_CSS = `
@media print {
  @page { size: 148mm 210mm; margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
  body *:not(:has(#invitation-print)):not(#invitation-print):not(#invitation-print *) { display: none !important; }
  body *:has(#invitation-print) { display: block !important; position: static !important; margin: 0 !important; padding: 0 !important; min-height: 0 !important; height: auto !important; border: 0 !important; box-shadow: none !important; background: none !important; transform: none !important; }
  #invitation-print { position: static !important; width: 148mm !important; max-width: none !important; }
  #invitation-print > * { margin: 0 !important; }
  .inv-signature [style*="--foil-solid"] { background-image: none !important; color: var(--foil-solid) !important; }
  .inv-signature { width: 148mm !important; height: 210mm !important; max-width: none !important; border-radius: 0 !important; box-shadow: none !important; }
}
`;
const SIG_KINDS: EventKind[] = ["wedding", "christening", "kids-party"];
const SIG_COPY = {
  el: {
    newDesigns: "Νέα σχέδια", newHint: "Κομψά, έτοιμα για εκτύπωση σε Α5 μπρος-πίσω.", moreStyles: "Περισσότερα απλά στυλ",
    kinds: { wedding: "Γάμος", christening: "Βάπτιση", "kids-party": "Πάρτι", celebration: "Εκδήλωση" },
    eyebrow: { wedding: "Παντρευόμαστε", christening: "Βάπτιση", "kids-party": "Ελάτε στο πάρτι!", celebration: "Σας προσκαλούμε" },
    places: { wedding: ["Τελετή", "Δεξίωση"], christening: ["Μυστήριο", "Δεξίωση"], "kids-party": ["Πού", "Λεπτομέρειες"], celebration: ["Πού", "Λεπτομέρειες"] },
    msg: { wedding: "", christening: "Με χαρά σας προσκαλούμε στη βάπτιση του παιδιού μας.", "kids-party": "Ελάτε να γιορτάσουμε μαζί με παιχνίδι, γλυκά και πολλή χαρά!", celebration: "" },
    scan: "Σκανάρετε με την κάμερα του κινητού σας για να μας πείτε αν θα έρθετε.",
  },
  en: {
    newDesigns: "New designs", newHint: "Elegant and ready to print double-sided on A5.", moreStyles: "More simple styles",
    kinds: { wedding: "Wedding", christening: "Christening", "kids-party": "Party", celebration: "Event" },
    eyebrow: { wedding: "We're getting married", christening: "Christening", "kids-party": "Join the party!", celebration: "You're invited" },
    places: { wedding: ["Ceremony", "Reception"], christening: ["Ceremony", "Reception"], "kids-party": ["Where", "Details"], celebration: ["Where", "Details"] },
    msg: { wedding: "", christening: "We joyfully invite you to our child's christening.", "kids-party": "Come celebrate with games, treats and lots of fun!", celebration: "" },
    scan: "Scan with your phone camera to let us know if you can come.",
  },
  it: {
    newDesigns: "Nuovi design", newHint: "Eleganti e pronti da stampare fronte-retro in A5.", moreStyles: "Altri stili semplici",
    kinds: { wedding: "Matrimonio", christening: "Battesimo", "kids-party": "Festa", celebration: "Evento" },
    eyebrow: { wedding: "Ci sposiamo", christening: "Battesimo", "kids-party": "Vieni alla festa!", celebration: "Siete invitati" },
    places: { wedding: ["Cerimonia", "Ricevimento"], christening: ["Cerimonia", "Ricevimento"], "kids-party": ["Dove", "Dettagli"], celebration: ["Dove", "Dettagli"] },
    msg: { wedding: "", christening: "Con gioia vi invitiamo al battesimo del nostro bambino.", "kids-party": "Vieni a festeggiare con giochi, dolci e tanta allegria!", celebration: "" },
    scan: "Inquadra con la fotocamera del telefono per dirci se verrai.",
  },
} satisfies Record<Lang, unknown>;

const COPY = {
  el: {
    title: "Invitation Studio", sub: "Συμπληρώστε τα δικά σας στοιχεία, διαλέξτε στυλ και δείτε ζωντανά το προσκλητήριο διπλής όψης.",
    names: "Ονόματα (π.χ. Ελένη & Γιώργος)", date: "Ημερομηνία", time: "Ώρα", ceremony: "Εκκλησία / Τελετή", reception: "Δεξίωση",
    message: "Κείμενο πρόσκλησης", deadline: "Προθεσμία RSVP", photo: "Φωτογραφία (προαιρετική)", photoHint: "Καλύτερα μια καθαρή φωτογραφία με τα πρόσωπά σας στο κέντρο και καλό φως. Η εικόνα κόβεται αυτόματα στο σχήμα της κάρτας. Δείτε το αποτέλεσμα στην προεπισκόπηση.", removePhoto: "Αφαίρεση φωτογραφίας",
    style: "Στυλ", save: "Αποθήκευση", saved: "Αποθηκεύτηκε!", saveErr: "Η αποθήκευση απέτυχε. Δοκιμάστε ξανά.", print: "Εκτύπωση / PDF διπλής όψης",
    qrFor: "QR για καλεσμένο", qrHint: "Κάθε καλεσμένος έχει δικό του ασφαλές link RSVP. Διαλέξτε καλεσμένο για να μπει το QR του στην πίσω όψη.",
    noGuests: "Δεν έχετε ακόμη καλεσμένους — προσθέστε τους στη Λίστα Καλεσμένων για προσωπικό QR. Μέχρι τότε το QR δείχνει το δείγμα RSVP (δεν αποθηκεύει απαντήσεις).",
    addGuests: "Λίστα Καλεσμένων", front: "Μπροστινή όψη", back: "Πίσω όψη", rsvpBy: "Απάντηση έως", ceremonyL: "Τελετή", receptionL: "Δεξίωση",
    defaultMsg: "Με χαρά σας προσκαλούμε να μοιραστείτε μαζί μας την ημέρα του γάμου μας.",
    printTitle: "Θέλετε να εκτυπώσετε αυτό το προσκλητήριο σε πολυτελές χαρτί;", printCta: "Δείτε συνεργαζόμενα τυπογραφεία",
    themes: { navy: "Navy & Gold", champagne: "White & Champagne", olive: "Olive / Botanical", minimal: "Minimalist", pastel: "Παστέλ Βάπτισης" },
  },
  en: {
    title: "Invitation Studio", sub: "Enter your own details, pick a style and see your double-sided invitation live.",
    names: "Names (e.g. Helen & George)", date: "Date", time: "Time", ceremony: "Church / Ceremony", reception: "Reception",
    message: "Invitation text", deadline: "RSVP deadline", photo: "Photo (optional)", photoHint: "Use a sharp, well-lit photo with your faces near the centre. It is cropped automatically to fit the card. Check the result in the preview.", removePhoto: "Remove photo",
    style: "Style", save: "Save", saved: "Saved!", saveErr: "Saving failed. Please try again.", print: "Print / double-sided PDF",
    qrFor: "QR for guest", qrHint: "Every guest has a private RSVP link. Pick a guest to place their QR on the back side.",
    noGuests: "No guests yet — add them in your Guest List for personal QR codes. Until then the QR opens the sample RSVP (answers are not saved).",
    addGuests: "Guest List", front: "Front", back: "Back", rsvpBy: "Kindly reply by", ceremonyL: "Ceremony", receptionL: "Reception",
    defaultMsg: "We joyfully invite you to share the day of our wedding with us.",
    printTitle: "Would you like this invitation printed on luxury paper?", printCta: "See partner print studios",
    themes: { navy: "Navy & Gold", champagne: "White & Champagne", olive: "Olive / Botanical", minimal: "Minimalist", pastel: "Christening Pastel" },
  },
  it: {
    title: "Invitation Studio", sub: "Inserisci i tuoi dati, scegli uno stile e guarda dal vivo il tuo invito fronte-retro.",
    names: "Nomi (es. Elena & Giorgio)", date: "Data", time: "Ora", ceremony: "Chiesa / Cerimonia", reception: "Ricevimento",
    message: "Testo dell’invito", deadline: "Scadenza RSVP", photo: "Foto (facoltativa)", photoHint: "Meglio una foto nitida e ben illuminata con i volti al centro. Viene ritagliata automaticamente sulla carta. Controllate il risultato nell’anteprima.", removePhoto: "Rimuovi foto",
    style: "Stile", save: "Salva", saved: "Salvato!", saveErr: "Salvataggio non riuscito. Riprova.", print: "Stampa / PDF fronte-retro",
    qrFor: "QR per l’ospite", qrHint: "Ogni ospite ha un link RSVP privato. Scegli un ospite per inserire il suo QR sul retro.",
    noGuests: "Nessun ospite ancora — aggiungili nella Lista ospiti per QR personali. Fino ad allora il QR apre l’RSVP di esempio (le risposte non vengono salvate).",
    addGuests: "Lista ospiti", front: "Fronte", back: "Retro", rsvpBy: "Si prega di rispondere entro", ceremonyL: "Cerimonia", receptionL: "Ricevimento",
    defaultMsg: "Con gioia vi invitiamo a condividere con noi il giorno del nostro matrimonio.",
    printTitle: "Vuoi stampare questo invito su carta di lusso?", printCta: "Vedi le tipografie partner",
    themes: { navy: "Navy & Gold", champagne: "White & Champagne", olive: "Olive / Botanical", minimal: "Minimalist", pastel: "Pastello Battesimo" },
  },
} satisfies Record<Lang, unknown>;

type Form = { names: string; event_date: string; event_time: string; ceremony: string; reception: string; message: string; rsvp_deadline: string; theme: ThemeId; photo: string | null; photo_position: PhotoPosition };
const EMPTY: Form = { names: "", event_date: "", event_time: "", ceremony: "", reception: "", message: "", rsvp_deadline: "", theme: "photo-santorini", photo: null, photo_position: "center" };
const QUICK_COPY: Record<Lang, { button: string; hint: string; done: string; undo: string }> = {
  el: { button: "AI Γρήγορη Συμπλήρωση", hint: "Μία πρόταση αρκεί για κείμενο, στοιχεία και σχέδιο.", done: "Συμπληρώθηκε με AI και δεν έχει αποθηκευτεί ακόμη. Ελέγξτε το, διορθώστε ό,τι θέλετε και μετά πατήστε Αποθήκευση.", undo: "Αναίρεση" },
  en: { button: "AI Quick Fill", hint: "One sentence is enough for the text, details and design.", done: "Filled in with AI and not saved yet. Review it, edit anything you like, then press Save.", undo: "Undo" },
  it: { button: "Compilazione rapida AI", hint: "Basta una frase per testo, dettagli e design.", done: "Compilato con l’AI e non ancora salvato. Controlla, modifica ciò che vuoi e poi premi Salva.", undo: "Annulla" },
};
const LOCALE: Record<Lang, string> = { el: "el-GR", en: "en-GB", it: "it-IT" };

function fmtDate(d: string, lang: Lang) {
  if (!d) return "";
  const dt = new Date(`${d}T12:00:00`);
  return Number.isNaN(dt.getTime()) ? d : dt.toLocaleDateString(LOCALE[lang], { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

const STORY = {
  el: { title: "Story για Instagram & Facebook", sub: "Κατεβάστε με ένα κλικ κάθετη εικόνα 9:16 με τα στοιχεία σας.", dl: "Λήψη Story", save: "Save the Date", married: "Παντρευόμαστε!" },
  en: { title: "Instagram & Facebook Story", sub: "Download a vertical 9:16 image with your details in one click.", dl: "Download Story", save: "Save the Date", married: "We're getting married!" },
  it: { title: "Story per Instagram & Facebook", sub: "Scarica con un clic un’immagine verticale 9:16 con i tuoi dati.", dl: "Scarica Story", save: "Save the Date", married: "Ci sposiamo!" },
} as const;

type Theme = { bg: string; fg: string; accent: string; border: string };
/** Draws a 1080×1920 story card on a canvas and downloads it as PNG. */
async function downloadStory(_k: string, names: string, date: string, photo: string | null, th: Theme, headline: string, position: PhotoPosition) {
  const W = 1080, H = 1920;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H);
  if (photo) {
    const img = new Image();
    await new Promise<void>((r) => { img.onload = () => r(); img.onerror = () => r(); img.src = photo; });
    if (img.width) {
      const s = Math.max(W / img.width, 1100 / img.height);
      const w = img.width * s, h = img.height * s;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1100); ctx.clip();
      ctx.drawImage(img, (W - w) / 2, (1100 - h) * (position === "top" ? 0 : position === "bottom" ? 1 : 0.5), w, h); ctx.restore();
      const g = ctx.createLinearGradient(0, 800, 0, 1100); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, th.bg);
      ctx.fillStyle = g; ctx.fillRect(0, 800, W, 300);
    }
  }
  ctx.strokeStyle = th.accent; ctx.lineWidth = 4; ctx.strokeRect(50, 50, W - 100, H - 100);
  ctx.textAlign = "center"; ctx.fillStyle = th.accent;
  const top = photo ? 1220 : 760;
  ctx.font = "italic 64px Georgia, serif"; ctx.fillText(headline, W / 2, top);
  ctx.fillStyle = th.fg; ctx.font = "96px Georgia, serif";
  const parts = names.split("&").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 2) { ctx.fillText(parts[0]!, W / 2, top + 150); ctx.fillStyle = th.accent; ctx.fillText("&", W / 2, top + 260); ctx.fillStyle = th.fg; ctx.fillText(parts[1]!, W / 2, top + 370); }
  else ctx.fillText(names, W / 2, top + 180);
  ctx.font = "44px Georgia, serif"; ctx.fillStyle = th.fg; if (date) ctx.fillText(date, W / 2, top + 500);
  ctx.font = "32px Georgia, serif"; ctx.fillStyle = th.accent; ctx.fillText("kalesma.online", W / 2, H - 110);
  const a = document.createElement("a");
  a.href = cv.toDataURL("image/png"); a.download = "kalesma-story.png"; a.click();
}

function InvitationPage() {
  const { t, lang } = useI18n();
  const c = COPY[lang];
  const sc = SIG_COPY[lang];
  const { session } = useSession();
  const userId = session?.user.id;
  const getRegFn = useServerFn(getRegistry);
  const planFn = useServerFn(getMyPlan);
  const planQ = useQuery({ queryKey: ["account", "plan"], queryFn: () => planFn(), retry: false });
  const isFree = planQ.data ? !planQ.data.isAdmin && planQ.data.plan === "free" : false;
  const [form, setForm] = useState<Form>(EMPTY);
  const [guests, setGuests] = useState<{ token: string; name: string }[]>([]);
  const [guestToken, setGuestToken] = useState("");
  const [qr, setQr] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "err">("idle");
  const [registry, setRegistry] = useState<{ iban: string | null; iris: string | null } | null>(null);
  const [tplOpen, setTplOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [beforeQuickFill, setBeforeQuickFill] = useState<Form | null>(null);
  const qc = QUICK_COPY[lang];

  useEffect(() => {
    if (!userId) return;
    supabase.from("wedding_invitations").select("*").eq("user_id", userId).maybeSingle().then(({ data }) => {
      if (data) setForm({
        names: data.names ?? "", event_date: data.event_date ?? "", event_time: data.event_time ?? "", ceremony: data.ceremony ?? "",
        reception: data.reception ?? "", message: data.message ?? "", rsvp_deadline: data.rsvp_deadline ?? "",
        theme: (data.theme as ThemeId) in THEMES ? (data.theme as ThemeId) : "navy", photo: data.photo ?? null, photo_position: normalizePhotoPosition(data.photo_position),
      });
    });
    supabase.from("wedding_guests").select("token,name").eq("user_id", userId).order("name").then(({ data }) => {
      const list = data ?? [];
      setGuests(list);
      if (list[0]) setGuestToken(list[0].token);
    });
    getRegFn().then(setRegistry).catch(() => {});
  }, [userId, getRegFn]);

  const rsvpUrl = typeof window === "undefined" ? "" : `${window.location.origin}/rsvp/${guestToken || "demo"}`;
  const th = THEMES[form.theme];
  const sigId = isSignatureTheme(form.theme) ? form.theme : null;
  const qrDark = sigId ? signatureQrDark(sigId) : th.fg;
  const qrLight = sigId ? "#ffffff" : th.bg;

  useEffect(() => {
    if (!rsvpUrl) return;
    import("qrcode").then(async (mod) => {
      setQr(await mod.default.toDataURL(rsvpUrl, { width: 480, margin: 1, color: { dark: qrDark, light: qrLight } }));
    }).catch(() => {});
  }, [rsvpUrl, qrDark, qrLight]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setForm((f) => ({ ...f, [k]: v })); setStatus("idle"); };

  function applyTemplate(tpl: InvitationTemplate) {
    setForm((f) => ({ ...f, message: tpl.body }));
    setStatus("idle");
  }

  // AI Quick Fill only changes the form on screen; empty answers keep what the couple already typed.
  function applyQuickFill(fill: QuickFillResult) {
    setBeforeQuickFill(form);
    setForm((f) => ({
      ...f, theme: fill.theme, names: fill.names || f.names, event_date: fill.event_date || f.event_date, event_time: fill.event_time || f.event_time,
      ceremony: fill.ceremony || f.ceremony, reception: fill.reception || f.reception, message: fill.message || f.message,
    }));
    setStatus("idle");
  }
  function undoQuickFill() {
    if (!beforeQuickFill) return;
    setForm(beforeQuickFill);
    setBeforeQuickFill(null);
    setStatus("idle");
  }

  async function save() {
    if (!userId) return;
    setStatus("saving");
    const { error } = await supabase.from("wedding_invitations").upsert({
      user_id: userId, names: form.names.slice(0, 120), event_date: form.event_date || null, event_time: form.event_time || null,
      ceremony: form.ceremony || null, reception: form.reception || null, message: form.message || null,
      rsvp_deadline: form.rsvp_deadline || null, theme: form.theme, photo: form.photo, photo_position: form.photo_position, updated_at: new Date().toISOString(),
    });
    setStatus(error ? "err" : "saved");
    if (!error) setBeforeQuickFill(null);
  }

  const input = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50";
  const label = "mb-1 block text-xs uppercase tracking-[0.15em] text-muted-foreground";
  const names = form.names || (lang === "el" ? "Ελένη & Γιώργος" : lang === "it" ? "Elena & Giorgio" : "Helen & George");
  const side = "inv-side overflow-hidden rounded-xl p-8 text-center shadow-elegant md:p-10";

  return (
    <PageShell>
      <style>{PRINT_CSS}</style>
      {sigId && <style>{PRINT_A5_CSS}</style>}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl text-foreground">{c.title}</h1>
            <p className="mt-2 text-muted-foreground">{c.sub}</p>
          </div>
          <ThemeToggle className="shrink-0 mt-1" />
        </div>
        <p className="mt-4 rounded-md border border-gold/40 bg-gold/5 px-4 py-3 text-sm text-foreground">{launchCopy[lang].welcome}</p>
        <ol className="mt-4 grid gap-2 sm:grid-cols-3">
          {launchCopy[lang].steps.map((s, i) => (
            <li key={s} className="card-elegant flex items-center gap-3 px-4 py-3 text-sm text-foreground">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/15 font-display text-gold">{i + 1}</span>{s}
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          {/* Editor */}
          <div className="card-elegant space-y-4 p-6">
            <div className="rounded-lg border border-gold/40 bg-gold/5 p-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <p className="min-w-0 text-xs text-muted-foreground">{qc.hint}</p>
                <button type="button" onClick={() => setQuickOpen(true)} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-gold px-4 text-sm font-medium text-white transition hover:opacity-90">
                  <Sparkles className="h-4 w-4" />{qc.button}
                </button>
              </div>
              {beforeQuickFill && (
                <div role="status" className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-gold/30 pt-3">
                  <p className="min-w-0 text-xs text-foreground">{qc.done}</p>
                  <button type="button" onClick={undoQuickFill} className="min-h-11 shrink-0 rounded-full border border-input px-4 text-sm text-foreground hover:bg-secondary">{qc.undo}</button>
                </div>
              )}
            </div>
            <div>
              <span className={label}>{c.style}</span>
              <p className="text-sm font-medium text-foreground">{sc.newDesigns}</p>
              <p className="text-xs text-muted-foreground">{sc.newHint}</p>
              {SIG_KINDS.map((kind) => (
                <div key={kind} className="mt-3">
                  <p className="mb-1.5 text-xs uppercase tracking-[0.15em] text-muted-foreground">{sc.kinds[kind]}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {SIGNATURE_BY_KIND[kind].map((id) => isSignatureTheme(id) && (
                      <button key={id} type="button" aria-pressed={form.theme === id} onClick={() => set("theme", id)}
                        className={`min-h-12 rounded-lg border-2 p-1.5 text-left text-xs transition ${form.theme === id ? "border-gold" : "border-transparent hover:border-border"}`}>
                        <SignatureFront id={id} mini names={SAMPLE_NAMES[kind][lang]} eyebrow={sc.eyebrow[kind]} className="w-full rounded-md shadow-sm" />
                        <span className="mt-1 block leading-snug text-foreground">{THEME_LABELS[id][lang]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {!sigId && (<details className="mt-4" open>
                <summary className="flex min-h-12 cursor-pointer items-center text-sm text-muted-foreground hover:text-foreground">{sc.moreStyles}</summary>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(THEMES_BY_KIND.celebration.includes(form.theme as ThemeId) ? THEMES_BY_KIND.celebration : [form.theme as ThemeId]).filter((id) => !isSignatureTheme(id) && id in THEMES).map((id) => (
                  <button key={id} type="button" aria-pressed={form.theme === id} onClick={() => set("theme", id)}
                    className={`rounded-lg border-2 p-2 text-left text-xs transition ${form.theme === id ? "border-gold" : "border-transparent hover:border-border"}`}>
                    <span className="relative isolate flex h-12 items-center justify-center overflow-hidden rounded-md font-display text-sm" style={{ background: THEMES[id].bg, color: THEMES[id].fg, border: `1px solid ${THEMES[id].border}` }}>
                      <InvitationArt th={THEMES[id]} compact /><Heart className="relative mr-1 h-3 w-3" style={{ color: THEMES[id].accent, fill: THEMES[id].accent }} /> <span className="relative">A &amp; B</span>
                    </span>
                    <span className="mt-1 block text-foreground">{THEME_LABELS[id][lang]}</span>
                  </button>
                ))}
              </div>
              </details>)}
            </div>
            <label className="block"><span className={label}>{c.names}</span><input className={input} maxLength={120} value={form.names} onChange={(e) => set("names", e.target.value)} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className={label}>{c.date}</span><input type="date" className={input} value={form.event_date} onChange={(e) => set("event_date", e.target.value)} /></label>
              <label className="block"><span className={label}>{c.time}</span><input type="time" className={input} value={form.event_time} onChange={(e) => set("event_time", e.target.value)} /></label>
            </div>
            <label className="block"><span className={label}>{c.ceremony}</span><input className={input} maxLength={200} value={form.ceremony} onChange={(e) => set("ceremony", e.target.value)} /></label>
            <label className="block"><span className={label}>{c.reception}</span><input className={input} maxLength={200} value={form.reception} onChange={(e) => set("reception", e.target.value)} /></label>
            <div className="block">
              <div className="mb-1 flex items-center justify-between">
                <span className={label}>{c.message}</span>
                <button
                  type="button"
                  onClick={() => setTplOpen(true)}
                  className="rounded-full border border-[var(--gold)]/50 bg-[var(--gold)]/10 px-3 py-1 text-xs font-medium text-[var(--gold)] hover:bg-[var(--gold)]/20 transition"
                >
                  📝 {lang === "el" ? "Χρήση Προτύπου" : lang === "it" ? "Usa modello" : "Use a Template"}
                </button>
              </div>
              <textarea rows={5} className={input} maxLength={800} placeholder={c.defaultMsg} value={form.message} onChange={(e) => set("message", e.target.value)} />
            </div>
            <label className="block"><span className={label}>{c.deadline}</span><input type="date" className={input} value={form.rsvp_deadline} onChange={(e) => set("rsvp_deadline", e.target.value)} /></label>
            <InvitationPhotoField photo={form.photo} position={form.photo_position} onPhoto={p => set("photo", p)} onPosition={p => set("photo_position", p)} />
            <div>
              <span className={label}>{c.qrFor}</span>
              {guests.length > 0 ? (
                <>
                  <select className={input} value={guestToken} onChange={(e) => setGuestToken(e.target.value)}>
                    {guests.map((g) => <option key={g.token} value={g.token}>{g.name}</option>)}
                  </select>
                  <p className="mt-1 text-xs text-muted-foreground">{c.qrHint}</p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">{c.noGuests} <Link to="/guests" className="text-gold hover:underline">{c.addGuests} →</Link></p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button type="button" onClick={save} disabled={status === "saving"} className="btn-gold inline-flex items-center gap-2 px-6 py-2.5 text-sm disabled:opacity-60"><Save className="h-4 w-4" /> {c.save}</button>
              <button type="button" onClick={() => window.print()} className="btn-outline-navy inline-flex items-center gap-2 px-6 py-2.5 text-sm"><Printer className="h-4 w-4" /> {c.print}</button>
              {status === "saved" && <span className="text-sm text-gold">{c.saved}</span>}
              {status === "err" && <span className="text-sm text-destructive">{c.saveErr}</span>}
            </div>
            {isFree && (
              <div className="rounded-lg border border-gold/40 bg-gold/5 p-4 text-sm">
                <p className="flex items-center gap-2 font-medium text-foreground"><Sparkles className="h-4 w-4 text-gold" />{t.upgrade.exportTitle}</p>
                <p className="mt-1 text-muted-foreground">{t.upgrade.exportSub} <Link to="/" hash="pricing" className="text-gold underline">{t.upgrade.cta}</Link></p>
              </div>
            )}
            <div className="flex flex-wrap gap-3 text-sm">
              <a href={`https://wa.me/?text=${encodeURIComponent(rsvpUrl)}`} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">WhatsApp</a>
              <a href={`mailto:?subject=${encodeURIComponent(names)}&body=${encodeURIComponent(rsvpUrl)}`} className="text-gold hover:underline">Email</a>
            </div>
            <div className="rounded-lg border p-4 text-sm">
              <p className="font-medium text-foreground">{STORY[lang].title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{STORY[lang].sub}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(["save", "married"] as const).map((k) => (
                  <button key={k} type="button" onClick={() => downloadStory(k, names, fmtDate(form.event_date, lang), form.photo, th, STORY[lang][k], form.photo_position)}
                    className="btn-outline-navy px-4 py-2 text-xs">{STORY[lang].dl} · {STORY[lang][k]}</button>
                ))}
              </div>
            </div>
            <div className="rounded-lg border border-gold/40 bg-gold/5 p-4 text-sm">
              <p className="text-foreground">{c.printTitle}</p>
              <Link to="/vendors" search={{ cat: "stationery" }} className="mt-2 inline-flex items-center gap-1 font-medium text-gold hover:underline">{c.printCta} →</Link>
            </div>
          </div>

          {/* Live preview */}
          {sigId ? (() => {
            const kind = signatureKind(sigId);
            const [l1, l2] = sc.places[kind];
            const reg = [registry?.iban ? `${t.registry.iban}: ${registry.iban}` : "", registry?.iris ? `${t.registry.iris}: ${registry.iris}` : ""].filter(Boolean);
            return (
              <div id="invitation-print" className="mx-auto w-full max-w-[460px] space-y-6">
                {(sigId === "wax-seal" || sigId === "champagne-gold") && (
                  <div className="print:hidden">
                    <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">{lang === "el" ? "Έτσι το ανοίγει ο καλεσμένος" : lang === "it" ? "Così lo apre l'ospite" : "How your guest opens it"}</p>
                    <EnvelopeReveal key={`${sigId}${names}`} variant={sigId === "champagne-gold" ? "champagne" : "ivory"} quote={sigId === "champagne-gold" ? (lang === "el" ? "Άξιζε να υπάρξουμε για να συναντηθούμε" : lang === "it" ? "Valeva la pena esistere per incontrarci" : "It was worth existing, just to meet") : undefined} mono={monogramOf(names)} label={lang === "el" ? "Πατήστε για να ανοίξει" : lang === "it" ? "Tocca per aprire" : "Tap to open"}>
                      <SignatureFront id={sigId} className="h-full rounded-xl shadow-elegant" names={names} eyebrow={sc.eyebrow[kind]}
                        message={form.message || sc.msg[kind] || c.defaultMsg} dateText={fmtDate(form.event_date, lang)} timeText={form.event_time}
                        places={[{ label: l1, value: form.ceremony }, { label: l2, value: form.reception }]} />
                    </EnvelopeReveal>
                  </div>
                )}
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground print:hidden">{c.front}</p>
                <SignatureFront id={sigId} className="inv-side inv-signature rounded-xl shadow-elegant" names={names} eyebrow={sc.eyebrow[kind]}
                  message={form.message || sc.msg[kind] || c.defaultMsg} photo={form.photo} photoPosition={form.photo_position}
                  dateText={fmtDate(form.event_date, lang)} timeText={form.event_time}
                  places={[{ label: l1, value: form.ceremony }, { label: l2, value: form.reception }]} />
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground print:hidden">{c.back}</p>
                <SignatureBack id={sigId} className="inv-side inv-signature rounded-xl shadow-elegant" names={names} title={t.rsvp.question}
                  scanHint={sc.scan} qr={qr} deadline={form.rsvp_deadline ? `${c.rsvpBy} ${fmtDate(form.rsvp_deadline, lang)}` : undefined} registry={reg} />
              </div>
            );
          })() : (
          <div id="invitation-print" className="space-y-6">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground print:hidden">{c.front}</p>
            <div className={side} style={{ background: th.bg, color: th.fg }}>
              <div className="relative isolate mx-auto max-w-md rounded-lg px-6 py-10" style={{ border: `1px solid ${th.border}` }}>
                <InvitationArt th={th} />
                {form.photo
                  ? <img src={form.photo} alt={names} className="mx-auto h-40 w-40 rounded-full object-cover" style={{ objectPosition: form.photo_position, border: `3px solid ${th.accent}` }} />
                  : <Heart className="mx-auto h-8 w-8" style={{ color: th.accent, fill: th.accent }} />}
                <p className="mt-6 text-sm leading-relaxed opacity-90">{form.message || c.defaultMsg}</p>
                <h2 className="mt-4 text-4xl" style={{ fontFamily: th.font, color: th.fg }}>{names}</h2>
                <div className="mx-auto mt-6 h-px w-24" style={{ background: th.accent }} />
                {form.event_date && <p className="mt-6 text-sm">{fmtDate(form.event_date, lang)}{form.event_time ? ` · ${form.event_time}` : ""}</p>}
                {form.ceremony && <p className="mt-2 text-sm opacity-80"><span style={{ color: th.accent }}>{c.ceremonyL}:</span> {form.ceremony}</p>}
                {form.reception && <p className="mt-1 text-sm opacity-80"><span style={{ color: th.accent }}>{c.receptionL}:</span> {form.reception}</p>}
                <p className="mt-8 text-xs opacity-60">Kalesma</p>
              </div>
            </div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground print:hidden">{c.back}</p>
            <div className={side} style={{ background: th.bg, color: th.fg }}>
              <div className="relative isolate mx-auto max-w-md rounded-lg px-6 py-10" style={{ border: `1px solid ${th.border}` }}>
                <InvitationArt th={th} />
                <p className="text-xs uppercase tracking-[0.3em]" style={{ color: th.accent }}>RSVP</p>
                <h2 className="mt-3 text-2xl" style={{ fontFamily: th.font, color: th.fg }}>{t.rsvp.question}</h2>
                {qr ? <img src={qr} alt="RSVP QR" className="mx-auto mt-6 h-44 w-44 rounded-lg" /> : <div className="mx-auto mt-6 h-44 w-44 animate-pulse rounded-lg opacity-20" style={{ background: th.fg }} />}
                {form.rsvp_deadline && <p className="mt-6 text-lg" style={{ fontFamily: th.font, color: th.accent }}>{c.rsvpBy} {fmtDate(form.rsvp_deadline, lang)}</p>}
                {registry?.iban && <p className="mt-4 text-xs opacity-70">{t.registry.iban}: {registry.iban}</p>}
                {registry?.iris && <p className="text-xs opacity-70">{t.registry.iris}: {registry.iris}</p>}
                <p className="mt-8 text-xs opacity-60">{names} · Kalesma</p>
              </div>
            </div>
          </div>
          )}
        </div>
      </section>
      <TemplatePickerModal
        open={tplOpen}
        onClose={() => setTplOpen(false)}
        onSelect={applyTemplate}
      />
      <QuickFillModal open={quickOpen} lang={lang} onClose={() => setQuickOpen(false)} onFill={applyQuickFill} />
    </PageShell>
  );
}
