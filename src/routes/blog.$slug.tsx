import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { BLOG_PAGE, getPost } from "@/lib/blog-data";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { slug: post.slug };
  },
  head: ({ params, loaderData }) => {
    const post = loaderData ? getPost(loaderData.slug) : undefined;
    if (!post) return { meta: [{ title: "Kalesma Blog" }, { name: "robots", content: "noindex" }] };
    const url = `https://kalesma.online/blog/${params.slug}`;
    return {
      meta: [
        { title: `${post.title.el} — Kalesma` },
        { name: "description", content: post.desc.el },
        { property: "og:title", content: post.title.el },
        { property: "og:description", content: post.desc.el },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: post.title.el, description: post.desc.el, datePublished: post.date, inLanguage: ["el", "en", "it"], publisher: { "@type": "Organization", name: "Kalesma" } }),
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
        {post.sections.map((s, i) => (
          <section key={i} className="mt-10">
            <h2 className="font-display text-2xl text-foreground">{s.h[lang]}</h2>
            {s.p.map((para, j) => <p key={j} className="mt-3 leading-relaxed text-foreground/90">{para[lang]}</p>)}
          </section>
        ))}
        <div className="card-elegant mt-14 p-8 text-center">
          <h2 className="font-display text-2xl text-foreground">{BLOG_PAGE.ctaTitle[lang]}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{BLOG_PAGE.ctaText[lang]}</p>
          <Link to="/auth" className="btn-gold mt-5 inline-block px-6 py-3 text-sm">{BLOG_PAGE.ctaBtn[lang]}</Link>
        </div>
      </article>
    </PageShell>
  );
}
