import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { asAdminDb } from "@/lib/admin-db";
import { EARLY_BIRD_LIMIT } from "@/lib/commission";

export type EarlyBirdStatus = {
  taken: number;
  remaining: number;
  limit: number;
  /** True while early-bird spots remain; false once regular prices apply. */
  active: boolean;
};

/** Public read: the pricing badge shows how many early-bird spots are left. */
export const getEarlyBirdStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<EarlyBirdStatus> => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const db = asAdminDb(supabaseAdmin);
      const [taken, remaining] = await Promise.all([
        db.rpc("early_bird_taken"),
        db.rpc("early_bird_remaining"),
      ]);
      if (taken.error || remaining.error) throw new Error(taken.error?.message ?? remaining.error?.message);
      const takenCount = Number(taken.data ?? 0);
      const remainingCount = Math.max(0, Number(remaining.data ?? EARLY_BIRD_LIMIT));
      return {
        taken: takenCount,
        remaining: remainingCount,
        limit: EARLY_BIRD_LIMIT,
        active: remainingCount > 0,
      };
    } catch {
      // The badge must never break the page: fall back to early-bird pricing.
      return { taken: 0, remaining: EARLY_BIRD_LIMIT, limit: EARLY_BIRD_LIMIT, active: true };
    }
  },
);

export const earlyBirdQueryOptions = queryOptions({
  queryKey: ["early-bird", "status"],
  queryFn: () => getEarlyBirdStatus(),
  staleTime: 60_000,
});
