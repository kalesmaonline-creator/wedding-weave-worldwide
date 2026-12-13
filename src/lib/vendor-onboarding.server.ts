// Server-only helpers for vendor onboarding: linking an approved public application to the
// account that signs in with the same verified email, and the approval welcome email.

/** Extra categories agreed with specific approved applicants (keyed by application id). */
import { exactEmailPattern } from "@/lib/security-input";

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
<p>Η εγγραφή και η προβολή είναι δωρεάν· προμήθεια 5% μόνο στις επιβεβαιωμένες κρατήσεις.</p>
<p>Η ομάδα Kalesma</p>`;
  const text = `Γεια σας,\n\nΗ αίτηση της επιχείρησης ${businessName} στο Kalesma εγκρίθηκε.\nΣυνδεθείτε με αυτό το email (Google ή κωδικός): ${link}\n\nΗ εγγραφή και η προβολή είναι δωρεάν· προμήθεια 5% μόνο στις επιβεβαιωμένες κρατήσεις.\n\nΗ ομάδα Kalesma`;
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
    .ilike("email", exactEmailPattern(email))
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!app) return false;
  const { data: linked, error: linkErr } = await db.from("vendor_applications").update({ user_id: userId }).eq("id", app.id).is("user_id", null).select("id").maybeSingle();
  if (linkErr) { console.error("link application", linkErr.message); return false; }
  if (!linked) return false;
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

/** Test submissions that must never appear in the public directory. */
export function isTestApplicationEmail(email: string | null | undefined): boolean {
  const e = (email ?? "").trim().toLowerCase();
  return !e.includes("@") || /@(example\.(com|org|net)|test\.com)$/.test(e) || e.startsWith("kalesma-test");
}

/** Find the account for an email, or create an (unconfirmed) one so the profile can exist. */
async function accountIdForEmail(db: any, email: string): Promise<string | null> {
  const clean = email.trim().toLowerCase();
  const { data: prof } = await db.from("profiles").select("id").ilike("email", exactEmailPattern(clean)).limit(1).maybeSingle();
  if (prof?.id) return prof.id as string;
  const { data, error } = await db.auth.admin.createUser({ email: clean, email_confirm: false });
  if (data?.user?.id) return data.user.id as string;
  console.error("vendor account create", error?.message);
  return null;
}

/**
 * Owner's rule: every new vendor application is published immediately (admins can remove later).
 * Approves the application, attaches it to the account for that email (created if missing),
 * grants the vendor role and creates the approved public profile. Returns true when published.
 */
export async function publishApplicationNow(appId: string): Promise<boolean> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const { data: app } = await db.from("vendor_applications").select("id, email, status, user_id").eq("id", appId).maybeSingle();
  if (!app || app.status === "rejected" || isTestApplicationEmail(app.email)) return false;
  const userId = app.user_id ?? (await accountIdForEmail(db, app.email));
  if (!userId) return false;
  const { data: existing } = await db.from("vendor_profiles").select("id").eq("user_id", userId).maybeSingle();
  await db.from("vendor_applications").update({ status: "approved", reviewed_at: new Date().toISOString() }).eq("id", app.id);
  if (existing) {
    // Duplicate submission for an already-listed business: just attach it.
    await db.from("vendor_applications").update({ user_id: userId }).eq("id", app.id).is("user_id", null);
    return false;
  }
  if (app.user_id) {
    await db.from("user_roles").upsert({ user_id: userId, role: "vendor" }, { onConflict: "user_id,role", ignoreDuplicates: true });
    const { data: full } = await db.from("vendor_applications").select("id, business_name, category, city, description, phone, email, website, price_from").eq("id", app.id).maybeSingle();
    if (!full) return false;
    const { error } = await db.from("vendor_profiles").upsert({
      user_id: userId, business_name: full.business_name, category: full.category,
      categories: categoriesFor(full.id, full.category), city: full.city, description: full.description,
      phone: full.phone, email: full.email, website: full.website, price_from: full.price_from,
      approved: true, updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });
    return !error;
  }
  return linkApprovedApplication(userId, app.email);
}

/** Publish every approved-or-pending application that still has no public profile. */
export async function publishWaitingApplications(): Promise<number> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await (supabaseAdmin as any).from("vendor_applications").select("id").is("user_id", null).neq("status", "rejected").order("created_at", { ascending: false }).limit(50);
  let n = 0;
  for (const a of (data ?? []) as { id: string }[]) if (await publishApplicationNow(a.id)) n++;
  return n;
}
