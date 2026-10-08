import { createFileRoute, Link } from "@tanstack/react-router";
import { Armchair, Camera, ClipboardList, Landmark, MapPin, Mail, Sparkles, Check, Music, UtensilsCrossed, Building2, Aperture } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { Footer, Header, SectionHead } from "@/components/site";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Kalesma — All-in-one Wedding Platform" },
      { name: "description", content: "Guest lists, RSVPs, Viber & SMS invitations, seating plans and photo galleries for your wedding." },
      { property: "og:title", content: "Kalesma — All-in-one Wedding Platform" },
      { property: "og:description", content: "Guest lists, RSVPs, invitations, seating plans and photo galleries in one elegant platform." },
    ],
  }),
  component: Index,
});

const featureIcons = [ClipboardList, Mail, Armchair, MapPin, Camera, Landmark];
const vendorIcons = [Building2, Music, UtensilsCrossed, Aperture];

function Index() {
  const { t } = useI18n();
  return (
    <div className="bg-background">
      <section className="relative isolate flex min-h-screen items-center justify-center overflow-hidden">
        <img src={hero} alt="" width={1920} height={1280} className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="hero-overlay pointer-events-none absolute inset-0 -z-10" />
        <Header overlay />
        <div className="relative z-10 mx-auto max-w-3xl px-6 pt-32 text-center">
          <p className="eyebrow tracking-[0.4em]">{t.hero.eyebrow}</p>
          <h1 className="mt-4 font-display text-6xl text-hero-foreground md:text-7xl">Kalesma</h1>
          <p className="mt-6 text-lg text-hero-foreground/90 md:text-xl">{t.hero.subtitle}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/auth" className="btn-gold px-8 py-4">{t.hero.plan}</Link>
            <Link to="/rsvp/$token" params={{ token: "demo-token" }} className="btn-ghost-light px-8 py-4">{t.hero.demo}</Link>
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-8 px-6 py-24 md:px-12">
        <SectionHead eyebrow={t.features.eyebrow} title={t.features.title} subtitle={t.features.subtitle} />
        <div className="mx-auto mt-14 grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.items.map((f, i) => {
            const Icon = featureIcons[i % featureIcons.length]!;
            return (
              <article key={i} className="card-elegant p-6">
                <Icon className="h-7 w-7 text-navy" strokeWidth={1.5} />
                <h3 className="mt-5 font-display text-xl text-foreground">{f.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="pricing" className="scroll-mt-8 bg-secondary px-6 py-24 md:px-12">
        <SectionHead eyebrow={t.pricing.eyebrow} title={t.pricing.title} />
        <div className="mt-6 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm text-foreground">
            <Sparkles className="h-4 w-4" /> {t.pricing.early}
          </span>
        </div>
        <div className="mx-auto mt-14 grid max-w-5xl items-center gap-6 md:grid-cols-3">
          {t.pricing.plans.map((p, i) => {
            const featured = i === 1;
            return (
              <div key={i} className={`card-elegant flex flex-col p-8 ${featured ? "border-2 border-gold md:scale-105" : ""}`}>
                {featured && <span className="mb-3 self-start rounded-full bg-gold/15 px-3 py-1 text-xs font-medium text-gold">{t.pricing.popular}</span>}
                <h3 className="font-display text-2xl text-foreground">{p.name}</h3>
                <p className="mt-2 font-display text-4xl font-semibold text-foreground">{p.price}</p>
                <ul className="mt-6 flex-1 space-y-3">
                  {p.f.map((x) => (
                    <li key={x} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /> {x}
                    </li>
                  ))}
                </ul>
                <Link to="/auth" search={{ plan: ["free", "standard", "premium"][i] ?? "free" }} className={`mt-8 py-3 text-center ${featured ? "btn-gold" : "btn-outline-navy"}`}>
                  {p.cta}
                </Link>
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">{t.pricing.note}</p>
      </section>

      <section id="vendors" className="scroll-mt-8 px-6 py-24 md:px-12">
        <SectionHead eyebrow={t.vendors.eyebrow} title={t.vendors.title} subtitle={t.vendors.subtitle} />
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-4">
          {t.vendors.cats.map((c, i) => {
            const Icon = vendorIcons[i % vendorIcons.length]!;
            return (
              <div key={c} className="card-elegant flex flex-col items-center gap-3 p-6 text-center">
                <Icon className="h-7 w-7 text-gold" strokeWidth={1.5} />
                <span className="text-sm text-foreground">{c}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-10 flex justify-center">
          <Link to="/auth" search={{ plan: "professional" }} className="btn-outline-navy px-8 py-3">{t.vendors.cta}</Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
