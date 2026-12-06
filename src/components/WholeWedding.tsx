import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { WHOLE_WEDDING } from "@/lib/vendor-pricing";
import { Button } from "@/components/ui/button";

/**
 * The couple's end-to-end journey: shows that the whole event is built here,
 * not only an invitation. Numbers keep the order of the steps readable.
 */
export function WholeWedding({ className = "" }: { className?: string }) {
  const { lang } = useI18n();
  const c = WHOLE_WEDDING[lang];
  return (
    <section id="whole-wedding" className={`scroll-mt-4 px-5 py-12 ${className}`}>
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-medium uppercase tracking-widest text-gold">{c.eyebrow}</p>
        <h2 className="mt-2 text-center font-display text-3xl">{c.title}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">{c.subtitle}</p>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {c.steps.map((s, i) => (
            <li key={s.t} className="card-elegant flex h-full gap-3 p-5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold font-display text-sm text-gold-foreground" aria-hidden>{i + 1}</span>
              <span>
                <span className="block font-display text-lg">{s.t}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{s.d}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-6 text-center">
          <Button asChild className="btn-gold min-h-12 whitespace-normal px-6">
            <Link to="/create" search={{ type: "wedding" }}>{c.cta}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
