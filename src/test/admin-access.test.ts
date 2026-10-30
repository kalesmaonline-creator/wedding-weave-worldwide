import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      inputValidator: () => builder,
      handler: () => vi.fn(),
    };
    return builder;
  },
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/lib/admin-db", () => ({ asAdminDb: (client: unknown) => client }));

import { assertAdmin } from "@/lib/admin.functions";

describe("server-verified admin access", () => {
  it("checks the admin role for the authenticated user", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    await expect(assertAdmin({ rpc } as unknown as SupabaseClient<Database>, "authenticated-user")).resolves.toBeUndefined();
    expect(rpc).toHaveBeenCalledWith("has_role", { _user_id: "authenticated-user", _role: "admin" });
  });

  it("rejects a signed-in user without the admin role", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    await expect(assertAdmin({ rpc } as unknown as SupabaseClient<Database>, "ordinary-user")).rejects.toThrow("Admin access is required");
  });

  it("rejects access when role verification fails", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: { message: "unavailable" } });
    await expect(assertAdmin({ rpc } as unknown as SupabaseClient<Database>, "authenticated-user")).rejects.toThrow("Could not verify access");
  });
});