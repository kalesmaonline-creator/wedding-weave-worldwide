import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { PageShell } from "@/components/site";
import {
  SEO_CATEGORIES, SEO_CITIES, comboPath, fillIn, formatEur, getCategory, getCity, isIndexableCombo,
  type SeoCategory, type SeoCity,
} from "@/data/seoLocationsAndCategories";
import { OG_IMAGE, SITE } from "@/lib/seo";
import { getLocalVendors, type LocalVendor } from "@/lib/local-vendors.functions";

const titleFor = (cat: SeoCategory, city: SeoCity) => `${cat.plural} ${city.inLocation}: επαγγελματίες για γάμο και βάπτιση | Kalesma`;
const descFor = (cat: SeoCategory, city: SeoCity) =>
  `Οργανώνετε εκδήλωση ${city.inLocation}; Δείτε τι να ρωτήσετε ${cat.singular}, ενδεικτικό κόστος, συχνές ερωτήσεις και πώς να μαζέψετε τα RSVP online με το Kalesma.`;

export const Route = createFileRoute("/ypiresies/$categorySlug/$citySlug")({
  // Invalid combinations go back to the directory instead of rendering an empty page.
  beforeLoad: ({ params }) => {
    if (!getCategory(params.categorySlug) || !getCity(params.citySlug)) {
      throw redirect({ to: "/vendors", statusCode: 301 });
    }
  },
  // Real approved professionals for this page. A failure only means an empty list, never a broken page.
  loader: async ({ params }): Promise<{ vendors: LocalVendor[] }> => {
    try {
      return await getLocalVendors({ data: { category: params.categorySlug, city: params.citySlug } });
    } catch {
      return { vendors: [] };
    }
  },
  head: ({ params, loaderData }) => {
    const cat = getCategory(params.categorySlug);
    const city = getCity(params.citySlug);
    if (!cat || !city) return {};
    const path = comboPath(cat.slug, city.slug);
    const url = `${SITE}${path}`;
    const title = titleFor(cat, city);
    const description = descFor(cat, city);
    // Indexable once the page lists at least one real professional (or is on the manual allowlist).
    const indexable = isIndexableCombo(cat.slug, city.slug) || (loaderData?.vendors.length ?? 0) > 0;
    const faqLd = {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: cat.faqs.map((f) => ({ "@type": "Question", name: fillIn(f.q, city), acceptedAnswer: { "@type": "Answer", text: fillIn(f.a, city) } })),
    };
    // Describes Kalesma's own service on this page (invitation + RSVP tools and a way to request professionals).
    // No prices, ratings or vendor claims: those would not be true for the sample directory.
    const serviceLd = {
      "@context": "https://schema.org", "@type": "Service",
      name: `Ψηφιακό προσκλητήριο, RSVP και αναζήτηση επαγγελματιών: ${cat.plural} ${city.inLocation}`,
      serviceType: "Ψηφιακά προσκλητήρια και RSVP για εκδηλώσεις",
      description,
      url,
      provider: { "@type": "ProfessionalService", name: "Kalesma", url: SITE },
      areaServed: { "@type": "City", name: city.name },
      availableChannel: { "@type": "ServiceChannel", serviceUrl: `${SITE}/create` },
    };
    return {
      meta: [
        { title },
        { name: "description", content: description },
        ...(indexable ? [] : [{ name: "robots", content: "noindex, follow" }]),
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { property: "og:locale", content: "el_GR" },
        { property: "og:image", content: OG_IMAGE },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: OG_IMAGE },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(faqLd) },
        { type: "application/ld+json", children: JSON.stringify(serviceLd) },
      ],
    };
  },
  component: LocalVendorLanding,
});

