import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site";
import { TERMS, TERMS_DESC, TERMS_DRAFT_NOTE, TERMS_TITLE, TERMS_URL } from "@/lib/partner-copy";

export const Route = createFileRoute("/partner-terms")({
  head: () => ({
    meta: [
      { title: TERMS_TITLE },
      { name: "description", content: TERMS_DESC },
      { property: "og:title", content: TERMS_TITLE },
      { property: "og:description", content: TERMS_DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: TERMS_URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: TERMS_URL }],
  }),
  component: PartnerTermsPage,
});

function PartnerTermsPage() {
  return (
    <PageShell>
      <article className="mx-auto max-w-2xl px-6 py-20">
        <h1 className="font-display text-4xl text-foreground md:text-5xl">Όροι προγράμματος συνεργατών</h1>
        <p className="mt-3 rounded-[var(--radius)] border border-gold/40 bg-gold/10 p-3 text-sm text-foreground">{TERMS_DRAFT_NOTE}</p>
        <ol className="mt-10 space-y-5 text-foreground">
          {TERMS.map((p, i) => (
            <li key={i} className="flex gap-4"><span className="font-display text-xl text-gold">{i + 1}.</span><p>{p}</p></li>
          ))}
        </ol>
        <p className="mt-10 text-sm"><Link to="/partners" className="text-gold underline">Πίσω στο πρόγραμμα συνεργατών</Link></p>
      </article>
    </PageShell>
  );
}
