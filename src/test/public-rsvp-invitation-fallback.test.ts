import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route as RsvpApiRoute } from "@/routes/api/public/rsvp";

const guest = { name: "Guest", party_size: 1, attending: null, meal: null, diet: null, companions: null, user_id: "owner-1" };
const lookup = vi.hoisted(() => ({ state: "found" as "found" | "missing" | "error", writes: [] as Record<string, unknown>[], notify: vi.fn() }));

function databaseWithInvitationError() {
  return {
    from(table: string) {
      if (table === "wedding_guests") {
        const result = { maybeSingle: async () => ({ data: lookup.state === "found" ? guest : null, error: lookup.state === "error" ? { message: "temporary failure" } : null }) };
        return { select: () => ({ eq: () => result }), update: (values: Record<string, unknown>) => { lookup.writes.push(values); return { eq: () => ({ select: () => result }) }; } };
      }
      if (table === "wedding_logistics") return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) };
      if (table === "wedding_invitations") return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: { message: "temporary read failure" } }) }) }) };
      throw new Error(`Unexpected table ${table}`);
    },
  };
}

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: databaseWithInvitationError() }));
vi.mock("@/lib/email/send.server", () => ({ notifyUser: lookup.notify }));

describe("public RSVP invitation fallback", () => {

  it("keeps guest details in the guest list and sends only a fixed notification", async () => {
    const post = (RsvpApiRoute as unknown as { options: { server: { handlers: { POST: (context: { request: Request }) => Promise<Response> } } } }).options.server.handlers.POST;
    const name = "Injected guest name";
    const meal = "Injected meal message";
    const diet = "Injected medical details";
    const companions = "Injected companion details";
    const response = await post({ request: new Request("https://kalesma.online/api/public/rsvp", { method: "POST", body: JSON.stringify({ token: "a".repeat(32), name, meal, diet, companions, attending: false, partySize: 2 }) }) });
    expect(response.status).toBe(200);
    expect(lookup.writes[0]).toMatchObject({ name, meal, diet, companions, attending: false, party_size: 2 });
    expect(lookup.notify).toHaveBeenCalledTimes(1);
    expect(lookup.notify.mock.calls[0]?.[0]).toBe("owner-1");
    const notification = JSON.stringify(lookup.notify.mock.calls[0]?.slice(1));
    for (const privateText of [name, meal, diet, companions, "a".repeat(32)]) expect(notification).not.toContain(privateText);
    expect(notification).toContain("Καταγράφηκε νέα απάντηση");
    expect(notification).toContain("A new invitation response was recorded");
    expect(notification).toContain("È stata registrata una nuova risposta");
    expect(notification).toContain("https://kalesma.online/guests");
  });
  it("still saves the reply when the fixed notification fails", async () => {
    lookup.notify.mockRejectedValue(new Error("email unavailable"));
    const post = (RsvpApiRoute as unknown as { options: { server: { handlers: { POST: (context: { request: Request }) => Promise<Response> } } } }).options.server.handlers.POST;
    const response = await post({ request: new Request("https://kalesma.online/api/public/rsvp", { method: "POST", body: JSON.stringify({ token: "a".repeat(32), name: "Guest", attending: false }) }) });
    expect(response.status).toBe(200);
    expect(lookup.writes).toHaveLength(1);
  });

  beforeEach(() => { lookup.state = "found"; lookup.writes = []; lookup.notify.mockReset().mockResolvedValue(undefined); });
  it("returns the guest when the optional invitation read fails", async () => {
    const get = (RsvpApiRoute as unknown as { options: { server: { handlers: { GET: (context: { request: Request }) => Promise<Response> } } } }).options.server.handlers.GET;
    const response = await get({ request: new Request(`https://kalesma.online/api/public/rsvp?token=${"a".repeat(32)}`) });
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload).toMatchObject({ guest: { name: "Guest" }, invitation: null });
    expect(payload).not.toHaveProperty("guest.user_id");
  });

  it.each(["GET", "POST"] as const)("%s distinguishes a missing guest from a temporary failure", async (method) => {
    const handlers = (RsvpApiRoute as unknown as { options: { server: { handlers: Record<"GET" | "POST", (context: { request: Request }) => Promise<Response>> } } }).options.server.handlers;
    const request = () => new Request(`https://kalesma.online/api/public/rsvp?token=${"a".repeat(32)}`, method === "GET" ? {} : {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: "a".repeat(32), name: "Guest", attending: true }),
    });
    lookup.state = "missing";
    expect((await handlers[method]({ request: request() })).status).toBe(404);
    lookup.state = "error";
    expect((await handlers[method]({ request: request() })).status).toBe(503);
  });
});
