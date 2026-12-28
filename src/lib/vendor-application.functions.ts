import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { vendorApplicationSchema } from "@/lib/vendor-application-schema";

export const submitPublicVendorApplication = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => vendorApplicationSchema.parse(input))
  .handler(async ({ data }) => {
    // Public intake is intentionally privileged, narrowly validated, and throttled.
    // Never accept ownership, approval, recipients, or role values from the caller.
    const request = getRequest();
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return { ok: false, error: "invalid" };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ip = request.headers.get("cf-connecting-ip")
      || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || request.headers.get("x-real-ip");
    // Never key the rate limit on the submitted email, or an attacker could lock out another professional's address.
    const identity = ip ? `ip:${ip}` : "ip:unknown";
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(identity));
    const key = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    const { data: allowed, error: limitError } = await supabaseAdmin.rpc("consume_vendor_application_limit", { _key: key });
    if (limitError || !allowed) return { ok: false, error: "limit" };
    const { data: inserted, error } = await supabaseAdmin.from("vendor_applications").insert({
      user_id: null, source: "public", status: "pending",
      business_name: data.businessName, category: data.categories[0] ?? "venue", city: data.city,
      description: data.description, email: data.email, phone: data.phone || null,
      website: data.website || null, instagram: data.instagram || null, price_from: data.priceFrom ?? null,
    }).select("id").single();
    if (error || !inserted) return { ok: false, error: "save" };
    // Owner's rule: new professionals appear in the directory immediately; admins can remove them later.
    try {
      const onboarding = await import("@/lib/vendor-onboarding.server");
      if (await onboarding.publishApplicationNow(inserted.id)) await onboarding.sendVendorWelcome(data.email, data.businessName);
    } catch (e) { console.error("[vendor] auto-publish failed", e); }
    // Optional partner-programme opt-in: one partner record per email, no second registration needed.
    if (data.joinPartner) {
      try {
        const ref = await import("@/lib/referral.server");
        if (!(await ref.partnerExistsByEmail(data.email))) {
          await ref.createPartner(null, {
            contactName: data.businessName, businessName: data.businessName, serviceType: data.categories[0] ?? "venue",
            website: data.website, instagram: data.instagram, email: data.email, phone: data.phone,
          }, "vendor_form");
        }
      } catch (e) { console.error("[referral] partner opt-in failed", e); }
    }
    const { notifyAdmins } = await import("@/lib/email/send.server");
    const { tplVendorApplication } = await import("@/lib/email/templates");
    const rendered = tplVendorApplication({ businessName: data.businessName, category: data.categories.join(", "), city: data.city, person: data.businessName, email: data.email, phone: data.phone || null, description: data.description });
    await notifyAdmins(`Νέα δημόσια αίτηση επαγγελματία — ${data.businessName}`, rendered.text, rendered);
    return { ok: true, error: null };
  });