import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listApprovedReviews, type ApprovedReview } from "@/lib/reviews.functions";
import type { Lang } from "@/lib/i18n";
import type { ReactNode } from "react";

const COPY: Record<Lang, { title: string; all: string; events: Record<string, string> }> = {
  el: {
    title: "Τι λένε οι χρήστες μας",
    all: "Δείτε όλες τις κριτικές",
    events: { wedding: "Γάμος", christening: "Βάπτιση", "kids-party": "Παιδικό πάρτι", celebration: "Εκδήλωση" },
  },
  en: {
    title: "What our users say",
    all: "See all reviews",
    events: { wedding: "Wedding", christening: "Christening", "kids-party": "Kids' party", celebration: "Celebration" },
  },
  it: {
    title: "Cosa dicono i nostri utenti",
    all: "Vedi tutte le recensioni",
    events: { wedding: "Matrimonio", christening: "Battesimo", "kids-party": "Festa bambini", celebration: "Evento" },
  },
};

const stars = (n: number) => "★".repeat(n) + "☆".repeat(Math.max(0, 5 - n));

/**
 * Homepage block with admin-approved site reviews only (server filters status = approved).
 * Renders nothing while loading, on error, or when there are no approved reviews.
 */
export function HomeReviews({ lang, extra }: { lang: Lang; extra?: ReactNode }) {
  const c = COPY[lang];
  const { data } = useQuery<ApprovedReview[]>({
    queryKey: ["approved-site-reviews"],
    queryFn: () => listApprovedReviews(),
    staleTime: 60_000,
  });
  const reviews = (data ?? []).slice(0, 3);
  if (reviews.length === 0) return extra ? <section className="px-5 py-12"><div className="mx-auto max-w-xl">{extra}</div></section> : null;

  return (
    <section id="reviews" className="px-5 py-12">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center font-display text-3xl">{c.title}</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 rounded-lg border bg-card p-5">
              <p className="text-sm text-gold" role="img" aria-label={`${r.rating}/5`}>{stars(r.rating)}</p>
              <p className="flex-1 text-sm text-foreground">{r.body}</p>
              <div className="border-t pt-3">
                <p className="font-medium text-foreground">{r.author_name}</p>
                <p className="text-xs text-muted-foreground">{c.events[r.event_type] ?? r.event_type}</p>
              </div>
            </li>
          ))}
          {extra && <li className="flex">{extra}</li>}
        </ul>
        <p className="mt-6 text-center">
          <Link to="/reviews" className="text-sm underline underline-offset-4 hover:text-gold">{c.all}</Link>
        </p>
      </div>
    </section>
  );
}