function LocalVendorLanding() {
  const { categorySlug, citySlug } = Route.useParams();
  const cat = getCategory(categorySlug);
  const city = getCity(citySlug);
  const { vendors } = Route.useLoaderData();
  if (!cat || !city) return null;

  const otherCities = SEO_CITIES.filter((c) => c.slug !== city.slug);
  const otherCategories = SEO_CATEGORIES.filter((c) => c.slug !== cat.slug);
  const eventsText = cat.events.slice(0, 3).join(", ").toLowerCase();

  return (
    <PageShell>
      <article className="mx-auto max-w-4xl px-6 py-14 text-foreground md:px-12">
        <nav aria-label="Πλοήγηση" className="text-sm text-muted-foreground">
          <Link to="/ypiresies" className="hover:text-foreground">Υπηρεσίες</Link>
          <span aria-hidden="true"> / </span>
          <span>{cat.plural}</span>
          <span aria-hidden="true"> / </span>
          <span>{city.name}</span>
        </nav>

        <header className="mt-6">
          <p className="eyebrow">{city.region}</p>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">{cat.plural} {city.inLocation}: τι να ξέρετε πριν κλείσετε</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Οργανώνετε {eventsText} {city.inLocation} και ψάχνετε {cat.singular}; {city.hint} Με το Kalesma μαζεύετε τις απαντήσεις των καλεσμένων σε μία λίστα με online RSVP και κρατάτε όλες τις πληροφορίες της εκδήλωσης σε έναν σύνδεσμο.
          </p>
        </header>

        <section className="mt-10 grid gap-5 md:grid-cols-2" aria-label="Επόμενα βήματα">
          <div className="card-elegant flex flex-col p-6">
            <h2 className="font-display text-2xl">Οργανώνετε εκδήλωση {city.inLocation};</h2>
            <p className="mt-3 flex-1 text-sm text-muted-foreground">Φτιάξτε δωρεάν ψηφιακό προσκλητήριο και RSVP σε λίγα λεπτά. Δωρεάν έως 40 καλεσμένους, χωρίς πιστωτική κάρτα.</p>
            <Link to="/create" className="btn-gold mt-5 self-start px-6 py-3">Δημιουργία δωρεάν προσκλητηρίου</Link>
          </div>
          <div className="card-elegant flex flex-col p-6">
            <h2 className="font-display text-2xl">Είστε επαγγελματίας {city.inLocation};</h2>
            <p className="mt-3 flex-1 text-sm text-muted-foreground">Δωρεάν καταχώριση και προβολή στον κατάλογο, χωρίς συνδρομή. Προμήθεια 5% μόνο σε επιβεβαιωμένες κρατήσεις.</p>
            <Link to="/vendor-apply" className="mt-5 self-start rounded-md border px-6 py-3 text-foreground hover:bg-muted">Δωρεάν εγγραφή επαγγελματία</Link>
          </div>
        </section>

        <section className="mt-12" aria-labelledby="directory">
          <h2 id="directory" className="font-display text-3xl">Επαγγελματίες στον κατάλογο</h2>
          {vendors.length > 0 && (
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {vendors.map((v) => (
                <li key={v.name} className="card-elegant p-5">
                  <h3 className="font-display text-xl">{v.name}</h3>
                  {v.description && <p className="mt-2 text-sm text-muted-foreground">{v.description}</p>}
                  {v.priceFrom !== null && <p className="mt-2 text-sm text-foreground">Από {formatEur(v.priceFrom)}</p>}
                  <Link to="/contact" className="mt-3 inline-block text-sm text-gold underline">Ζητήστε προσφορά μέσω Kalesma</Link>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {vendors.length > 0 ? "Οι επαγγελματίες παραπάνω έχουν εγγραφεί και εγκριθεί στον κατάλογο του Kalesma. " : ""}Ο κατάλογος του Kalesma γεμίζει σταδιακά με επαγγελματίες που εγγράφονται οι ίδιοι. Δεν εμφανίζουμε εδώ ενδεικτικά προφίλ σαν να ήταν πραγματικοί επαγγελματίες {city.inLocation}. Δείτε τις διαθέσιμες καταχωρίσεις στον κατάλογο ή ζητήστε από την ομάδα μας να βρει προσφορές για εσάς.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {cat.vendorsCat
              ? <Link to="/vendors" search={{ cat: cat.vendorsCat }} className="btn-gold px-6 py-3">Δείτε τον κατάλογο</Link>
              : <Link to="/vendors" className="btn-gold px-6 py-3">Δείτε τον κατάλογο</Link>}
            <Link to="/contact" className="rounded-md border px-6 py-3 text-foreground hover:bg-muted">Ζητήστε βοήθεια από την ομάδα</Link>
          </div>
        </section>

        <section className="mt-12" aria-labelledby="cost">
          <h2 id="cost" className="font-display text-3xl">Κόστος και οργάνωση {city.inLocation}</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Ενδεικτικά, για {cat.singular} μπορεί να βρείτε περίπου {formatEur(cat.price.min)}–{formatEur(cat.price.max)} ({cat.price.unit}). Είναι εύρος προσανατολισμού και όχι προσφορά: η τελική τιμή εξαρτάται από την ημερομηνία, τον αριθμό καλεσμένων και τον επαγγελματία, γι' αυτό ζητήστε πάντα γραπτή προσφορά.
          </p>
          <ul className="mt-5 space-y-3 text-muted-foreground">
            {cat.tips.map((t) => <li key={t} className="flex gap-3"><span aria-hidden="true" className="text-gold">•</span><span>{t}</span></li>)}
          </ul>
        </section>

        <section className="mt-12" aria-labelledby="faq">
          <h2 id="faq" className="font-display text-3xl">Συχνές ερωτήσεις</h2>
          <div className="mt-6 space-y-3">
            {cat.faqs.map((f) => (
              <details key={f.q} className="card-elegant group p-5">
                <summary className="cursor-pointer list-none font-medium text-foreground">{fillIn(f.q, city)}</summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{fillIn(f.a, city)}</p>
              </details>
            ))}
          </div>
        </section>

        <nav className="mt-14" aria-labelledby="other-cities">
          <h2 id="other-cities" className="font-display text-2xl">{cat.plural} σε άλλες περιοχές</h2>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {otherCities.map((c) => (
              <li key={c.slug}><Link to="/ypiresies/$categorySlug/$citySlug" params={{ categorySlug: cat.slug, citySlug: c.slug }} className="text-gold underline">{c.name}</Link></li>
            ))}
          </ul>
        </nav>

        <nav className="mt-10" aria-labelledby="other-categories">
          <h2 id="other-categories" className="font-display text-2xl">Άλλες υπηρεσίες {city.inLocation}</h2>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {otherCategories.map((c) => (
              <li key={c.slug}><Link to="/ypiresies/$categorySlug/$citySlug" params={{ categorySlug: c.slug, citySlug: city.slug }} className="text-gold underline">{c.plural}</Link></li>
            ))}
          </ul>
        </nav>
      </article>
    </PageShell>
  );
}
