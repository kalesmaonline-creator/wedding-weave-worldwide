import { describe, it, expect } from "vitest";
import { coupleTriggers, coupleConsentBlock, salesSendDecision, validateSalesDraft, recommendedPlan, hotLeadScore, clampDailyCap, parseBusinessNames, b2bAngle } from "@/lib/sales-manager";

const now = Date.parse("2026-12-19T06:00:00Z");
const ago = (h: number) => new Date(now - h * 3600_000).toISOString();
const signals = { hasPaidPlan: false, guestCount: 0, invitationAt: null, checklistAt: null, now };

describe("sales manager: who is selected", () => {
  it("selects a free invitation made 48 hours ago, not earlier and not after a week", () => {
    expect(coupleTriggers({ ...signals, invitationAt: ago(47) })).toEqual([]);
    expect(coupleTriggers({ ...signals, invitationAt: ago(48) })).toEqual(["invitation48"]);
    expect(coupleTriggers({ ...signals, invitationAt: ago(8 * 24) })).toEqual([]);
  });
  it("selects at 16 guests, below the free limit of 20", () => {
    expect(coupleTriggers({ ...signals, guestCount: 15 })).toEqual([]);
    expect(coupleTriggers({ ...signals, guestCount: 16 })).toEqual(["guests16"]);
  });
  it("selects a checklist download from 3 days ago", () => {
    expect(coupleTriggers({ ...signals, checklistAt: ago(71) })).toEqual([]);
    expect(coupleTriggers({ ...signals, checklistAt: ago(72) })).toEqual(["checklist"]);
  });
  it("never selects someone with a paid plan", () => {
    expect(coupleTriggers({ hasPaidPlan: true, guestCount: 19, invitationAt: ago(50), checklistAt: ago(80), now })).toEqual([]);
  });
  it("recommends Premium only with the checklist, whose coupon is Premium-only", () => {
    expect(recommendedPlan("checklist")).toBe("premium");
    expect(recommendedPlan("guests16")).toBe("standard");
    expect(recommendedPlan("invitation48")).toBe("standard");
  });
  it("ranks more triggers and an unpaid order higher", () => {
    expect(hotLeadScore(["guests16", "invitation48"], false)).toBeGreaterThan(hotLeadScore(["invitation48"], false));
    expect(hotLeadScore(["invitation48"], true)).toBeGreaterThan(hotLeadScore(["invitation48"], false));
  });
});

describe("sales manager: consent and unsubscribe", () => {
  const account = { hasAccount: true, accountConsent: true, withdrawn: false, emailConfirmed: true, listConsent: null, listConfirmed: false, unsubscribed: false, privileged: false };
  it("allows an account with marketing consent and a confirmed email", () => { expect(coupleConsentBlock(account)).toBeNull(); });
  it("blocks an account that never ticked the consent box", () => {
    expect(coupleConsentBlock({ ...account, accountConsent: null })).toBe("no_consent");
    expect(coupleConsentBlock({ ...account, accountConsent: false })).toBe("no_consent");
  });
  it("blocks anyone who unsubscribed, through any link", () => {
    expect(coupleConsentBlock({ ...account, unsubscribed: true })).toBe("unsubscribed");
    expect(coupleConsentBlock({ ...account, withdrawn: true })).toBe("unsubscribed");
    expect(coupleConsentBlock({ ...account, listConsent: false })).toBe("unsubscribed");
  });
  it("blocks unconfirmed emails, professionals and admins", () => {
    expect(coupleConsentBlock({ ...account, emailConfirmed: false })).toBe("email_not_confirmed");
    expect(coupleConsentBlock({ ...account, privileged: true })).toBe("not_a_couple");
  });
  it("needs a confirmed list sign-up when there is no account", () => {
    const lead = { ...account, hasAccount: false, accountConsent: null };
    expect(coupleConsentBlock(lead)).toBe("no_consent");
    expect(coupleConsentBlock({ ...lead, listConsent: true })).toBe("email_not_confirmed");
    expect(coupleConsentBlock({ ...lead, listConsent: true, listConfirmed: true })).toBeNull();
  });
});

describe("sales manager: caps and Auto-Pilot", () => {
  const ok = { autopilot: true, approved: false, consentBlock: null, lastSalesSentAt: null, sentLast24h: 0, dailyCap: 30, providerReady: true, now };
  it("sends nothing while Auto-Pilot is off, unless the owner approved that email", () => {
    expect(salesSendDecision({ ...ok, autopilot: false })).toEqual({ action: "hold", reason: "autopilot_off" });
    expect(salesSendDecision({ ...ok, autopilot: false, approved: true })).toEqual({ action: "send" });
  });
  it("an approval never overrides missing consent or an unsubscribe", () => {
    expect(salesSendDecision({ ...ok, approved: true, consentBlock: "unsubscribed" })).toEqual({ action: "skip", reason: "unsubscribed" });
    expect(salesSendDecision({ ...ok, consentBlock: "no_consent" })).toEqual({ action: "skip", reason: "no_consent" });
  });
  it("sends at most one sales email per person per 7 days", () => {
    expect(salesSendDecision({ ...ok, lastSalesSentAt: ago(6 * 24) })).toEqual({ action: "queue", reason: "weekly_limit" });
    expect(salesSendDecision({ ...ok, lastSalesSentAt: ago(7 * 24) })).toEqual({ action: "send" });
  });
  it("stops at the daily cap", () => {
    expect(salesSendDecision({ ...ok, sentLast24h: 29 })).toEqual({ action: "send" });
    expect(salesSendDecision({ ...ok, sentLast24h: 30 })).toEqual({ action: "queue", reason: "daily_cap" });
    expect(salesSendDecision({ ...ok, dailyCap: 0 })).toEqual({ action: "queue", reason: "daily_cap" });
  });
  it("queues when no email provider is active", () => {
    expect(salesSendDecision({ ...ok, providerReady: false })).toEqual({ action: "queue", reason: "no_provider" });
  });
  it("keeps the cap between 0 and 200", () => {
    expect(clampDailyCap(-5)).toBe(0); expect(clampDailyCap(30.9)).toBe(30); expect(clampDailyCap(5000)).toBe(200); expect(clampDailyCap(Number.NaN)).toBe(30);
  });
});

