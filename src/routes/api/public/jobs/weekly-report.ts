import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/** Weekly job: summary of the last 7 days sent to the admins. */
export const Route = createFileRoute("/api/public/jobs/weekly-report")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { notifyAdmins } = await import("@/lib/email/send.server");
        const db = supabaseAdmin as any;
        const since = new Date(Date.now() - 7 * 24 * 3600_000).toISOString();
        const count = async (table: string, f?: (q: any) => any) => {
          let q = db.from(table).select("*", { count: "exact", head: true }).gte("created_at", since);
          if (f) q = f(q);
          const { count: c } = await q;
          return c ?? 0;
        };
        const [signups, apps, pendingApps, paid, pendingPay, partners, commissions, leads, quotes] = await Promise.all([
          count("profiles"),
          count("vendor_applications"),
          db.from("vendor_applications").select("*", { count: "exact", head: true }).eq("status", "pending").then((r: any) => r.count ?? 0),
          count("event_purchases", (q) => q.eq("status", "paid")),
          db.from("event_purchases").select("*", { count: "exact", head: true }).eq("status", "pending").then((r: any) => r.count ?? 0),
          count("partners"),
          count("partner_commissions"),
          count("ai_leads"),
          count("quote_requests"),
        ]);
        const rows: [string, number][] = [
          ["Νέες εγγραφές", signups],
          ["Νέες αιτήσεις επαγγελματιών", apps],
          ["Αιτήσεις σε αναμονή έγκρισης (σύνολο)", pendingApps],
          ["Πληρωμένα πακέτα", paid],
          ["Πληρωμές σε εκκρεμότητα (σύνολο)", pendingPay],
          ["Νέοι συνεργάτες 20%", partners],
          ["Νέες προμήθειες συνεργατών", commissions],
          ["Νέα leads από τον AI σύμβουλο", leads],
          ["Νέα αιτήματα προσφοράς", quotes],
        ];
        const text = `Εβδομαδιαία αναφορά Kalesma (τελευταίες 7 ημέρες)\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nΔιαχείριση: https://kalesma.online/admin`;
        const html = `<h2>Εβδομαδιαία αναφορά Kalesma</h2><p>Τελευταίες 7 ημέρες</p><table cellpadding="6">${rows.map(([k, v]) => `<tr><td>${k}</td><td><strong>${v}</strong></td></tr>`).join("")}</table><p><a href="https://kalesma.online/admin">Άνοιγμα διαχείρισης</a></p>`;
        await notifyAdmins("Εβδομαδιαία αναφορά Kalesma", text, { html, text });
        return Response.json({ ok: true });
      },
    },
  },
});
