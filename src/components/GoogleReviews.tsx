import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getGoogleReviews } from "@/lib/google-reviews.functions";
import { GOOGLE_ALL_URL, GOOGLE_REVIEW_URL } from "@/lib/google-reviews";

const T = {
  el: { h: "Τι λένε για εμάς στη Google", all: "Δείτε όλες στη Google", write: "Αφήστε κριτική", of: "κριτικές" , one: "κριτική" },
  en: { h: "What people say about us on Google", all: "See all on Google", write: "Leave a review", of: "reviews", one: "review" },
  it: { h: "Cosa dicono di noi su Google", all: "Vedi tutte su Google", write: "Lascia una recensione", of: "recensioni", one: "recensione" },
} as const;

export function GoogleReviews({ lang }: { lang: "el" | "en" | "it" }) {
  const { data } = useQuery({ queryKey: ["google-reviews"], queryFn: () => getGoogleReviews(), staleTime: 3_600_000 });
  if (!data || data.total === 0) return null;
  const t = T[lang];
  const shown = data.reviews.filter((r) => r.text).slice(0, 3);
  return (
    <section aria-label={t.h} className="border-t px-5 py-14">
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="font-display text-3xl">{t.h}</h2>
        <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <span className="flex text-gold" aria-hidden>{Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</span>
          <span>{data.average.toFixed(1).replace(".", lang === "en" ? "." : ",")} · {data.total} {data.total === 1 ? t.one : t.of}</span>
        </p>
        {shown.length > 0 && (
          <ul className="mt-8 flex flex-wrap justify-center gap-4 text-left">
            {shown.map((r) => (
              <li key={r.id} className="w-full max-w-md rounded-2xl border bg-card p-5">
                <div className="flex text-gold" aria-label={`${r.rating}/5`}>{Array.from({ length: r.rating }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" aria-hidden />)}</div>
                <p className="mt-3 text-sm leading-relaxed">«{r.text}»</p>
                <p className="mt-3 text-xs font-semibold text-muted-foreground">{r.author} · Google</p>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline" className="min-h-12"><a href={GOOGLE_ALL_URL} target="_blank" rel="noopener noreferrer">{t.all}</a></Button>
          <Button asChild className="btn-gold min-h-12"><a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer">{t.write}</a></Button>
        </div>
      </div>
    </section>
  );
}
