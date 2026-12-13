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
<p>Η καταχώριση της επιχείρησης <strong>${esc(businessName)}</strong> εμφανίζεται στο Kalesma. Καλώς ήρθατε!</p>
<p>Συνδεθείτε με <strong>αυτό το email</strong> (με Google ή με κωδικό) για να ολοκληρώσετε το προφίλ σας, να ανεβάσετε λογότυπο και φωτογραφίες:</p>
<p><a href="${link}" style="display:inline-block;background:#c9a45c;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Είσοδος στο προφίλ μου</a></p>
<p>Η εγγραφή και η προβολή είναι δωρεάν· προμήθεια 5% μόνο στις επιβεβαιωμένες κρατήσεις.</p>
<p>Η ομάδα Kalesma</p>`;
  const text = `Γεια σας,\n\nΗ καταχώριση της επιχείρησης ${businessName} εμφανίζεται στο Kalesma.\nΣυνδεθείτε με αυτό το email (Google ή κωδικός): ${link}\n\nΗ εγγραφή και η προβολή είναι δωρεάν· προμήθεια 5% μόνο στις επιβεβαιωμένες κρατήσεις.\n\nΗ ομάδα Kalesma`;
  try {
    await sendTemplate(to, `Η καταχώρισή σας στο Kalesma είναι διαθέσιμη — ${businessName}`, { html, text });
  } catch (e) {
    console.error("vendor welcome", e);
  }
}

/** Claim only after the hosted account confirms the exact mailbox; the transaction rechecks it. */
export async function linkApprovedApplication(userId: string, email: string | undefined | null): Promise<boolean> {
  if (!email) return false;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const { data: account, error: accountError } = await db.auth.admin.getUserById(userId);
  const user = account?.user;
  if (accountError || !user?.email_confirmed_at || user.email?.trim().toLowerCase() !== email.trim().toLowerCase()) return false;
  const { data: app } = await db.from("vendor_applications").select("id")
    .is("user_id", null).neq("status", "rejected").ilike("email", exactEmailPattern(user.email))
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!app) return false;
  await publishApplicationNow(app.id);
  const { data: claimed, error } = await db.rpc("claim_published_vendor", { _user_id: userId });
  if (error) { console.error("claim vendor application failed"); return false; }
  return claimed === true;
}

/** Test submissions that must never appear in the public directory. */
export function isTestApplicationEmail(email: string | null | undefined): boolean {
  const e = (email ?? "").trim().toLowerCase();
  return !e.includes("@") || /@(example\.(com|org|net)|test\.com)$/.test(e) || e.startsWith("kalesma-test");
}

/** Publish a listing without creating accounts, matching mailboxes or granting privileges. */
export async function publishApplicationNow(appId: string): Promise<boolean> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const { data: app, error: appError } = await db.from("vendor_applications")
    .select("id, email, status, user_id, business_name, category, city, description, phone, website, price_from")
    .eq("id", appId).maybeSingle();
  if (appError || !app || app.status === "rejected" || isTestApplicationEmail(app.email)) return false;
  const { data: existing, error: existingError } = await db.from("vendor_profiles").select("id")
    .eq("application_id", app.id).maybeSingle();
  if (existingError || existing) return false; // Includes suspended listings: never restore them automatically.
  // Legacy account applications are handled by the administrator, not public intake.
  if (app.user_id) return false;
  const { error } = await db.from("vendor_profiles").insert({
    application_id: app.id, user_id: null, business_name: app.business_name,
    category: app.category, categories: categoriesFor(app.id, app.category), city: app.city,
    description: app.description, phone: app.phone, email: app.email, website: app.website,
    price_from: app.price_from, approved: false, published_at: new Date().toISOString(),
  });
  if (error) { console.error("publish vendor listing failed"); return false; }
  return true;
}

/** Publish every approved-or-pending application that still has no public profile. */
export async function publishWaitingApplications(): Promise<number> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await (supabaseAdmin as any).from("vendor_applications").select("id").is("user_id", null).neq("status", "rejected").order("created_at", { ascending: false }).limit(50);
  let n = 0;
  for (const a of (data ?? []) as { id: string }[]) if (await publishApplicationNow(a.id)) n++;
  return n;
}
