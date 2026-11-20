export type GoogleReview = { id: string; author: string; photo: string | null; rating: number; text: string; date: string };
const STARS: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
export const starValue = (s: string | undefined) => STARS[s ?? ""] ?? 0;
/** Keeps only the original text, dropping Google's appended machine translation. */
export function originalText(comment: string | undefined): string {
  if (!comment) return "";
  return comment.split(/\n\s*\(Translated by Google\)/)[0]!.replace(/^\(Original\)\s*/, "").trim();
}
export const GOOGLE_REVIEW_URL = "https://search.google.com/local/writereview?placeid=ChIJ_zIKCV7_J2cRcfsqZdbNNzk";
export const GOOGLE_ALL_URL = "https://search.google.com/local/reviews?placeid=ChIJ_zIKCV7_J2cRcfsqZdbNNzk";
