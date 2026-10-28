import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { asAdminDb } from "@/lib/admin-db";
import { EARLY_BIRD_LIMIT, PRICES, type PlanPrices } from "@/lib/commission";

export type EarlyBirdStatus = {
  taken: number;
  remaining: number;
  limit: number;
  /** True while early-bird spots remain; false once regular prices apply. */
  active: boolean;
  /** Live prices from pricing_config — the single source of truth for every surface. */
  prices: { standard: PlanPrices; premium: PlanPrices };
};

const FALLBACK: EarlyBirdStatus = {
  taken: 0,
  remaining: EARLY_BIRD_LIMIT,
  limit: EARLY_BIRD_LIMIT,
  active: true,
  prices: {
    standard: { early: PRICES.earlyBird.standard, regular: PRICES.regular.standard },
    premium: { early: PRICES.earlyBird.premium, regular: PRICES.regular.premium },
  },
};

/** Public read: pricing and how many early-bird spots are left, straight from pricing_config. */
export const getEarlyBirdStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<EarlyBirdStatus> => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const db = asAdminDb(supabaseAdmin);
      const [taken, remaining, config] = await Promise.all([
        db.rpc("early_bird_taken"),
        db.rpc("early_bird_remaining"),
        db.from("pricing_config").select("*").eq("id", 1).maybeSingle(),
      ]);
      if (taken.error || remaining.error) throw new Error(taken.error?.message ?? remaining.error?.message);
      const cfg = config.data;
      const limit = cfg ? Number(cfg.early_bird_limit) : EARLY_BIRD_LIMIT;
      const takenCount = Number(taken.data ?? 0);
      const remainingCount = Math.max(0, Number(remaining.data ?? limit));
      return {
        taken: takenCount,
        remaining: remainingCount,
        limit,
        active: remainingCount > 0,
        prices: cfg
          ? {
              standard: { early: Number(cfg.standard_early), regular: Number(cfg.standard_regular) },
              premium: { early: Number(cfg.premium_early), regular: Number(cfg.premium_regular) },
            }
          : FALLBACK.prices,
      };
    } catch {
      // The badge must never break the page: fall back to early-bird pricing.
      return FALLBACK;
    }
  },
);

export const earlyBirdQueryOptions = queryOptions({
  queryKey: ["early-bird", "status"],
  queryFn: () => getEarlyBirdStatus(),
  staleTime: 60_000,
});
