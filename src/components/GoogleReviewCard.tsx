import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GOOGLE_BUSINESS } from "@/lib/google-business";
import type { Lang } from "@/lib/i18n";

const COPY: Record<Lang, { rated: (r: string) => string; count: (n: number) => string; invite: string; cta: string; sub: string }> = {
  el: { rated: (r) => `Βαθμολογία ${r} στο Google`, count: (n) => `${n} κριτικές`, invite: "Η γνώμη σας μετράει", cta: "Αφήστε κριτική στο Google", sub: "Ζευγάρια και επαγγελματίες: ένα κλικ αρκεί για να μας βοηθήσετε." },
  en: { rated: (r) => `Rated ${r} on Google`, count: (n) => `${n} reviews`, invite: "Your opinion matters", cta: "Leave a Google review", sub: "Couples and professionals: one click is all it takes to help us." },
  it: { rated: (r) => `Valutazione ${r} su Google`, count: (n) => `${n} recensioni`, invite: "La tua opinione conta", cta: "Lascia una recensione su Google", sub: "Coppie e professionisti: basta un clic per aiutarci." },
};

export function GoogleReviewCard({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const { reviewUrl, rating, count } = GOOGLE_BUSINESS;
  return (
    <section aria-labelledby="google-reviews" className="px-5 py-10">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-3 rounded-2xl border bg-card p-6 text-center shadow-sm">
        <div className="flex items-center gap-2">
          <span className="font-display text-2xl font-semibold" aria-hidden>G</span>
          <div className="flex text-gold" role="img" aria-label={rating ? `${rating}/5` : "5"}>
            {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-5 w-5 fill-current" />)}
          </div>
        </div>
        <h2 id="google-reviews" className="font-display text-2xl">{rating ? c.rated(rating.toFixed(1)) : c.invite}</h2>
        {rating && count ? <p className="text-sm text-muted-foreground">{c.count(count)}</p> : null}
        <p className="text-sm text-muted-foreground">{c.sub}</p>
        {reviewUrl ? (
          <Button asChild className="btn-gold min-h-12"><a href={reviewUrl} target="_blank" rel="noopener noreferrer">{c.cta}</a></Button>
        ) : (
          <Button asChild className="btn-gold min-h-12"><Link to="/reviews">{c.cta}</Link></Button>
        )}
      </div>
    </section>
  );
}
