import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { escapeHtml } from "@/lib/security-input";
import { assertAdmin } from "@/lib/admin.functions";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Returns how many approved vendors are missing both logo and photos (preview for the admin). */
export const previewVendorReminder = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context.supabase, context.userId);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await (supabaseAdmin as any)
    .from("vendor_profiles")
    .select("id")
    .or("approved.eq.true,published_at.not.is.null")
    .or("logo_path.is.null,logo_path.eq.")
    .or("photo_paths.is.null,photo_paths.eq.{}");
  if (error) throw new Error(error.message);
  return { count: (data ?? []).length };
});

const reminderSchema = z.object({ dryRun: z.boolean().default(false) });

/** Sends a gentle 48-hour reminder email to every approved vendor whose profile has no logo or photos.
 *  Never modifies the vendor profile. Admin-triggered only — NOT automatic. */
export const sendVendorPhotoReminders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(reminderSchema)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendTemplate } = await import("@/lib/email/send.server");

    // Fetch approved vendors with no logo AND no photos, where we know their email
    const { data: vendors, error } = await (supabaseAdmin as any)
      .from("vendor_profiles")
      .select("id, business_name, email")
      .or("approved.eq.true,published_at.not.is.null")
      .or("logo_path.is.null,logo_path.eq.")
      .or("photo_paths.is.null,photo_paths.eq.{}")
      .not("email", "is", null);

    if (error) throw new Error(error.message);
    if (!vendors?.length) return { sent: 0, dryRun: data.dryRun };

    let sent = 0;
    for (const v of vendors as { id: string; business_name: string; email: string }[]) {
      if (data.dryRun) { sent++; continue; }
      const html = `
<p>Γεια σας,</p>
<p>Το προφίλ σας <strong>${escapeHtml(v.business_name)}</strong> στο Kalesma.online είναι ενεργό, αλλά δεν έχει ακόμα λογότυπο ή φωτογραφίες.</p>
<p>Τα προφίλ με φωτογραφίες εμφανίζονται πολύ πιο συχνά στις αναζητήσεις ζευγαριών. Αφιερώστε 2 λεπτά για να προσθέσετε τουλάχιστον μία φωτογραφία:</p>
<p><a href="https://kalesma.online/vendor" style="display:inline-block;background:#c9a45c;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Ανεβάστε φωτογραφία τώρα</a></p>
<p style="color:#888;font-size:12px;">Αν δεν θέλετε να λαμβάνετε αυτόν τον τύπο ειδοποίησης, μπορείτε να μας το πείτε απαντώντας σε αυτό το email.</p>`;
      const text = `Γεια σας,\n\nΤο προφίλ σας ${v.business_name} στο Kalesma.online δεν έχει λογότυπο ή φωτογραφίες ακόμα.\n\nΑνεβάστε μία τώρα: https://kalesma.online/vendor\n\nΗ ομάδα Kalesma`;
      const result = await sendTemplate(
        v.email,
        `Ανεβάστε φωτογραφία στο προφίλ σας στο Kalesma — ${v.business_name}`,
        { html, text },
      );
      if (result.sent) sent++;
    }

    return { sent, total: vendors.length, dryRun: data.dryRun };
  });
