import { seoHead, langFromSearch, SITE, OG_IMAGE } from "@/lib/seo";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { BLOG_PAGE, getPost } from "@/lib/blog-data";
import { PRINTABLES_COPY } from "@/lib/printables";
import { VENDOR_FEATURE_LABELS } from "@/lib/vendor-blog-feature";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { slug: post.slug };
  },
  head: ({ params, loaderData, match }) => {
    const post = loaderData ? getPost(loaderData.slug) : undefined;
    if (!post) return { meta: [{ title: "Kalesma Blog" }, { name: "robots", content: "noindex" }] };
    const lang = langFromSearch(match.search);
    const t = (post.title[lang] ?? post.title.el).slice(0, 48);
    const base = seoHead(`/blog/${params.slug}`, { lang, type: "article", title: `${t} | Kalesma`, description: (post.desc[lang] ?? post.desc.el).slice(0, 155) });
    return {
      ...base,
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org", "@type": "Article",
          headline: post.title[lang] ?? post.title.el, description: post.desc[lang] ?? post.desc.el,
          datePublished: post.date, dateModified: post.date, inLanguage: lang,
          mainEntityOfPage: `${SITE}/blog/${post.slug}`, image: OG_IMAGE,
          author: { "@type": "Organization", "@id": `${SITE}/#org`, name: "Kalesma" },
          publisher: { "@type": "Organization", "@id": `${SITE}/#org`, name: "Kalesma" },
        }),
      }],
    };
  },
  component: BlogPostPage,
  notFoundComponent: NotFoundPost,
  errorComponent: NotFoundPost,
});

function NotFoundPost() {
  const { lang } = useI18n();
  return (
    <PageShell>
      <section className="px-6 py-24 text-center">
        <p className="text-foreground">{BLOG_PAGE.notFound[lang]}</p>
        <Link to="/blog" className="mt-4 inline-block text-gold">{BLOG_PAGE.back[lang]}</Link>
      </section>
    </PageShell>
  );
}

function BlogPostPage() {
  const { lang } = useI18n();
  const { slug } = Route.useLoaderData();
  const post = getPost(slug)!;
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 py-16 md:py-20">
        <Link to="/blog" className="text-sm text-muted-foreground hover:text-gold">{BLOG_PAGE.back[lang]}</Link>
        <span className="mt-6 block text-xs font-medium uppercase tracking-wide text-gold">{post.tag[lang]} · {post.minutes} {BLOG_PAGE.minRead[lang]}</span>
        <h1 className="mt-3 font-display text-4xl leading-tight text-foreground md:text-5xl">{post.title[lang]}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{post.desc[lang]}</p>
        {post.directoryFeature && (
          <details className="card-elegant mt-8 p-6">
            <summary className="min-h-12 cursor-pointer font-display text-xl text-foreground">{VENDOR_FEATURE_LABELS.contents[lang]}</summary>
            <nav aria-label={VENDOR_FEATURE_LABELS.contents[lang]}>
            <ol className="mt-4 grid gap-x-6 md:grid-cols-2">
              {post.sections.map((s, i) => <li key={i}><a href={`#section-${i}`} className="inline-flex min-h-12 items-center py-2 text-sm text-gold hover:underline">{s.h[lang]}</a></li>)}
            </ol>
            </nav>
          </details>
        )}
        {post.sections.map((s, i) => (
          <section key={i} id={`section-${i}`} className="mt-10 scroll-mt-24">
            <h2 className="font-display text-2xl text-foreground">{s.h[lang]}</h2>
            {s.p.map((para, j) => <p key={j} className="mt-3 leading-relaxed text-foreground/90">{para[lang]}</p>)}
            {s.link && <Link to="/blog/$slug" params={{ slug: s.link }} className="mt-3 inline-block font-medium text-gold hover:underline">{BLOG_PAGE.readMore[lang]}</Link>}
            {s.pageLink && <Link to={s.pageLink} className="btn-gold mt-4 inline-flex min-h-12 items-center px-6 py-3 text-sm">{PRINTABLES_COPY[lang].buy} →</Link>}
          </section>
        ))}
        {post.directoryFeature && <div className="mt-10 text-center"><Link to="/vendors" className="btn-gold inline-flex min-h-12 items-center justify-center px-6 py-3 text-sm">{VENDOR_FEATURE_LABELS.directory[lang]}</Link></div>}
        <div className="card-elegant mt-14 p-8 text-center">
          <h2 className="font-display text-2xl text-foreground">{post.directoryFeature ? VENDOR_FEATURE_LABELS.create[lang] : BLOG_PAGE.ctaTitle[lang]}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{post.directoryFeature ? VENDOR_FEATURE_LABELS.createText[lang] : BLOG_PAGE.ctaText[lang]}</p>
          <Link to={post.directoryFeature ? "/create" : "/auth"} className="btn-gold mt-5 inline-block min-h-12 px-6 py-3 text-sm">{BLOG_PAGE.ctaBtn[lang]}</Link>
        </div>
      </article>
    </PageShell>
  );
}
