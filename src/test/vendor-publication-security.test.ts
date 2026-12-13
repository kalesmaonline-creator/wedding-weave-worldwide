import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  email: "owner@vendor-check.invalid", confirmed: true, existing: false, rpcResult: true,
  application: { id: "application", user_id: null as string | null, email: "owner@vendor-check.invalid", status: "pending", business_name: "Business", category: "venue", city: "Athens", description: "Description", phone: null, website: null, price_from: null },
  writes: [] as Array<{ table: string; operation: string; value: any }>, rpc: vi.fn(),
}));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {
  auth: { admin: { getUserById: async () => ({ data: { user: { email: state.email, email_confirmed_at: state.confirmed ? "confirmed" : null } } }) } },
  rpc: async (name: string, args: any) => { state.rpc(name, args); return { data: state.rpcResult, error: null }; },
  from: (table: string) => {
    const chain: any = {
      select: () => chain, eq: () => chain, is: () => chain, neq: () => chain, ilike: () => chain, order: () => chain, limit: () => chain,
      maybeSingle: async () => ({ data: table === "vendor_applications" ? state.application : state.existing ? { id: "listing" } : null, error: null }),
      insert: (value: any) => { state.writes.push({ table, operation: "insert", value }); return Promise.resolve({ error: null }); },
    }; return chain;
  },
} }));
import { linkApprovedApplication, publishApplicationNow } from "@/lib/vendor-onboarding.server";
beforeEach(() => { state.email = "owner@vendor-check.invalid"; state.confirmed = true; state.existing = false; state.rpcResult = true; state.application.user_id = null; state.application.status = "pending"; state.application.email = "owner@vendor-check.invalid"; state.writes = []; state.rpc.mockReset(); });
describe("public listing and verified ownership", () => {
  it("publishes immediately without account ownership or review approval", async () => {
    expect(await publishApplicationNow("application")).toBe(true);
    expect(state.writes).toHaveLength(1);
    expect(state.writes[0]).toMatchObject({ table: "vendor_profiles", value: { user_id: null, application_id: "application", approved: false, published_at: expect.any(String) } });
    expect(state.rpc).not.toHaveBeenCalled();
  });
  it("cannot publish under an account named by an application", async () => {
    state.application.user_id = "victim";
    expect(await publishApplicationNow("application")).toBe(false);
    expect(state.writes).toEqual([]);
  });
  it("cannot claim using an unconfirmed mailbox", async () => {
    state.confirmed = false;
    expect(await linkApprovedApplication("user", state.email)).toBe(false);
    expect(state.writes).toEqual([]); expect(state.rpc).not.toHaveBeenCalled();
  });
  it("cannot claim another mailbox even when the account is confirmed", async () => {
    expect(await linkApprovedApplication("user", "victim@example.org")).toBe(false);
    expect(state.writes).toEqual([]); expect(state.rpc).not.toHaveBeenCalled();
  });
  it("claims through the transaction which verifies the account again", async () => {
    expect(await linkApprovedApplication("user", state.email)).toBe(true);
    expect(state.rpc).toHaveBeenCalledWith("claim_published_vendor", { _user_id: "user" });
  });
  it("never republishes a suspended existing listing", async () => {
    state.existing = true;
    expect(await publishApplicationNow("application")).toBe(false); expect(state.writes).toEqual([]);
  });
  it("never publishes rejected applications", async () => {
    state.application.status = "rejected";
    expect(await publishApplicationNow("application")).toBe(false); expect(state.writes).toEqual([]);
  });
  it("never treats a failed ownership transaction as success", async () => {
    state.rpcResult = false;
    expect(await linkApprovedApplication("user", state.email)).toBe(false);
  });
});
