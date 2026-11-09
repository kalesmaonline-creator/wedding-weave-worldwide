import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site";
import { CreatorsSection } from "@/components/CreatorsSection";
import { useI18n } from "@/lib/i18n";
import { PARTNERS_PAGE } from "@/lib/partners-page-copy";
import { PARTNERS_DESC, PARTNERS_FAQ, PARTNERS_TITLE, PARTNERS_URL } from "@/lib/partner-copy";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: [
      { title: PARTNERS_TITLE },
      { name: "description", content: PARTNERS_DESC },
      { property: "og:title", content: PARTNERS_TITLE },
      { property: "og:description", content: PARTNERS_DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: PARTNERS_URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: PARTNERS_TITLE },
      { name: "twitter:description", content: PARTNERS_DESC },
    ],
    links: [{ rel: "canonical", href: PARTNERS_URL }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: PARTNERS_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }),
    }],
  }),
  component: PartnersPage,
});

function PartnersPage() {
  const { lang } = useI18n();
  const c = PARTNERS_PAGE[lang] ?? PARTNERS_PAGE.el;
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 py-16 text-foreground">
        <h1 className="font-display text-4xl md:text-5xl">{c.h1}</h1>
        <div className="mt-8 space-y-4 text-base leading-relaxed text-muted-foreground">
          {c.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/partner" className="btn-gold px-6 py-3">{c.apply}</Link>
          <Link to="/partner-terms" className="rounded-md border px-6 py-3 text-foreground hover:bg-muted">{c.terms}</Link>
        </div>
        <CreatorsSection />
        <section className="mt-14" aria-labelledby="faq">
          <h2 id="faq" className="font-display text-3xl">{c.faqTitle}</h2>
          <dl className="mt-6 space-y-5">
            {c.faq.map((f) => (
              <div key={f.q} className="card-elegant p-5">
                <dt className="font-medium text-foreground">{f.q}</dt>
                <dd className="mt-2 text-sm text-muted-foreground">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
        <p className="mt-10 text-sm text-muted-foreground">
          {c.vendorQ} <Link to="/vendor-apply" className="text-gold underline">{c.vendorLink}</Link>
        </p>
      </article>
    </PageShell>
  );
}
