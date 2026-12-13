// Browser-safe helpers for the homepage trust bar rating summary.
import type { Lang } from "@/lib/i18n";

export type ReviewStats = { count: number; average: number };

/** Average of valid 1–5 ratings, rounded to one decimal and capped at 5. */
export function summarizeRatings(ratings: number[]): ReviewStats {
  const valid = ratings.filter((r) => Number.isFinite(r) && r >= 1 && r <= 5);
  if (valid.length === 0) return { count: 0, average: 0 };
  const avg = valid.reduce((s, r) => s + r, 0) / valid.length;
  return { count: valid.length, average: Math.min(5, Math.round(avg * 10) / 10) };
}

/** Trust-bar title/subtitle, or null until there are at least 15 approved reviews. */
export function reviewTrustItem(stats: ReviewStats | undefined, lang: Lang): [string, string] | null {
  if (!stats || stats.count < 15) return null;
  const avg = Math.min(5, stats.average);
  const full = Math.max(0, Math.min(5, Math.round(avg)));
  const stars = "★".repeat(full) + "☆".repeat(5 - full);
  const num = lang === "en" ? String(avg) : String(avg).replace(".", ",");
  const n = stats.count;
  const sub =
    lang === "en" ? (n === 1 ? "From 1 real review" : `From ${n} real reviews`)
    : lang === "it" ? (n === 1 ? "Da 1 recensione reale" : `Da ${n} recensioni reali`)
    : n === 1 ? "Από 1 πραγματική κριτική" : `Από ${n} πραγματικές κριτικές`;
  return [`${stars} ${num}/5`, sub];
}