describe("sales manager: AI output", () => {
  const allowed = { amounts: [59, 119, 199], percents: [15], codes: ["KALESMA15"] };
  const body = "Καλησπέρα σας! Είδα ότι ετοιμάζετε το προσκλητήριό σας και ήθελα να σας πω δυο λόγια για το πακέτο Basic στα 59€.";
  it("accepts real prices and the real coupon", () => {
    expect(validateSalesDraft({ subject: "Το προσκλητήριό σας", body: `${body} Με το KALESMA15 έχετε 15% στο Premium (119€).` }, allowed).subject).toBe("Το προσκλητήριό σας");
  });
  it("rejects an invented price, discount or code", () => {
    expect(() => validateSalesDraft({ subject: "Προσφορά", body: `${body} Μόνο σήμερα 39€!` }, allowed)).toThrow("ai_output_unknown_price");
    expect(() => validateSalesDraft({ subject: "Προσφορά", body: `${body} Έκπτωση 30% για εσάς.` }, allowed)).toThrow("ai_output_unknown_percent");
    expect(() => validateSalesDraft({ subject: "Προσφορά", body: `${body} Κωδικός SUPER50.` }, allowed)).toThrow("ai_output_unknown_code");
  });
  it("rejects links outside Kalesma and strips HTML", () => {
    expect(() => validateSalesDraft({ subject: "Δείτε", body: `${body} https://example.com/win` }, allowed)).toThrow("ai_output_unknown_link");
    expect(validateSalesDraft({ subject: "Δείτε", body: `<b>${body}</b> https://kalesma.online/create` }, allowed).body).not.toContain("<b>");
  });
  it("rejects empty output", () => { expect(() => validateSalesDraft({ subject: "", body: "" }, allowed)).toThrow("ai_output_empty"); });
});

describe("sales manager: B2B drafts", () => {
  it("limits pasted names and drops duplicates", () => {
    expect(parseBusinessNames("Κτήμα Α\nκτήμα α, Κτήμα Β;;\n x \nΚτήμα 1\nΚτήμα 2\nΚτήμα 3\nΚτήμα 4\nΚτήμα 5\nΚτήμα 6")).toHaveLength(6);
    expect(parseBusinessNames("Κτήμα Α\nκτήμα α")).toEqual(["Κτήμα Α"]);
  });
  it("leads with the photo stream for photographers and with seating and dietary RSVP for venues and planners", () => {
    expect(b2bAngle("Φωτογράφοι")).toContain("Live Photo Stream");
    expect(b2bAngle("Κτήματα")).toContain("αλλεργίες");
    expect(b2bAngle("Wedding Planners")).toContain("Πλάνο τραπεζιών");
  });
});

import { detectMessageLang, languageInstruction, parseSalesLang, quickReplySignature, salesSignature, withLang } from "@/lib/sales-manager";
describe("sales manager languages", () => {
  it("falls back to Greek for anything that is not English or Italian", () => {
    expect(parseSalesLang("en-GB")).toBe("en");
    expect(parseSalesLang("IT")).toBe("it");
    expect(parseSalesLang("el")).toBe("el");
    expect(parseSalesLang(null)).toBe("el");
    expect(parseSalesLang("de")).toBe("el");
  });
  it("detects the language of a pasted message", () => {
    expect(detectMessageLang("Γεια σας, θέλω πληροφορίες")).toBe("el");
    expect(detectMessageLang("Ciao, vorrei un invito per il nostro matrimonio")).toBe("it");
    expect(detectMessageLang("Hi, how much does the premium plan cost?")).toBe("en");
  });
  it("signs in the recipient's language", () => {
    expect(salesSignature("el")).toContain("Αγγελική Καρβελά · Kalesma");
    expect(salesSignature("en")).toContain("Angeliki Karvela · Kalesma");
    expect(salesSignature("it")).toContain("Cordiali saluti");
    expect(quickReplySignature("it")).toContain("Angeliki Karvela · Kalesma");
  });
  it("puts the language on the unsubscribe link", () => {
    expect(withLang("https://kalesma.online/api/public/customer-email?action=unsubscribe&token=t", "it")).toMatch(/&lang=it$/);
    expect(withLang("https://kalesma.online/x?token=t&lang=el", "en")).toBe("https://kalesma.online/x?token=t&lang=en");
    expect(withLang("", "en")).toBe("");
  });
  it("asks the AI for another language only when needed", () => {
    expect(languageInstruction("el")).toBe("");
    expect(languageInstruction("en")).toContain("ΑΓΓΛΙΚΑ");
    expect(languageInstruction("it")).toContain("ΙΤΑΛΙΚΑ");
  });
});
