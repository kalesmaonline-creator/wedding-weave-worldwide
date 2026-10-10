// Server-only email sending through the Resend connection (Lovable connector gateway).
// Never import this module from client components — it reads secrets from the
// server runtime only. All functions are best-effort: they log failures and
// never throw, so a mail outage can never break the user's action.

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

// Real sending address; works once kalesma.online is verified in Resend.
const VERIFIED_FROM = "Kalesma <notifications@kalesma.online>";
// Test address: Resend delivers it only to the Resend account owner (the admin).
const FALLBACK_FROM = "Kalesma <onboarding@resend.dev>";

type SendResult = { sent: boolean; reason?: string };

async function postEmail(from: string, to: string[], subject: string, text: string, html?: string) {
  const LOVABLE_API_KEY = process.env["LOVABLE_API_KEY"];
  const RESEND_API_KEY = process.env["RESEND_API_KEY"];
  if (!LOVABLE_API_KEY || !RESEND_API_KEY) {
    return { ok: false as const, status: 0, body: "email credentials are not configured" };
  }
  const res = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": RESEND_API_KEY,
    },
    body: JSON.stringify({ from, to, subject, text, ...(html ? { html } : {}) }),
  });
  const body = await res.text();
  return { ok: res.ok as boolean, status: res.status, body };
}

/** Send one email to one recipient. Never throws. */
export async function sendEmail(to: string, subject: string, text: string, html?: string): Promise<SendResult> {
  const recipient = to.trim();
  if (!recipient || !recipient.includes("@") || recipient.length > 255) return { sent: false, reason: "invalid_recipient" };
  try {
    // Prefer the real domain; while it is unverified Resend refuses it, so fall
    // back to the test address (which only reaches the account owner).
    let r = await postEmail(VERIFIED_FROM, [recipient], subject, text, html);
    if (!r.ok) r = await postEmail(FALLBACK_FROM, [recipient], subject, text, html);
    if (!r.ok) {
      console.error(`[email] send failed [${r.status}]: ${r.body}`);
      return { sent: false, reason: `resend_${r.status || "no_creds"}` };
    }
    return { sent: true };
  } catch (err) {
    console.error("[email] send error:", err);
    return { sent: false, reason: "exception" };
  }
}

/** Send a branded templated email (from templates.ts) to one recipient. */
export async function sendTemplate(to: string, subject: string, rendered: { html: string; text: string }): Promise<SendResult> {
  return sendEmail(to, subject, rendered.text, rendered.html);
}

async function adminDb(): Promise<any> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as any;
}

/** Notify every server-verified admin (user_roles). Best effort, never throws. */
export async function notifyAdmins(subject: string, text: string, rendered?: { html: string; text: string }): Promise<void> {
  try {
    const db = await adminDb();
    const { data: roles, error } = await db.from("user_roles").select("user_id").eq("role", "admin");
    if (error || !roles?.length) {
      console.error("[email] no admin roles found:", error?.message);
      return;
    }
    const ids = roles.map((r: { user_id: string }) => r.user_id);
    const { data: profiles } = await db.from("profiles").select("email").in("id", ids);
    const emails = (profiles ?? []).map((p: { email: string | null }) => p.email).filter(Boolean);
    for (const email of emails as string[]) await sendEmail(email, subject, rendered?.text ?? text, rendered?.html);
  } catch (err) {
    console.error("[email] admin notify error:", err);
  }
}

/** Notify one app user by their profile email. Best effort, never throws. */
export async function notifyUser(userId: string, subject: string, text: string, rendered?: { html: string; text: string }): Promise<void> {
  try {
    const db = await adminDb();
    const { data: profile } = await db.from("profiles").select("email").eq("id", userId).maybeSingle();
    if (profile?.email) await sendEmail(profile.email, rendered?.text ?? text, rendered?.html, undefined as never).catch(() => undefined) as never;
  } catch (err) {
    console.error("[email] user notify error:", err);
  }
}
