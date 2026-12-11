import { describe, expect, it, vi } from "vitest";
import { Route as RsvpApiRoute } from "@/routes/api/public/rsvp";

const guest = { name: "Guest", party_size: 1, attending: null, meal: null, diet: null, companions: null, user_id: "owner-1" };

function databaseWithInvitationError() {
  return {
    from(table: string) {
      if (table === "wedding_guests") return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: guest, error: null }) }) }) };
      if (table === "wedding_logistics") return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) };
      if (table === "wedding_invitations") return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: { message: "temporary read failure" } }) }) }) };
      throw new Error(`Unexpected table ${table}`);
    },
  };
}

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: databaseWithInvitationError() }));

describe("public RSVP invitation fallback", () => {
  it("returns the guest when the optional invitation read fails", async () => {
    const get = (RsvpApiRoute as unknown as { options: { server: { handlers: { GET: (context: { request: Request }) => Promise<Response> } } } }).options.server.handlers.GET;
    const response = await get({ request: new Request(`https://kalesma.online/api/public/rsvp?token=${"a".repeat(32)}`) });
    const payload = await response.json();
    expect(response.status).toBe(200);
    expect(payload).toMatchObject({ guest: { name: "Guest" }, invitation: null });
    expect(payload).not.toHaveProperty("guest.user_id");
  });
});
