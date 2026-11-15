import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin.functions";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { summarizeRatings, type ReviewStats } from "@/lib/review-stats";

// ─── submit (public) ─────────────────────────────────────────────────────────

export const reviewSchema = z.object({
  author_name: z.string().min(2).max(100),
  event_type: z.enum(["wedding", "christening", "kids-party", "celebration"]),
  rating: z.number().int().min(1).max(5),
  body: z.string().min(10).max(800),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

export const submitReview = createServerFn({ method: "POST" })
  .validator(reviewSchema)
  .handler(async ({ data }) => {
    // Public endpoint — no auth required. Use the service role to call the SECURITY DEFINER RPC.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { error } = await (supabaseAdmin as any).rpc("submit_site_review", {
      _author_name: data.author_name,
      _event_type: data.event_type,
      _rating: data.rating,
      _body: data.body,
    });
    if (error) throw new Error("Δεν ήταν δυνατή η αποστολή. Δοκιμάστε ξανά.");

    // Notify admins (best-effort)
    try {
      const { notifyAdmins } = await import("@/lib/email/send.server");
      await notifyAdmins(
        "Νέα κριτική προς έγκριση",
        `${data.author_name} (${data.event_type}, ${data.rating}★)\n\n${data.body}`,
      );
    } catch { /* ignore */ }

    return { ok: true };
  });

// ─── public list (approved) ───────────────────────────────────────────────────

export const listApprovedReviews = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await (supabaseAdmin as any).from("site_reviews")
    .select("id,author_name,event_type,rating,body,approved_at")
    // Only moderated reviews are public. "published" is accepted too in case a
    // row was published by another workflow; pending/rejected never appear.
    .in("status", ["approved", "published"])
    .order("approved_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) {
    // Do not hide failures: an empty list used to mask a broken query.
    console.error("listApprovedReviews failed:", error.message);
    return [] as ApprovedReview[];
  }
  return (data ?? []) as ApprovedReview[];
});

// ─── public rating summary (approved only, read-only) ─────────────────────────

export const getApprovedReviewStats = createServerFn({ method: "GET" }).handler(async (): Promise<ReviewStats> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const ratings: number[] = [];
  const PAGE = 1000;
  for (let from = 0; from < 100_000; from += PAGE) {
    const { data, error } = await (supabaseAdmin as any).from("site_reviews")
      .select("rating")
      .eq("status", "approved")
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) {
      console.error("getApprovedReviewStats failed:", error.message);
      return { count: 0, average: 0 };
    }
    const rows = (data ?? []) as { rating: number }[];
    ratings.push(...rows.map((r) => Number(r.rating)));
    if (rows.length < PAGE) break;
  }
  return summarizeRatings(ratings);
});

export type ApprovedReview = {
  id: string;
  author_name: string;
  event_type: string;
  rating: number;
  body: string;
  approved_at: string | null;
};

// ─── admin ────────────────────────────────────────────────────────────────────

export const listPendingReviews = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertAdmin(context.supabase, context.userId);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await (supabaseAdmin as any).from("site_reviews")
    .select("id,author_name,event_type,rating,body,status,admin_note,created_at")
    .in("status", ["pending", "rejected"])
    .order("created_at", { ascending: false })
    .limit(100);
  return (data ?? []) as AdminReview[];
});

export type AdminReview = {
  id: string;
  author_name: string;
  event_type: string;
  rating: number;
  body: string;
  status: "pending" | "rejected";
  admin_note: string | null;
  created_at: string;
};

const reviewActionSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["approved", "rejected"]),
  note: z.string().optional(),
});

export const moderateReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(reviewActionSchema)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const update: Record<string, unknown> = { status: data.status };
    if (data.note) update["admin_note"] = data.note;
    if (data.status === "approved") update["approved_at"] = new Date().toISOString();
    const { error } = await (supabaseAdmin as any).from("site_reviews").update(update).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
