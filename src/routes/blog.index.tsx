import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, SectionHead } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { BLOG_PAGE, BLOG_POSTS } from "@/lib/blog-data";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: BLOG_PAGE.metaTitle },
      { name: "description", content: BLOG_PAGE.metaDesc },
      { property: "og:title", content: BLOG_PAGE.metaTitle },
      { property: "og:description", content: BLOG_PAGE.metaDesc },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://kalesma.online/blog" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://kalesma.online/blog" }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const { lang } = useI18n();
  return (
    <PageShell>
      <section className="px-6 py-20 md:px-12">
        <SectionHead as="h1" eyebrow={BLOG_PAGE.eyebrow[lang]} title={BLOG_PAGE.title[lang]} subtitle={BLOG_PAGE.subtitle[lang]} />
        <ul className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3">
          {BLOG_POSTS.map((p) => (
            <li key={p.slug}>
              <Link to="/blog/$slug" params={{ slug: p.slug }} className="card-elegant flex h-full flex-col p-6 transition hover:shadow-md">
                <span className="text-xs font-medium uppercase tracking-wide text-gold">{p.tag[lang]}</span>
                <h2 className="mt-3 font-display text-xl text-foreground">{p.title[lang]}</h2>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{p.desc[lang]}</p>
                <span className="mt-4 text-xs text-muted-foreground">{p.minutes} {BLOG_PAGE.minRead[lang]} · <span className="font-medium text-gold">{BLOG_PAGE.read[lang]} →</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
