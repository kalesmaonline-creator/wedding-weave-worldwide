import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type VendorProfileRow = {
  id: string; user_id: string; business_name: string; category: string; city: string;
  description: string; phone: string | null; email: string | null; website: string | null; social_url?: string | null;
  price_from: number | null; packages: string | null; portfolio_url: string | null;
  approved: boolean; created_at: string; updated_at: string;
  logo_path?: string | null; photo_paths?: string[] | null; media_approved?: boolean;
};
export type VendorApplicationLite = {
  id: string; business_name: string; status: "pending" | "approved" | "rejected";
  review_note: string | null; created_at: string;
};
export type VendorInquiryRow = {
  id: string; vendor_id: string; vendor_name: string; kind: "quote" | "booking";
  event_date: string | null; guests: number | null; message: string;
  status: "sent" | "answered" | "accepted" | "declined" | "closed";
  reply: string | null; offer_amount: number | null; created_at: string;
};

// vendor_profiles / vendor_applications are staged in the migration; typed locally.
const profiles = (s: SupabaseClient) => (s as unknown as { from: (t: "vendor_profiles") => any }).from("vendor_profiles");
const applications = (s: SupabaseClient) => (s as unknown as { from: (t: "vendor_applications") => any }).from("vendor_applications");

/**
 * Called right after sign-in: links an approved application submitted with the same verified
 * email (if any) and tells the sign-in page whether to open the Vendor Portal.
 */
export const claimVendorAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: profile } = await profiles(context.supabase).select("id").eq("user_id", context.userId).maybeSingle();
    if (profile) return { isVendor: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: u } = await (supabaseAdmin as any).auth.admin.getUserById(context.userId);
    if (!u?.user?.email_confirmed_at) return { isVendor: false };
    const { linkApprovedApplication } = await import("@/lib/vendor-onboarding.server");
    return { isVendor: await linkApprovedApplication(context.userId, u.user.email) };
  });

export const getVendorPortal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // phone/email are not readable with the browser role (migration 0031); the owner reads their own row server-side.
    const { supabaseAdmin: ownerDb } = await import("@/integrations/supabase/client.server");
    let { data: profile } = await profiles(ownerDb as unknown as SupabaseClient).select("*").eq("user_id", context.userId).maybeSingle();
    if (!profile) {
      // Approved applications submitted before creating an account are linked by verified email.
      const claims = context.claims as { email?: string; email_verified?: boolean; user_metadata?: { email_verified?: boolean } } | undefined;
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: u } = await (supabaseAdmin as any).auth.admin.getUserById(context.userId);
      const verified = !!u?.user?.email_confirmed_at;
      if (verified) {
        const { linkApprovedApplication } = await import("@/lib/vendor-onboarding.server");
        if (await linkApprovedApplication(context.userId, u.user.email ?? claims?.email)) {
          ({ data: profile } = await profiles(ownerDb as unknown as SupabaseClient).select("*").eq("user_id", context.userId).maybeSingle());
        }
      }
    }
    const { data: apps, error: appsErr } = await applications(context.supabase)
      .select("id, business_name, status, review_note, created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (appsErr) throw new Error(appsErr.message);

    let inquiries: VendorInquiryRow[] = [];
    if (profile?.approved) {
      // Contacts of couples stay hidden: only inquiry content is shown to the vendor.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const admin = supabaseAdmin as unknown as SupabaseClient;
      const select = "id, vendor_id, vendor_name, kind, event_date, guests, message, status, reply, offer_amount, created_at";
      const [byId, byName] = await Promise.all([
        (admin as any).from("quote_requests").select(select).eq("vendor_id", profile.id).order("created_at", { ascending: false }).limit(50),
        (admin as any).from("quote_requests").select(select).eq("vendor_name", profile.business_name).order("created_at", { ascending: false }).limit(50),
      ]);
      if (byId.error || byName.error) throw new Error(byId.error?.message ?? byName.error?.message ?? "Could not load requests.");
      const seen = new Set<string>();
      inquiries = [...(byId.data ?? []), ...(byName.data ?? [])].filter((r: VendorInquiryRow) => {
        if (seen.has(r.id)) return false;
        seen.add(r.id);
        return true;
      });
    }
    return {
      profile: (profile as VendorProfileRow | null) ?? null,
      applications: (apps as VendorApplicationLite[]) ?? [],
      inquiries,
    };
  });

export const saveVendorProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: {
    businessName: string; category: string; city: string; description: string;
    website?: string | undefined; socialUrl?: string | undefined; priceFrom?: number | null | undefined;
    packages?: string | undefined; portfolioUrl?: string | undefined;
    categories?: string[] | undefined;
  }) => {
    const businessName = v.businessName.trim();
    if (businessName.length < 2 || businessName.length > 120) throw new Error("Invalid business name");
    const city = v.city.trim().slice(0, 80);
    const description = v.description.trim().slice(0, 2000);
    const category = v.category.trim().slice(0, 80);
    const website = v.website?.trim().slice(0, 200) || null;
    const urlOk = (u: string | null) => { if (u && !/^https?:\/\/.+/i.test(u)) throw new Error("Links must start with https://"); return u; };
    urlOk(website);
    const socialUrl = urlOk(v.socialUrl?.trim().slice(0, 300) || null);
    const packages = v.packages?.trim().slice(0, 1000) || null;
    const portfolioUrl = v.portfolioUrl?.trim() || null;
    if (portfolioUrl && !/^https:\/\/.+/i.test(portfolioUrl.slice(0, 300))) throw new Error("Portfolio link must start with https://");
    const priceFrom = v.priceFrom === null || v.priceFrom === undefined || Number.isNaN(Number(v.priceFrom))
      ? null
      : Math.max(0, Number(v.priceFrom));
    const categories = Array.isArray(v.categories)
      ? Array.from(new Set(v.categories.filter((c) => typeof c === "string").map((c) => c.trim().slice(0, 80)).filter(Boolean))).slice(0, 5)
      : [];
    if (!categories.length && category) categories.push(category);
    return { businessName, category: categories[0] ?? category, categories, city, description, website, socialUrl, priceFrom, packages, portfolioUrl };
  })
  .handler(async ({ data, context }) => {
    // RLS limits the update to the owner's own row; approved stays untouched.
    const { error } = await profiles(context.supabase)
      .update({
        business_name: data.businessName,
        category: data.category,
        categories: data.categories,
        city: data.city,
        description: data.description,
        website: data.website,
        social_url: data.socialUrl,
        price_from: data.priceFrom,
        packages: data.packages,
        portfolio_url: data.portfolioUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", context.userId)
      .eq("approved", true);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
