// Branded HTML email templates for Kalesma notifications.
// Server-only: used by send.server.ts call sites. Emails are bilingual
// (Greek primary, English and Italian secondary) because the recipient's UI language is
// not known on the server.

export type EmailRow = { label: string; value: string };

type TemplateInput = {
  title: string;
  titleEn: string;
  titleIt?: string;
  intro?: string;
  introEn?: string;
  introIt?: string;
  rows?: EmailRow[];
  body?: string;
  ctaLabel?: string;
  ctaUrl?: string;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const BRAND = "#b76e79"; // Kalesma rose-gold accent
const INK = "#3d2c29";

/** Render a branded HTML email + plain-text fallback. */
export function renderEmail(t: TemplateInput): { html: string; text: string } {
  const rowsHtml = (t.rows ?? [])
    .map(
      (r) => `<tr>
        <td style="padding:8px 0;color:#8a6f6b;font-size:13px;vertical-align:top;width:160px;">${esc(r.label)}</td>
        <td style="padding:8px 0;color:${INK};font-size:14px;">${esc(r.value)}</td>
      </tr>`,
    )
    .join("");

  const ctaHtml = t.ctaUrl
    ? `<div style="text-align:center;margin:28px 0 8px;">
        <a href="${t.ctaUrl}" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 32px;border-radius:999px;">${esc(t.ctaLabel ?? "Άνοιγμα")}</a>
      </div>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="el">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#faf6f4;font-family:Georgia,'Times New Roman',serif;">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
    <div style="text-align:center;padding:8px 0 24px;">
      <span style="font-size:26px;letter-spacing:4px;color:${BRAND};font-weight:600;">KALESMA</span>
      <div style="font-size:11px;letter-spacing:2px;color:#a08a85;text-transform:uppercase;margin-top:4px;">kalesma.online</div>
    </div>
    <div style="background:#ffffff;border:1px solid #efe3e0;border-radius:16px;padding:32px 28px;">
      <h1 style="margin:0 0 4px;font-size:22px;color:${INK};font-weight:600;">${esc(t.title)}</h1>
      <p style="margin:0 0 20px;font-size:13px;color:#a08a85;font-style:italic;">${esc(t.titleEn)}${t.titleIt ? ` · ${esc(t.titleIt)}` : ""}</p>
      ${t.intro ? `<p style="margin:0 0 4px;font-size:15px;line-height:1.6;color:${INK};">${esc(t.intro)}</p>` : ""}
      ${t.introEn ? `<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#a08a85;">${esc(t.introEn)}</p>` : ""}
      ${t.introIt ? `<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#a08a85;">${esc(t.introIt)}</p>` : ""}
      ${rowsHtml ? `<table role="presentation" style="width:100%;border-collapse:collapse;margin:8px 0 4px;border-top:1px solid #f3e9e6;">${rowsHtml}</table>` : ""}
      ${t.body ? `<div style="margin:16px 0 0;padding:14px 16px;background:#faf6f4;border-radius:10px;font-size:14px;line-height:1.7;color:${INK};white-space:pre-wrap;">${esc(t.body)}</div>` : ""}
      ${ctaHtml}
    </div>
    <p style="text-align:center;font-size:11px;color:#b9a5a0;margin:20px 0 0;line-height:1.6;">
      Kalesma — Ψηφιακές προσκλήσεις &amp; οργάνωση εκδηλώσεων · Digital invitations &amp; event planning · Inviti digitali &amp; organizzazione eventi<br>
      <a href="https://kalesma.online" style="color:${BRAND};text-decoration:none;">kalesma.online</a>
    </p>
  </div>
</body>
</html>`;

  const lines = [
    t.title,
    t.intro ?? "",
    ...(t.rows ?? []).map((r) => `${r.label}: ${r.value}`),
    t.body ?? "",
    t.ctaUrl ? `${t.ctaLabel ?? "Open"}: ${t.ctaUrl}` : "",
  ].filter(Boolean);
  return { html, text: lines.join("\n") };
}

// ---- Concrete templates ----

export const tplAdminQuoteRequest = (p: { kind: string; vendorName: string; couple: string; eventDate?: string | null; guests?: number | null; message: string }) =>
  renderEmail({
    title: `Νέο αίτημα ${p.kind === "booking" ? "κράτησης" : "προσφοράς"}`,
    titleEn: `New ${p.kind === "booking" ? "booking" : "quote"} request`,
    rows: [
      { label: "Ζευγάρι / Couple", value: p.couple },
      { label: "Επαγγελματίας / Vendor", value: p.vendorName },
      { label: "Ημερομηνία / Date", value: p.eventDate || "—" },
      { label: "Καλεσμένοι / Guests", value: p.guests != null ? String(p.guests) : "—" },
    ],
    body: p.message,
    ctaLabel: "Άνοιγμα στο Admin",
    ctaUrl: "https://kalesma.online/admin",
  });

export const tplQuoteAnswered = (p: { vendorName: string; offerAmount: number | null; reply: string }) =>
  renderEmail({
    title: `Νέα απάντηση από ${p.vendorName}`,
    titleEn: `New reply from ${p.vendorName}`,
    intro: "Ο επαγγελματίας απάντησε στο αίτημά σας.",
    introEn: "The professional has replied to your request.",
    titleIt: `Nuova risposta da ${p.vendorName}`,
    introIt: "Il professionista ha risposto alla vostra richiesta.",
    rows: p.offerAmount !== null ? [{ label: "Προσφορά / Offer", value: `${p.offerAmount}€` }] : [],
    body: p.reply,
    ctaLabel: "Δείτε την απάντηση",
    ctaUrl: "https://kalesma.online/requests",
  });

export const tplQuoteForVendor = (p: { kind: string; eventDate: string; guests: number | null; text: string }) =>
  renderEmail({
    title: p.kind === "booking" ? "Νέο αίτημα κράτησης" : "Νέο αίτημα προσφοράς",
    titleEn: p.kind === "booking" ? "New booking request" : "New quote request",
    intro: "Ένα ζευγάρι σάς έγραψε στο Kalesma. Απαντήστε μέσα από την πλατφόρμα.",
    introEn: "A couple wrote to you on Kalesma. Reply inside the platform.",
    titleIt: p.kind === "booking" ? "Nuova richiesta di prenotazione" : "Nuova richiesta di preventivo",
    introIt: "Una coppia vi ha scritto su Kalesma. Rispondete dalla piattaforma.",
    rows: [
      ...(p.eventDate ? [{ label: "Ημερομηνία / Date", value: p.eventDate }] : []),
      ...(p.guests ? [{ label: "Καλεσμένοι / Guests", value: String(p.guests) }] : []),
    ],
    body: p.text,
    ctaLabel: "Δείτε το αίτημα",
    ctaUrl: "https://kalesma.online/vendor",
  });

export const tplVendorApplication = (p: { businessName: string; category: string; city: string; person: string; email?: string | null; phone?: string | null; description: string }) =>
  renderEmail({
    title: "Νέα αίτηση επαγγελματία",
    titleEn: "New vendor application",
    rows: [
      { label: "Επωνυμία / Business", value: p.businessName },
      { label: "Κατηγορία / Category", value: p.category },
      { label: "Πόλη / City", value: p.city },
      { label: "Υπεύθυνος / Contact", value: p.person },
      { label: "Email", value: p.email || "—" },
      { label: "Τηλέφωνο / Phone", value: p.phone || "—" },
    ],
    body: p.description,
    ctaLabel: "Έγκριση στο Admin",
    ctaUrl: "https://kalesma.online/admin",
  });

export const tplIrisPaymentRequest = (p: { person: string; plan: string; amount: number }) =>
  renderEmail({
    title: `Νέο αίτημα πληρωμής ${p.amount}€`,
    titleEn: `New payment request €${p.amount}`,
    rows: [
      { label: "Ζευγάρι / Couple", value: p.person },
      { label: "Πακέτο / Plan", value: p.plan },
      { label: "Ποσό / Amount", value: `${p.amount}€` },
      { label: "Κατάσταση / Status", value: "Σε αναμονή επιβεβαίωσης / Pending confirmation" },
    ],
    ctaLabel: "Επιβεβαίωση στο Admin",
    ctaUrl: "https://kalesma.online/admin",
  });

export const tplRsvpAnswer = (p: { name: string; partySize: number; attending: boolean; meal?: string | null; diet?: string | null }) =>
  renderEmail({
    title: "Νέα απάντηση RSVP",
    titleEn: "New RSVP response",
    intro: `Ο/Η ${p.name} απάντησε στην πρόσκλησή σας.`,
    introEn: `${p.name} has responded to your invitation.`,
    titleIt: "Nuova risposta RSVP",
    introIt: `${p.name} ha risposto al vostro invito.`,
    rows: [
      { label: "Άτομα / Party size", value: String(p.partySize) },
      { label: "Παρουσία / Attending", value: p.attending ? "Ναι / Yes" : "Όχι / No" },
      ...(p.attending && p.meal ? [{ label: "Γεύμα / Meal", value: p.meal }] : []),
      ...(p.attending && p.diet ? [{ label: "Διατροφή / Diet", value: p.diet }] : []),
    ],
    ctaLabel: "Δείτε τη λίστα καλεσμένων",
    ctaUrl: "https://kalesma.online/guests",
  });

export const tplNewCustomerSignup = (p: { name: string; email: string }) =>
  renderEmail({
    title: "Νέα εγγραφή πελάτη",
    titleEn: "New customer signup",
    intro: "Ένας νέος πελάτης έκανε εγγραφή στο Kalesma.",
    introEn: "A new customer has signed up on Kalesma.",
    rows: [
      { label: "Όνομα / Name", value: p.name },
      { label: "Email", value: p.email },
    ],
    ctaLabel: "Άνοιγμα στο Admin",
    ctaUrl: "https://kalesma.online/admin",
  });

/** Sent to the couple right after they request a paid plan: how to pay by IRIS / bank transfer. */
export const tplPaymentInstructions = (p: { plan: string; amount: number; payeeName: string; iban: string; iris: string; reference: string; paypalUrl?: string }) =>
  renderEmail({
    title: `Οδηγίες πληρωμής — ${p.amount}€`,
    titleEn: `Payment instructions — €${p.amount}`,
    intro: "Λάβαμε το αίτημά σας. Ολοκληρώστε την πληρωμή με IRIS ή τραπεζική μεταφορά. Θα ενεργοποιήσουμε το πακέτο μόλις επιβεβαιωθεί η πληρωμή.",
    introEn: "We received your request. Please pay by IRIS or bank transfer; your plan is activated as soon as the payment is confirmed.",
    titleIt: `Istruzioni di pagamento — €${p.amount}`,
    introIt: "Abbiamo ricevuto la vostra richiesta. Pagate tramite IRIS o bonifico bancario; il pacchetto verrà attivato appena il pagamento sarà confermato.",
    rows: [
      { label: "Πακέτο / Plan", value: p.plan },
      { label: "Ποσό / Amount", value: `${p.amount}€` },
      { label: "Δικαιούχος / Payee", value: p.payeeName },
      { label: "IBAN", value: p.iban },
      { label: "IRIS (κινητό)", value: p.iris },
      ...(p.paypalUrl ? [{ label: "PayPal", value: p.paypalUrl }] : []),
      { label: "Αιτιολογία / Reference", value: p.reference },
    ],
    ctaLabel: "Ο λογαριασμός μου",
    ctaUrl: "https://kalesma.online/account",
  });

/** Sent to the couple when an admin confirms their payment. */
export const tplPaymentConfirmed = (p: { plan: string; amount: number }) =>
  renderEmail({
    title: "Η πληρωμή σας επιβεβαιώθηκε!",
    titleEn: "Your payment is confirmed!",
    intro: `Το πακέτο ${p.plan} (${p.amount}€) είναι πλέον ενεργό. Ευχαριστούμε που επιλέξατε το Kalesma.`,
    introEn: `Your ${p.plan} plan (€${p.amount}) is now active. Thank you for choosing Kalesma.`,
    titleIt: "Il vostro pagamento è confermato!",
    introIt: `Il pacchetto ${p.plan} (€${p.amount}) è ora attivo. Grazie per aver scelto Kalesma.`,
    ctaLabel: "Ξεκινήστε το προσκλητήριο",
    ctaUrl: "https://kalesma.online/invitation",
  });
