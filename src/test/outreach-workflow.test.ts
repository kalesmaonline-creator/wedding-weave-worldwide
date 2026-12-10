import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { webcrypto } from "node:crypto";
import type { Database } from "@/integrations/supabase/types";
import { runOutreach } from "@/lib/outreach.server";
import { outreachInputSchema } from "@/lib/outreach";

type Contact = Database["public"]["Tables"]["outreach_contacts"]["Row"];
const fixture: Contact = { id: "00000000-0000-4000-8000-000000000001", type: "b2c", email: "test@example.com", consent: true, name: "Δείγμα", business_name: null, category: null, city: null, event_type: "Γάμος", website: null, phone: null, source: null, status: "drafted", ai_email_subject: "Καλώς ήρθατε", ai_email_content: "Το προσκλητήριό σας", ai_invitation_draft: "[Όνομα Α] και [Όνομα Β]", email_sent_at: null, error: null, unsubscribe_token: "00000000-0000-4000-8000-000000000002", created_at: null };
let rows: Contact[], acquired: boolean, pause: string | null, sentToday: number, denial: number, unknownSend: boolean;
let apinexCalls: number, sendCalls: number;
const db = () => createClient<Database>("https://database.example", "test-key", { auth: { persistSession: false, autoRefreshToken: false } });
beforeEach(() => {
  rows = []; acquired = true; pause = null; sentToday = 0; denial = 0; unknownSend = false; apinexCalls = 0; sendCalls = 0;
  vi.stubGlobal("crypto", webcrypto);
  for (const [key, value] of Object.entries({ APINEX_API_KEY: "test-key", APINEX_BASE_URL: "https://apinex.example/v1", APINEX_MODEL: "test-model", RESEND_API_KEY: "test-resend", LOVABLE_API_KEY: "test-gateway", AUTO_SEND_B2B: "false", OUTREACH_B2B_DAILY_CAP: "15" })) vi.stubEnv(key, value);
  vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    if (url.hostname === "apinex.example") {
      apinexCalls++;
      if (denial) return new Response("", { status: denial });
      return Response.json({ choices: [{ message: { content: JSON.stringify({ subject: "Καλώς ήρθατε", content: "Δωρεάν καταχώριση στο https://kalesma.online/vendor-apply", invitation_draft: "[Όνομα Α] και [Όνομα Β]" }) } }] });
    }
    if (url.hostname === "connector-gateway.lovable.dev") {
      sendCalls++;
      if (unknownSend) throw new Error("connection_lost");
      return Response.json({ id: "test-send" });
    }
    const endpoint = url.pathname.split("/").pop();
    if (endpoint === "claim_outreach_execution") return Response.json(acquired && !pause);
    if (endpoint === "release_outreach_execution") {
      const body = JSON.parse(String(init?.body)); pause = body._pause ?? pause;
      return new Response(null, { status: 204 });
    }
    if (endpoint === "outreach_runtime_state") return Response.json({ lease_id: "test" });
    if (endpoint !== "outreach_contacts") return Response.json([]);
    if (init?.method === "HEAD") return new Response(null, { headers: { "Content-Range": `0-0/${sentToday}` } });
    const matching = rows.filter((r) => {
      for (const [key, value] of url.searchParams) {
        const row = r[key as keyof Contact];
        if (value.startsWith("eq.") && String(row) !== value.slice(3)) return false;
        if (value.startsWith("neq.") && String(row) === value.slice(4)) return false;
        if (value === "is.null" && row !== null) return false;
        if (value.startsWith("ilike.") && String(row).toLowerCase() !== value.slice(6).replace(/\\/g, "").toLowerCase()) return false;
      }
      return true;
    });
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    let data: Contact[] = matching;
    if (init?.method === "POST") { const row = { ...fixture, status: "new", ai_email_subject: null, ai_email_content: null, ai_invitation_draft: null, ...body }; rows.push(row); data = [row]; }
    if (init?.method === "PATCH") { for (const row of matching) Object.assign(row, body); }
    const headers = new Headers(init?.headers);
    return Response.json(headers.get("Accept")?.includes("vnd.pgrst.object") ? data[0] ?? null : data);
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("durable outreach workflow", () => {
  it("skips duplicates without invoking either provider", async () => {
    rows = [{ ...fixture }];
    expect(await runOutreach(db(), outreachInputSchema.parse({ type: "b2c", email: fixture.email }))).toMatchObject({ status: "skipped", reason: "duplicate" });
    expect(apinexCalls).toBe(0); expect(sendCalls).toBe(0);
  });
  it("generates and sends a consented B2C contact once, recording its sent date", async () => {
    const result = await runOutreach(db(), outreachInputSchema.parse({ type: "b2c", email: fixture.email, consent: true }));
    expect(result.status).toBe("email_sent");
    expect(result.contact?.email_sent_at).toBeTruthy();
    expect(apinexCalls).toBe(1); expect(sendCalls).toBe(1);
    const repeated = await runOutreach(db(), outreachInputSchema.parse({ type: "b2c", id: fixture.id, action: "send" }));
    expect(repeated.reason).toBe("already_sent"); expect(sendCalls).toBe(1);
  });
  it("admin generation remains preview-only even with B2C consent", async () => {
    expect((await runOutreach(db(), outreachInputSchema.parse({ type: "b2c", email: fixture.email, consent: true }), false)).status).toBe("drafted");
    expect(apinexCalls).toBe(1); expect(sendCalls).toBe(0);
  });
  it("enforces the B2B cap before a manually confirmed send", async () => {
    rows = [{ ...fixture, type: "b2b", ai_invitation_draft: null }]; sentToday = 15;
    const result = await runOutreach(db(), outreachInputSchema.parse({ type: "b2b", id: fixture.id, action: "send" }));
    expect(result).toMatchObject({ status: "drafted", reason: "daily_cap" }); expect(sendCalls).toBe(0);
  });
  it("does no work when another execution holds the lease", async () => {
    acquired = false;
    expect(await runOutreach(db(), outreachInputSchema.parse({ type: "b2c", email: fixture.email }))).toMatchObject({ reason: "busy_or_paused" });
    expect(rows).toHaveLength(0); expect(apinexCalls).toBe(0);
  });
  it("persists failed state and pauses all entry points after provider denial", async () => {
    denial = 403;
    const result = await runOutreach(db(), outreachInputSchema.parse({ type: "b2c", email: fixture.email, consent: true }));
    expect(result).toMatchObject({ status: "failed", reason: "apinex_403" });
    expect(rows[0]?.status).toBe("failed"); expect(pause).toBe("apinex_403");
    expect((await runOutreach(db(), outreachInputSchema.parse({ type: "b2c", id: fixture.id }))).reason).toBe("busy_or_paused");
    expect(apinexCalls).toBe(1); expect(sendCalls).toBe(0);
  });
  it("does not replay an email whose delivery outcome is unknown", async () => {
    unknownSend = true;
    rows = [{ ...fixture }];
    const result = await runOutreach(db(), outreachInputSchema.parse({ type: "b2c", id: fixture.id, action: "send" }));
    expect(result.reason).toBe("send_outcome_unknown"); expect(rows[0]?.error).toBe("send_outcome_unknown");
    pause = null; // Owner checks the provider and resumes; the individual uncertain email remains blocked.
    expect((await runOutreach(db(), outreachInputSchema.parse({ type: "b2c", id: fixture.id, action: "send" }))).reason).toBe("send_outcome_unknown");
    expect(sendCalls).toBe(1);
  });
});