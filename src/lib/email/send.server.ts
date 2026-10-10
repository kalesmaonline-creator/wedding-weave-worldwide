// Server-only email sending through Lovable's managed email API
// (@lovable.dev/email-js). Never import this module from client components —
// it reads secrets from the server runtime only. All functions are
// best-effort: they log failures and never throw, so a mail outage can never
// break the user's action.

import { EmailAPIError, sendLovableEmail } from "@lovable.dev/email-js";

const SITE_NAME = "Kalesma";
// SENDER_DOMAIN must match the subdomain delegated to Lovable's nameservers.
const SENDER_DOMAIN = "notify.kalesma.online";
const FROM_ADDRESS = `noreply@${SENDER_DOMAIN}`;

type SendResult = { sent: boolean; reason?: string };

async function postEmail(to: string, subject: string, text: string, html?: string) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) {
    return { ok: false as const, status: 0, body: "email credentials are not configured" };
  }
  try {
    await sendLovableEmail(
      {
        to,
        from: { name: SITE_NAME, address: FROM_ADDRESS },
        sender_domain: SENDER_DOMAIN,
        subject,
        html: html ?? "",
        text,
        purpose: "transactional",
        label: "app-notification",
        idempotency_key: crypto.randomUUID(),
      },
      { apiKey, sendUrl: process.env["LOVABLE_SEND_URL"] }
    );
    return { ok: true as const, status: 200, body: "" };
  } catch (err) {
    if (err instanceof EmailAPIError) {
      // A suppressed recipient (bounce/complaint/unsubscribe) is expected
      // behavior, not a failure to retry.
      if (err.code === "recipient_suppressed") {
        console.error(`[email] recipient suppressed: ${to}`);
        return { ok: false as const, status: 403, body: "recipient_suppressed" };
      }
      return { ok: false as const, status: err.status ?? 0, body: `${err.code}: ${err.message}` };
    }
    return { ok: false as const, status: 0, body: String(err) };
  }
}

/** Send one email to one recipient. Never throws. */
export async function sendEmail(to: string, subject: string, text: string, html?: string): Promise<SendResult> {
  const recipient = to.trim();
  if (!recipient || !recipient.includes("@") || recipient.length > 255) return { sent: false, reason: "invalid_recipient" };
  try {
    const r = await postEmail(recipient, subject, text, html);
    if (!r.ok) {
      console.error(`[email] send failed [${r.status}]: ${r.body}`);
      return { sent: false, reason: `email_${r.status || "no_creds"}` };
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
    if (profile?.email) await sendEmail(profile.email, subject, rendered?.text ?? text, rendered?.html);
  } catch (err) {
    console.error("[email] user notify error:", err);
  }
}
