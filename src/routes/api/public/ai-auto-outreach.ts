import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { constantTimeOutreachSecret, outreachInputSchema } from "@/lib/outreach";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-webhook-secret", "Access-Control-Allow-Methods": "POST, OPTIONS", "Cache-Control": "no-store" };
export const Route = createFileRoute("/api/public/ai-auto-outreach")({
  server: { handlers: {
    OPTIONS: () => new Response(null, { status: 204, headers: cors }),
    POST: async ({ request }) => {
      const reply = (body: object, status = 200) => Response.json(body, { status, headers: cors });
      const shared = await constantTimeOutreachSecret(request.headers.get("x-webhook-secret") ?? "", process.env["OUTREACH_WEBHOOK_SECRET"] ?? "");
      if (!shared) {
        const authorization = request.headers.get("authorization") ?? "";
        const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
        if (!token || token.split(".").length !== 3) return reply({ error: "unauthorized" }, 401);
        const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!url || !key) return reply({ error: "unauthorized" }, 401);
        const caller = createClient<Database>(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
        const claims = await caller.auth.getClaims(token);
        if (claims.error || !claims.data?.claims.sub) return reply({ error: "unauthorized" }, 401);
        const admin = await caller.rpc("is_admin");
        if (admin.error || !admin.data) return reply({ error: "unauthorized" }, 401);
      }
      try {
        const text = await request.text();
        if (text.length > 16000) return reply({ error: "invalid_input" }, 400);
        const raw = JSON.parse(text) as Record<string, unknown>;
        // Database Webhooks send INSERT/table/record; reread the stored row, never trust event fields.
        let input: unknown = raw;
        if (raw["type"] === "INSERT") {
          const table = raw["table"];
          const record = raw["record"] as Record<string, unknown> | undefined;
          if ((table !== "ai_leads" && table !== "vendor_applications") || raw["schema"] !== "public") return reply({ error: "invalid_input" }, 400);
          input = { type: table === "ai_leads" ? "b2c" : "b2b", source_id: record?.["id"], action: "generate" };
        }
        const parsed = outreachInputSchema.safeParse(input);
        if (!parsed.success) return reply({ error: "invalid_input" }, 400);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { runOutreach } = await import("@/lib/outreach.server");
        const result = await runOutreach(supabaseAdmin, parsed.data);
        // Never return recipient addresses, generated content, tokens, or credentials to external callers.
        return reply({ status: result.status, ...(result.reason ? { reason: result.reason } : {}) }, result.status === "failed" ? 503 : 200);
      } catch {
        return reply({ error: "outreach_request_failed" }, 400);
      }
    },
  } },
});