import { z } from "zod";

const field = z.string().trim().max(200).optional();
export const outreachInputSchema = z.object({
  type: z.enum(["b2c", "b2b"]),
  email: z.string().trim().email().max(254).transform((v) => v.toLowerCase()).optional(),
  name: field, business_name: field, category: field, city: field,
  website: z.string().trim().max(500).optional(), phone: field, event_type: field,
  consent: z.boolean().default(false),
  action: z.enum(["generate", "send"]).default("generate"),
  id: z.string().uuid().optional(), source_id: z.string().uuid().optional(),
}).refine((v) => v.email || v.id || v.source_id, { message: "Απαιτείται email ή αναγνωριστικό." });
export type OutreachInput = z.infer<typeof outreachInputSchema>;
export type OutreachType = OutreachInput["type"];
export function outreachStatusLabel(status: string | null | undefined): string {
  return ({ new: "Νέα επαφή", drafted: "Προσχέδιο", email_sent: "Στάλθηκε", failed: "Αποτυχία", unsubscribed: "Διαγραφή" } as Record<string, string>)[status ?? ""] ?? "Δεν έχει δημιουργηθεί προσχέδιο";
}

/** Model output is plain text, never executable HTML or header values. */
export function sanitizeOutreachText(value: string, limit = 6000): string {
  return value.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim().slice(0, limit);
}
export function escapeOutreachHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}
export function outreachDedupeReason(input: { unsubscribed: boolean; existingId?: string; requestedId?: string; knownProfessional: boolean }): string | null {
  if (input.unsubscribed) return "unsubscribed";
  if (input.knownProfessional) return "known_professional";
  if (input.existingId && input.existingId !== input.requestedId) return "duplicate";
  return null;
}
export function outreachDailyCap(value?: string): number {
  if (!value || !/^\d+$/.test(value)) return 15;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : 15;
}
export function outreachSendDecision(input: { type: OutreachType; consent: boolean; action: "generate" | "send"; autoB2b: boolean; sentToday: number; cap: number }): string | null {
  // Resend may not be used for cold outreach, including manually initiated sends.
  if (!input.consent) return "consent_required";
  if (input.type === "b2b") {
    if (input.action !== "send" && !input.autoB2b) return "auto_b2b_disabled";
    if (input.sentToday >= input.cap) return "daily_cap";
  }
  return null;
}
export function validateOutreachDraft(raw: unknown, type: OutreachType) {
  const result = z.object({ subject: z.string().min(1).max(300), content: z.string().min(1).max(6000), invitation_draft: z.string().max(3000).default("") }).parse(raw);
  const subject = sanitizeOutreachText(result.subject, 160).replace(/[\r\n]+/g, " ");
  const content = sanitizeOutreachText(result.content);
  const invitation = sanitizeOutreachText(result.invitation_draft, 3000);
  if (!subject || !content) throw new Error("invalid_ai_output");
  if (type === "b2b") {
    if (content.split(/\s+/).length > 120 || /[€$%]|\b\d+\b|τιμ[ήέών]|προμήθει|μπόνους|bonus|commission|discount|κόστος/i.test(`${subject} ${content}`)) throw new Error("b2b_content_policy");
    const urls = content.match(/(?:https?:\/\/|www\.)[^\s]+/gi) ?? [];
    if (urls.some((url) => !/^https?:\/\/kalesma\.online\/vendor-apply[.!;,]?$/i.test(url))) throw new Error("b2b_content_policy");
  } else if (!invitation.includes("[Όνομα Α]") || !invitation.includes("[Όνομα Β]")) {
    throw new Error("invitation_placeholders_required");
  }
  return { subject, content, invitation_draft: type === "b2c" ? invitation : "" };
}
export async function constantTimeOutreachSecret(received: string, expected: string): Promise<boolean> {
  if (expected.length < 32 || received.length > 1024) return false;
  const encode = new TextEncoder();
  const [a, b] = await Promise.all([crypto.subtle.digest("SHA-256", encode.encode(received)), crypto.subtle.digest("SHA-256", encode.encode(expected))]);
  const left = new Uint8Array(a), right = new Uint8Array(b);
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= (left[i] ?? 0) ^ (right[i] ?? 0);
  return difference === 0;
}