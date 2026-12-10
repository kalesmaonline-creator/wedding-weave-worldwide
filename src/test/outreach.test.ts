import { afterEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import { constantTimeOutreachSecret, escapeOutreachHtml, outreachDailyCap, outreachDedupeReason, outreachInputSchema, outreachSendDecision, sanitizeOutreachText, validateOutreachDraft } from "@/lib/outreach";

afterEach(() => vi.unstubAllGlobals());
describe("outreach input and sanitizer", () => {
  it("validates and normalizes an email rather than accepting a phone as email", () => {
    expect(outreachInputSchema.parse({ type: "b2c", email: " NAME@EXAMPLE.COM " }).email).toBe("name@example.com");
    expect(outreachInputSchema.safeParse({ type: "b2c", email: "6934489451" }).success).toBe(false);
  });
  it("requires a target and defaults to generating without consent", () => {
    expect(outreachInputSchema.safeParse({ type: "b2c" }).success).toBe(false);
    expect(outreachInputSchema.parse({ type: "b2b", email: "business@example.com" })).toMatchObject({ action: "generate", consent: false });
  });
  it("removes executable HTML, controls and truncates model output", () => {
    expect(sanitizeOutreachText('<script>alert(1)</script><style>bad</style><b>Γεια</b>\u0000')).toBe("Γεια");
    expect(sanitizeOutreachText("123456", 4)).toBe("1234");
    expect(escapeOutreachHtml('<img src=x onerror="bad">&')).toBe("&lt;img src=x onerror=&quot;bad&quot;&gt;&amp;");
  });
  it("keeps subjects on one line and requires both invitation placeholders", () => {
    expect(validateOutreachDraft({ subject: "Γεια\r\nBcc: test", content: "Καλώς ήρθατε", invitation_draft: "[Όνομα Α] και [Όνομα Β]" }, "b2c").subject).toBe("Γεια Bcc: test");
    expect(() => validateOutreachDraft({ subject: "Γεια", content: "Καλώς ήρθατε", invitation_draft: "Ένα όνομα" }, "b2c")).toThrow("invitation_placeholders_required");
  });
  it("rejects B2B prices, commissions and more than 120 words", () => {
    for (const content of ["Τιμή 19€", "Προμήθεια 5%", "Δώρο bonus", Array(121).fill("λέξη").join(" ")]) {
      expect(() => validateOutreachDraft({ subject: "Συνεργασία", content }, "b2b")).toThrow("b2b_content_policy");
    }
    expect(validateOutreachDraft({ subject: "Συνεργασία", content: "Δωρεάν καταχώριση στο https://kalesma.online/vendor-apply για να σας βρίσκουν τα ζευγάρια." }, "b2b").invitation_draft).toBe("");
  });
  it("rejects third-party links in B2B generated content", () => {
    expect(() => validateOutreachDraft({ subject: "Συνεργασία", content: "Δείτε https://example.com/" }, "b2b")).toThrow("b2b_content_policy");
  });
});
describe("outreach deduplication", () => {
  it("suppresses unsubscribed recipients before any duplicate exception", () => {
    expect(outreachDedupeReason({ unsubscribed: true, knownProfessional: false, existingId: "one", requestedId: "one" })).toBe("unsubscribed");
  });
  it("skips emails already in vendor profiles or partners", () => {
    expect(outreachDedupeReason({ unsubscribed: false, knownProfessional: true })).toBe("known_professional");
  });
  it("allows the same draft by id but never a new duplicate", () => {
    expect(outreachDedupeReason({ unsubscribed: false, knownProfessional: false, existingId: "one" })).toBe("duplicate");
    expect(outreachDedupeReason({ unsubscribed: false, knownProfessional: false, existingId: "one", requestedId: "two" })).toBe("duplicate");
    expect(outreachDedupeReason({ unsubscribed: false, knownProfessional: false, existingId: "one", requestedId: "one" })).toBeNull();
  });
});
describe("outreach sending rules", () => {
  const base = { type: "b2b" as const, consent: true, action: "generate" as const, autoB2b: false, sentToday: 0, cap: 15 };
  it("defaults the daily cap to 15 and accepts zero to disable sends", () => {
    expect(outreachDailyCap()).toBe(15);
    expect(outreachDailyCap("bad")).toBe(15);
    expect(outreachDailyCap("-1")).toBe(15);
    expect(outreachDailyCap("0")).toBe(0);
    expect(outreachDailyCap("8")).toBe(8);
  });
  it("blocks all B2C sends without consent even if an admin requests send", () => {
    expect(outreachSendDecision({ ...base, type: "b2c", consent: false, action: "send" })).toBe("consent_required");
    expect(outreachSendDecision({ ...base, type: "b2c", consent: true })).toBeNull();
  });
  it("keeps automatic B2B disabled by default", () => {
    expect(outreachSendDecision(base)).toBe("auto_b2b_disabled");
    expect(outreachSendDecision({ ...base, autoB2b: true })).toBeNull();
  });
  it("does not allow Resend cold outreach even with AUTO_SEND_B2B or manual send", () => {
    expect(outreachSendDecision({ ...base, autoB2b: true, consent: false })).toBe("consent_required");
    expect(outreachSendDecision({ ...base, consent: false, action: "send" })).toBe("consent_required");
  });
  it("allows the fifteenth send but blocks the sixteenth in both modes", () => {
    expect(outreachSendDecision({ ...base, autoB2b: true, sentToday: 14 })).toBeNull();
    expect(outreachSendDecision({ ...base, autoB2b: true, sentToday: 15 })).toBe("daily_cap");
    expect(outreachSendDecision({ ...base, action: "send", sentToday: 15 })).toBe("daily_cap");
    expect(outreachSendDecision({ ...base, action: "send", cap: 0 })).toBe("daily_cap");
  });
  it("checks the full webhook secret and rejects absent configuration", async () => {
    vi.stubGlobal("crypto", webcrypto);
    const fixture = "test-only-not-a-real-secret-1234567890";
    expect(await constantTimeOutreachSecret(fixture, fixture)).toBe(true);
    expect(await constantTimeOutreachSecret(`${fixture}x`, fixture)).toBe(false);
    expect(await constantTimeOutreachSecret("", "")).toBe(false);
  });
});