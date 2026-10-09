import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { resolveAccess } from "@/lib/account.functions";
import { planAllows } from "@/lib/entitlements";

export type PlanInput = { date: string; region: string; guests: number; budget: number; lang: "el" | "en" | "it" };
export type PlanStep = { when: string; title: string; detail: string };

const LANG_NAME = { el: "Greek", en: "English", it: "Italian" } as const;

export const generateWeddingPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: PlanInput) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) throw new Error("Invalid date");
    if (!v.region || v.region.length > 120) throw new Error("Invalid region");
    if (!(v.guests > 0 && v.guests <= 2000)) throw new Error("Invalid guests");
    if (!(v.budget >= 0 && v.budget <= 10_000_000)) throw new Error("Invalid budget");
    if (!(v.lang in LANG_NAME)) throw new Error("Invalid language");
    return v;
  })
  .handler(async ({ data, context }) => {
    // AI Planner is a Premium feature (admins bypass).
    const { plan, isAdmin } = await resolveAccess(context.supabase, context.userId);
    if (!isAdmin && !planAllows(plan, "premium")) throw new Error("PLAN_REQUIRED:premium");
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("AI service is not configured");
    const today = new Date().toISOString().slice(0, 10);
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: `You are an expert wedding planner in Greece. Reply ONLY with JSON {"summary": string, "budget": [{"item": string, "amount": number}], "steps": [{"when": string, "title": string, "detail": string}]}. Write all text in ${LANG_NAME[data.lang]}. 8-12 steps ordered by time, practical and Greece-specific (church paperwork, venue, catering, bombonieres, RSVP). Budget split must sum to the total budget in EUR.` },
          { role: "user", content: `Today: ${today}. Wedding date: ${data.date}. Region: ${data.region}. Guests: ${data.guests}. Total budget: ${data.budget} EUR.` },
        ],
        response_format: { type: "json_object" },
      }),
    });
    if (res.status === 429) throw new Error("RATE_LIMIT");
    if (res.status === 402) throw new Error("NO_CREDITS");
    if (!res.ok) {
      console.error("AI gateway error", res.status, await res.text());
      throw new Error("AI_ERROR");
    }
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    try {
      const parsed = JSON.parse(json.choices?.[0]?.message?.content ?? "{}") as {
        summary?: string; budget?: { item: string; amount: number }[]; steps?: PlanStep[];
      };
      return {
        summary: String(parsed.summary ?? ""),
        budget: (parsed.budget ?? []).map((b) => ({ item: String(b.item), amount: Number(b.amount) || 0 })),
        steps: (parsed.steps ?? []).map((s) => ({ when: String(s.when), title: String(s.title), detail: String(s.detail) })),
      };
    } catch {
      throw new Error("AI_ERROR");
    }
  });

// favorite_vendors is staged in the draft migration; typed locally until generated types include it.
type FavDb = { from: (t: "favorite_vendors") => any };
const fav = (s: SupabaseClient) => (s as unknown as FavDb).from("favorite_vendors");

export const listFavorites = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { scope: "mine" }) => v)
  .handler(async ({ context }) => {
    const { data, error } = await fav(context.supabase).select("vendor_id").eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return (data as { vendor_id: string }[]).map((r) => r.vendor_id);
  });

export const toggleFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { vendorId: string; on: boolean }) => {
    if (!/^[a-z0-9-]{1,40}$/.test(v.vendorId)) throw new Error("Invalid vendor");
    return v;
  })
  .handler(async ({ data, context }) => {
    const q = fav(context.supabase);
    const { error } = data.on
      ? await q.upsert({ user_id: context.userId, vendor_id: data.vendorId }, { onConflict: "user_id,vendor_id" })
      : await q.delete().eq("user_id", context.userId).eq("vendor_id", data.vendorId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
