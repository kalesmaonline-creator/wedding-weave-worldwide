import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Database } from "@/integrations/supabase/types";
import { generateOutreachDraft, sendOutreachDraft } from "@/lib/outreach.server";

type Contact = Database["public"]["Tables"]["outreach_contacts"]["Row"];
const contact: Contact = { id: "00000000-0000-4000-8000-000000000001", type: "b2c", email: "test@example.com", consent: true, name: "Δείγμα", business_name: null, category: null, city: null, event_type: "Γάμος", website: null, phone: null, source: null, status: "drafted", ai_email_subject: "Το προσκλητήριό σας", ai_email_content: "Καλώς ήρθατε", ai_invitation_draft: "[Όνομα Α] και [Όνομα Β]", email_sent_at: null, error: null, unsubscribe_token: "00000000-0000-4000-8000-000000000002", created_at: null };
beforeEach(() => {
  vi.stubEnv("APINEX_API_KEY", "test-key"); vi.stubEnv("APINEX_BASE_URL", "https://apinex.example/v1"); vi.stubEnv("APINEX_MODEL", "test-model");
  vi.stubEnv("RESEND_API_KEY", "test-connection"); vi.stubEnv("LOVABLE_API_KEY", "test-gateway");
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
describe("outreach provider contracts without real requests", () => {
  it("calls the configured APInex model and parses a structured draft", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: JSON.stringify({ subject: "Καλώς ήρθατε", content: "Δημιουργήστε την πρόσκλησή σας", invitation_draft: "[Όνομα Α] και [Όνομα Β]" }) } }] }));
    vi.stubGlobal("fetch", fetcher);
    expect((await generateOutreachDraft(contact)).subject).toBe("Καλώς ήρθατε");
    const [url, options] = fetcher.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://apinex.example/v1/chat/completions");
    expect(JSON.parse(options.body).model).toBe("test-model");
  });
  it("retries one transient APInex failure but does not retry denied access", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(new Response("", { status: 500 })).mockResolvedValueOnce(new Response("", { status: 403 }));
    vi.stubGlobal("fetch", fetcher);
    await expect(generateOutreachDraft(contact)).rejects.toThrow("apinex_403");
    expect(fetcher).toHaveBeenCalledTimes(2);
    fetcher.mockClear().mockResolvedValue(new Response("", { status: 403 }));
    await expect(generateOutreachDraft(contact)).rejects.toThrow("apinex_403");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("stops on a model refusal in an otherwise successful response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { refusal: "refused" } }] })));
    await expect(generateOutreachDraft(contact)).rejects.toThrow("ai_content_refused");
  });
  it("uses the linked Resend gateway, stable idempotency and a clickable unsubscribe footer", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ id: "test-email" }));
    vi.stubGlobal("fetch", fetcher);
    await sendOutreachDraft(contact);
    const [url, options] = fetcher.mock.calls[0] ?? [];
    expect(url).toBe("https://connector-gateway.lovable.dev/resend/emails");
    expect(options.headers["Idempotency-Key"]).toBe(`outreach-${contact.id}`);
    const payload = JSON.parse(options.body);
    expect(payload.headers["List-Unsubscribe"]).toBe(`<https://kalesma.online/unsubscribe?t=${contact.unsubscribe_token}>`);
    expect(payload.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(payload.html).toContain(`<a href="https://kalesma.online/unsubscribe?t=${contact.unsubscribe_token}">`);
    expect(payload.text).toContain("Kalesma.online · Πάτρα");
    expect(payload.from).toBe("Kalesma.online <info@kalesma.online>");
  });
  it("blocks a send without recorded consent before calling the provider", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    await expect(sendOutreachDraft({ ...contact, consent: false })).rejects.toThrow("consent_required");
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("preserves the provider status without exposing its error body", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("do-not-expose-provider-body", { status: 403 })));
    await expect(sendOutreachDraft(contact)).rejects.toThrow("resend_403");
  });
});