import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/site";
import { SEO_CATEGORIES, SEO_CITIES } from "@/data/seoLocationsAndCategories";
import { OG_IMAGE, SITE } from "@/lib/seo";

const TITLE = "Υπηρεσίες για γάμο και βάπτιση ανά περιοχή | Kalesma";
const DESC = "Βρείτε οδηγούς για κτήματα, φωτογράφους, DJ, catering και άλλες υπηρεσίες εκδηλώσεων σε όλη την Ελλάδα, και οργανώστε το RSVP σας online με το Kalesma.";
const URL = `${SITE}/ypiresies`;

export const Route = createFileRoute("/ypiresies/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { property: "og:locale", content: "el_GR" },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: YpiresiesHub,
});

function YpiresiesHub() {
  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-6 py-14 text-foreground md:px-12">
        <p className="eyebrow">Κατάλογος υπηρεσιών</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl">Υπηρεσίες για γάμο και βάπτιση ανά περιοχή</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
          Διαλέξτε την περιοχή σας και δείτε τι να ρωτήσετε, ενδεικτικό κόστος και συχνές ερωτήσεις για κάθε είδος υπηρεσίας. Για να βρείτε επαγγελματίες, δείτε τον <Link to="/vendors" className="text-gold underline">κατάλογο</Link>.
        </p>

        <div className="mt-10 space-y-10">
          {SEO_CITIES.map((city) => (
            <section key={city.slug} aria-labelledby={`city-${city.slug}`}>
              <h2 id={`city-${city.slug}`} className="font-display text-2xl">{city.name}</h2>
              <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {SEO_CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <Link to="/ypiresies/$categorySlug/$citySlug" params={{ categorySlug: cat.slug, citySlug: city.slug }} className="text-gold underline">
                      {cat.plural} {city.inLocation}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
