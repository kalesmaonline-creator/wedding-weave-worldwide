import { Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site";
import { DEMO_TOKENS } from "@/lib/demo-events";
import type { Landing } from "@/lib/landing-pages";

export function LandingPage({ page }: { page: Landing }) {
  const demo = (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      {page.kind === "wedding"
        ? <Link to="/demo/$slug" params={{ slug: "santorini" }} className="btn-gold px-8 py-4 text-base">▶ Δες το demo</Link>
        : <Link to="/rsvp/$token" params={{ token: DEMO_TOKENS[page.kind] }} className="btn-gold px-8 py-4 text-base">▶ Δες το demo</Link>}
      <Link to="/create" search={{ type: page.kind }} className="rounded-md border border-gold px-8 py-4 text-base text-foreground hover:bg-muted">Ξεκινήστε δωρεάν</Link>
    </div>
  );
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-6 py-16">
        <header className="text-center">
          <p className="eyebrow">{page.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl text-foreground md:text-5xl">{page.h1}</h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{page.intro}</p>
          {demo}
        </header>
        {page.sections.map((s) => (
          <section key={s.h} className="mt-12">
            <h2 className="font-display text-2xl text-foreground">{s.h}</h2>
            {s.p.map((p, i) => <p key={i} className="mt-4 leading-relaxed text-foreground/90">{p}</p>)}
          </section>
        ))}
        <section className="mt-14">
          <h2 className="font-display text-2xl text-foreground">Συχνές ερωτήσεις</h2>
          <div className="mt-4 space-y-3">
            {page.faq.map((f) => (
              <details key={f.q} className="card-elegant p-5">
                <summary className="cursor-pointer font-medium text-foreground">{f.q}</summary>
                <p className="mt-2 text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
        <div className="mt-14 text-center">{demo}</div>
      </article>
    </PageShell>
  );
}
