import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route as RsvpApiRoute } from "@/routes/api/public/rsvp";

const guest = { name: "Guest", party_size: 1, attending: null, meal: null, diet: null, companions: null, user_id: "owner-1" };
const lookup = vi.hoisted(() => ({ state: "found" as "found" | "missing" | "error" }));

function databaseWithInvitationError() {
  return {
    from(table: string) {
      if (table === "wedding_guests") {
        const result = { maybeSingle: async () => ({ data: lookup.state === "found" ? guest : null, error: lookup.state === "error" ? { message: "temporary failure" } : null }) };
        return { select: () => ({ eq: () => result }), update: () => ({ eq: () => ({ select: () => result }) }) };
      }
      if (table === "wedding_logistics") return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) };
      if (table === "wedding_invitations") return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: { message: "temporary read failure" } }) }) }) };
      throw new Error(`Unexpected table ${table}`);
    },
  };
}

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: databaseWithInvitationError() }));

describe("public RSVP invitation fallback", () => {
  beforeEach(() => { lookup.state = "found"; });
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
