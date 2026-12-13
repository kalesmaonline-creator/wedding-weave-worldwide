import { createServerFn } from "@tanstack/react-start";
import { vendorCategorySlugs, vendorCitySlug } from "@/lib/local-vendor-match";

export type LocalVendor = { name: string; description: string; priceFrom: number | null };

/**
 * Real, approved professionals for one local page. Public on purpose, and only public-safe fields:
 * name, a short description and a starting price. Contact details are never returned; couples reach
 * professionals through the Kalesma team (see AGENTS.md).
 */
export const getLocalVendors = createServerFn({ method: "POST" })
  .inputValidator((v: { category: string; city: string }) => ({
    category: typeof v.category === "string" ? v.category.slice(0, 80) : "",
    city: typeof v.city === "string" ? v.city.slice(0, 80) : "",
  }))
  .handler(async ({ data }): Promise<{ vendors: LocalVendor[] }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("vendor_profiles")
      .select("business_name, description, price_from, category, categories, city")
      .or("approved.eq.true,published_at.not.is.null");
    if (error) return { vendors: [] };
    const vendors = (rows ?? [])
      .filter((r) => vendorCitySlug(r.city) === data.city && vendorCategorySlugs(r).includes(data.category))
      .slice(0, 12)
      .map((r) => ({
        name: String(r.business_name).slice(0, 120),
        description: String(r.description ?? "").slice(0, 240),
        priceFrom: typeof r.price_from === "number" ? r.price_from : null,
      }));
    return { vendors };
  });
