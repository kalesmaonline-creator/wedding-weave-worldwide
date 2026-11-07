// Deno edge function — lead capture + Make.com relay
// Required secrets: MAKE_WEBHOOK_URL (optional but needed for email follow-ups)
// Auto-provided: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const p = await req.json();
    if (
      !p?.email ||
      !EMAIL.test(p.email) ||
      typeof p.source !== "string"
    ) {
      return new Response(
        JSON.stringify({ error: "invalid payload" }),
        { status: 400, headers: { ...cors, "Content-Type": "application/json" } },
      );
    }

    const lead = {
      source: p.source.slice(0, 40),
      email: p.email.toLowerCase().slice(0, 200),
      name: p.name?.slice(0, 120) ?? null,
      phone: p.phone?.slice(0, 40) ?? null,
      categories: Array.isArray(p.categories) ? p.categories.slice(0, 10) : [],
      region: p.region?.slice(0, 80) ?? null,
      event_date: p.eventDate ?? null,
      meta: p.meta ?? {},
    };

    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { error } = await db.from("leads").insert(lead);
    if (error) console.error("insert lead", error.message);

    const hook = Deno.env.get("MAKE_WEBHOOK_URL");
    if (hook) {
      // Make.com: welcome email + 48h follow-up (Router scenario per source)
      fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lead,
          received_at: new Date().toISOString(),
          brand: "kalesma.online",
          offer:
            lead.source === "vendor_apply"
              ? "Founding partner: 0% 3 μήνες, μετά 5% σε επιβεβαιωμένες κρατήσεις"
              : lead.source === "checklist_lead"
                ? "KALESMA15 + 12-month Wedding Checklist"
                : "KALESMA20",
        }),
      }).catch((e) => console.error("make webhook", e));
    }

    return new Response(
      JSON.stringify({ ok: true }),
      { headers: { ...cors, "Content-Type": "application/json" } },
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ error: String(e) }),
      { status: 500, headers: { ...cors, "Content-Type": "application/json" } },
    );
  }
});
