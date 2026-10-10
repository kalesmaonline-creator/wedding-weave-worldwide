import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { PageShell, SectionHead } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { DEMO_TOKENS } from "@/lib/demo-events";
import { EVENT_PAGES, EVENT_SLUGS, START_LABEL, type EventSlug } from "@/lib/event-pages";

export const Route = createFileRoute("/events/$type")({
  beforeLoad: ({ params }) => {
    if (!(EVENT_SLUGS as readonly string[]).includes(params.type)) throw notFound();
  },
  head: ({ params }) => {
    const p = EVENT_PAGES[params.type as EventSlug];
    const name = p ? p.title.en : "Event";
    const title = `${name} — Kalesma`;
    const desc = p ? p.points.map((x) => x.en).join(". ") + "." : "Kalesma event planning.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: EventPage,
});

function EventPage() {
  const { type } = Route.useParams();
  const { t, lang } = useI18n();
  const slug = type as EventSlug;
  const page = EVENT_PAGES[slug];
  const item = t.eventTypes.items[EVENT_SLUGS.indexOf(slug)];
  return (
    <PageShell>
      <section className="px-6 py-20 md:px-12">
        <SectionHead as="h1" eyebrow={t.eventTypes.eyebrow} title={page.title[lang]} subtitle={item?.d ?? ""} />
        <ul className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-2">
          {page.points.map((p, i) => (
            <li key={i} className="group">
              {p.demo ? (
                <Link
                  to="/rsvp/$token"
                  params={{ token: DEMO_TOKENS[p.demo.kind] }}
                  {...(p.demo.hash ? { hash: p.demo.hash } : {})}
                  className="card-elegant flex h-full items-start gap-3 p-5 text-foreground transition-opacity hover:opacity-90"
                >
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <span className="flex-1">{p[lang]}</span>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-gold opacity-60 transition-opacity group-hover:opacity-100" />
                </Link>
              ) : (
                <Link
                  to={p.href ?? "/"}
                  className="card-elegant flex h-full items-start gap-3 p-5 text-foreground transition-opacity hover:opacity-90"
                >
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <span className="flex-1">{p[lang]}</span>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-gold opacity-60 transition-opacity group-hover:opacity-100" />
                </Link>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-12 flex justify-center gap-3">
          <Link to="/auth" className="btn-gold px-6 py-3 text-sm">{START_LABEL[lang]}</Link>
          <Link to="/" hash="pricing" className="rounded-md border px-6 py-3 text-sm text-foreground hover:bg-muted">{t.nav.pricing}</Link>
        </div>
      </section>
    </PageShell>
  );
}
