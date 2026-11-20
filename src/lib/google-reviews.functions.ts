import { createServerFn } from "@tanstack/react-start";
import { originalText, starValue, type GoogleReview } from "@/lib/google-reviews";

type Result = { reviews: GoogleReview[]; average: number; total: number };
let cache: { at: number; data: Result } | null = null;
const PATH = "/my_business/v4/accounts/101699703440966430374/locations/2061927017119894810/reviews?pageSize=50";

export const getGoogleReviews = createServerFn({ method: "GET" }).handler(async (): Promise<Result> => {
  if (cache && Date.now() - cache.at < 3_600_000) return cache.data;
  const lk = process.env['LOVABLE_API_KEY'], ck = process.env['GOOGLE_BUSINESS_PROFILE_API_KEY'];
  const empty: Result = { reviews: [], average: 0, total: 0 };
  if (!lk || !ck) return empty;
  const res = await fetch(`https://connector-gateway.lovable.dev/google_business_profile${PATH}`, {
    headers: { Authorization: `Bearer ${lk}`, "X-Connection-Api-Key": ck },
  });
  if (!res.ok) { console.error(`Google reviews failed [${res.status}]: ${await res.text()}`); return cache?.data ?? empty; }
  const j = (await res.json()) as { reviews?: any[]; averageRating?: number; totalReviewCount?: number };
  const reviews = (j.reviews ?? []).map((r) => ({
    id: String(r.reviewId), author: String(r.reviewer?.displayName ?? "Google"), photo: r.reviewer?.profilePhotoUrl ?? null,
    rating: starValue(r.starRating), text: originalText(r.comment), date: String(r.createTime ?? ""),
  })).filter((r) => r.rating > 0);
  const data = { reviews, average: Math.min(5, Number(j.averageRating ?? 0)), total: Number(j.totalReviewCount ?? reviews.length) };
  cache = { at: Date.now(), data };
  return data;
});
