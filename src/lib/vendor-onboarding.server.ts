// Server-only helpers for vendor onboarding: linking an approved public application to the
// account that signs in with the same verified email, and the approval welcome email.

/** Extra categories agreed with specific approved applicants (keyed by application id). */
export const APPLICATION_EXTRA_CATEGORIES: Record<string, string[]> = {
  // ΘΕΑΣΙΣ ΚΤΗΜΑ ΑΞΙΟΥ — Κτήματα / Venue + Catering
  "c45879e1-2322-45a3-a633-f957cb679b27": ["Catering"],
};

export function categoriesFor(appId: string, main: string): string[] {
  return Array.from(new Set([main, ...(APPLICATION_EXTRA_CATEGORIES[appId] ?? [])]));
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Welcome email sent once when an application is approved. Never throws. */
export async function sendVendorWelcome(to: string | null | undefined, businessName: string) {
  if (!to) return;
  const { sendTemplate } = await import("@/lib/email/send.server");
  const link = "https://kalesma.online/auth?next=/vendor";
  const html = `<p>Γεια σας,</p>
<p>Η αίτηση της επιχείρησης <strong>${esc(businessName)}</strong> στο Kalesma εγκρίθηκε. Καλώς ήρθατε!</p>
<p>Συνδεθείτε με <strong>αυτό το email</strong> (με Google ή με κωδικό) για να ολοκληρώσετε το προφίλ σας, να ανεβάσετε λογότυπο και φωτογραφίες:</p>
<p><a href="${link}" style="display:inline-block;background:#c9a45c;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Είσοδος στο προφίλ μου</a></p>
<p>Για τους πρώτους 30 ιδρυτικούς συνεργάτες ισχύει 0% προμήθεια για 3 μήνες· έπειτα 5% μόνο στις επιβεβαιωμένες κρατήσεις.</p>
<p>Η ομάδα Kalesma</p>`;
  const text = `Γεια σας,\n\nΗ αίτηση της επιχείρησης ${businessName} στο Kalesma εγκρίθηκε.\nΣυνδεθείτε με αυτό το email (Google ή κωδικός): ${link}\n\nΓια τους πρώτους 30 ιδρυτικούς συνεργάτες ισχύει 0% προμήθεια για 3 μήνες, έπειτα 5% στις επιβεβαιωμένες κρατήσεις.\n\nΗ ομάδα Kalesma`;
  try {
    await sendTemplate(to, `Η αίτησή σας στο Kalesma εγκρίθηκε — ${businessName}`, { html, text });
  } catch (e) {
    console.error("vendor welcome", e);
  }
}

/**
 * If the signed-in user has no vendor profile, find an approved application that was submitted
 * without an account using the same (verified) email, link it, grant the vendor role and create
 * the profile. Returns true when a profile was created.
 */
export async function linkApprovedApplication(userId: string, email: string | undefined | null): Promise<boolean> {
  if (!email) return false;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const { data: app } = await db
    .from("vendor_applications")
    .select("id, business_name, category, city, description, phone, email, website, price_from")
    .is("user_id", null)
    .eq("status", "approved")
    .ilike("email", email.trim())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!app) return false;
  const { error: linkErr } = await db.from("vendor_applications").update({ user_id: userId }).eq("id", app.id).is("user_id", null);
  if (linkErr) { console.error("link application", linkErr.message); return false; }
  await db.from("user_roles").upsert({ user_id: userId, role: "vendor" }, { onConflict: "user_id,role", ignoreDuplicates: true });
  const { error } = await db.from("vendor_profiles").upsert(
    {
      user_id: userId,
      business_name: app.business_name,
      category: app.category,
      categories: categoriesFor(app.id, app.category),
      city: app.city,
      description: app.description,
      phone: app.phone,
      email: app.email,
      website: app.website,
      price_from: app.price_from,
      approved: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) { console.error("create vendor profile", error.message); return false; }
  return true;
}
