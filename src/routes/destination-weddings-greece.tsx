import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site";
import { DEMO_TOKENS } from "@/lib/demo-events";
import { SITE, seoHead } from "@/lib/seo";

const PATH = "/destination-weddings-greece";

// English-only landing page for couples (and guests) planning a wedding in Greece.
// Canonical is the clean URL: the page is not translated, so no ?lang= variants.
export const Route = createFileRoute(PATH)({
  head: () => {
    const h = seoHead(PATH, { lang: "en" });
    const url = `${SITE}${PATH}`;
    return {
      meta: h.meta.map((m) => ("property" in m && m.property === "og:url" ? { ...m, content: url } : m)),
      links: [
        { rel: "canonical", href: url },
        { rel: "alternate", hrefLang: "en", href: url },
        { rel: "alternate", hrefLang: "x-default", href: url },
      ],
    };
  },
  component: DestinationWeddingsGreece,
});

const STEPS = [
  { n: "1", t: "Create", d: "Add your names, date and venues. See your invitation live as you type, in about two minutes." },
  { n: "2", t: "Send", d: "Share one link on WhatsApp or by email. Guests open it on their phone, no app and no account." },
  { n: "3", t: "Watch the replies", d: "RSVPs, dietary needs and plus-ones land in your guest list automatically." },
];

const TRAVEL = [
  { t: "Multi-day schedule", d: "Welcome party, wedding day and farewell brunch, each with its own time, place and dress code." },
  { t: "Maps with one-tap GPS", d: "Ceremony and reception on Google Maps, so guests can navigate straight from the invitation." },
  { t: "Accommodation", d: "Tell guests where to stay and add a booking link for the hotel or villa block you arranged." },
  { t: "Transport and transfers", d: "Share airport pick-ups, shuttle times and ferry or road tips in one place." },
];

const VENDOR_CATEGORIES = [
  "Wedding venues", "Photographers", "DJs and live music", "Catering", "Floral styling", "Wedding planners",
  "Hair and makeup", "Cakes and candy bars", "Photo booths", "Cocktail bars", "Cars and transport", "Fireworks and effects",
];

const PACKAGES = [
  { name: "Free", d: "Up to 40 guests, a digital invitation and private RSVP. No credit card." },
  { name: "Basic", d: "Up to 150 guests, automatic RSVP and dietary preferences." },
  { name: "Premium", d: "Unlimited guests, interactive maps and travel information, built for destination weddings." },
];

const FAQ = [
  { q: "Can my guests read the invitation in their own language?", a: "Kalesma works in Greek, English and Italian, and the invitation and RSVP can be shown in these languages, which suits families who are flying in from different countries." },
  { q: "Do my guests need to install an app or create an account?", a: "No. Every guest gets a private link that opens on their phone and lets them answer in a few taps." },
  { q: "Can I start without paying?", a: "Yes. The free package includes a digital invitation and private RSVP for up to 40 guests, with no credit card." },
  { q: "How does the professionals directory work?", a: "You can browse photographers, venues, DJs, caterers and more. Quote requests go through the Kalesma team, which replies on the professional's behalf." },
  { q: "Is my guests' data safe?", a: "Each guest has an individual private link, and you can delete your guests' data with one click." },
];

function DestinationWeddingsGreece() {
  const cta = (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Link to="/create" search={{ type: "wedding" }} className="btn-gold px-8 py-4 text-base">Start free in 2 minutes</Link>
      <Link to="/rsvp/$token" params={{ token: DEMO_TOKENS.wedding }} className="rounded-md border border-gold px-8 py-4 text-base text-foreground hover:bg-muted">▶ Try the live invitation</Link>
    </div>
  );
  return (
    <PageShell>
      <article className="mx-auto max-w-4xl px-6 py-16">
        <header className="text-center">
          <p className="eyebrow">Destination weddings in Greece</p>
          <h1 className="mt-3 font-display text-4xl text-foreground md:text-5xl">Planning your dream wedding in Greece?</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Digital invitations, multi-language RSVP and local professionals in one place. Everything your guests need to
            travel, arrive and celebrate with you.
          </p>
          {cta}
          <p className="mt-4 text-sm text-muted-foreground">✓ No credit card · ✓ Instant preview · ✓ Greek, English &amp; Italian</p>
        </header>

        <section className="mt-16" aria-labelledby="how">
          <h2 id="how" className="text-center font-display text-3xl text-foreground">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="card-elegant p-6">
                <span className="font-display text-2xl text-gold">{s.n}</span>
                <h3 className="mt-2 font-display text-xl text-foreground">{s.t}</h3>
                <p className="mt-2 text-muted-foreground">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-16" aria-labelledby="travel">
          <h2 id="travel" className="text-center font-display text-3xl text-foreground">Travel information for your guests</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            When guests come from abroad, the invitation is also their trip guide. Add it once and it stays with the invitation.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {TRAVEL.map((x) => (
              <div key={x.t} className="card-elegant p-6">
                <h3 className="font-display text-xl text-foreground">{x.t}</h3>
                <p className="mt-2 text-muted-foreground">{x.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16" aria-labelledby="languages">
          <h2 id="languages" className="text-center font-display text-3xl text-foreground">Invitations in more than one language</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            Write your invitation in Greek and English, with Italian available as well. Your relatives in Athens and your
            friends flying in from London read the same invitation, each in their own language, and answer with the same
            private link.
          </p>
        </section>

        <section className="mt-16" aria-labelledby="vendors">
          <h2 id="vendors" className="text-center font-display text-3xl text-foreground">Local professionals</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            Browse the directory and request quotes from people who work in Greece every day.
          </p>
          <ul className="mt-8 flex flex-wrap justify-center gap-2">
            {VENDOR_CATEGORIES.map((c) => (
              <li key={c} className="rounded-full border border-gold/60 px-4 py-2 text-sm text-foreground">{c}</li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <Link to="/vendors" className="rounded-md border border-gold px-8 py-3 text-base text-foreground hover:bg-muted">Browse professionals</Link>
          </div>
        </section>

        <section className="mt-16" aria-labelledby="packages">
          <h2 id="packages" className="text-center font-display text-3xl text-foreground">Simple packages</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">One payment per wedding. Start free and upgrade only when you need more.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {PACKAGES.map((p) => (
              <div key={p.name} className="card-elegant p-6">
                <h3 className="font-display text-xl text-foreground">{p.name}</h3>
                <p className="mt-2 text-muted-foreground">{p.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link to="/" hash="pricing" className="text-gold underline underline-offset-4">See current prices</Link>
          </div>
        </section>

        <section className="mt-16" aria-labelledby="faq">
          <h2 id="faq" className="font-display text-3xl text-foreground">Questions</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="card-elegant p-5">
                <summary className="cursor-pointer font-medium text-foreground">{f.q}</summary>
                <p className="mt-2 text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-16 text-center">
          <h2 className="font-display text-3xl text-foreground">Ready to invite your guests?</h2>
          {cta}
        </div>
      </article>
    </PageShell>
  );
}
