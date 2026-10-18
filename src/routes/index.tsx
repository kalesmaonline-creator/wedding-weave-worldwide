import { PRICES } from "@/lib/commission";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Armchair, Camera, ClipboardList, Landmark, MapPin, Mail, Sparkles, Check } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { Footer, Header, SectionHead } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { earlyBirdQueryOptions } from "@/lib/early-bird.functions";
import { VendorDirectory } from "@/components/VendorDirectory";
import { PlanButton } from "@/components/PlanButton";
import { EVENT_SLUGS } from "@/lib/event-pages";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Kalesma — All-in-one Wedding Platform" },
      { name: "description", content: "Guest lists, RSVPs, WhatsApp invitations, seating plans and photo galleries for your wedding." },
      { property: "og:title", content: "Kalesma — All-in-one Wedding Platform" },
      { property: "og:description", content: "Guest lists, RSVPs, invitations, seating plans and photo galleries in one elegant platform." },
    ],
  }),
  loader: ({ context }) => {
    void context.queryClient.ensureQueryData(earlyBirdQueryOptions);
  },
  component: Index,
});

const featureIcons = [ClipboardList, Mail, Armchair, MapPin, Camera, Landmark];
// Where each feature card leads: live demo, invitations page, sign-up tools, vendor directory.
const featureDests = ["/rsvp/$token", "/digital-invitations", "/auth", "/rsvp/$token", "/auth", "/vendors"] as const;

const counterCopy = {
  el: (taken: number, left: number) => `${taken} ζευγάρια έχουν ήδη επωφεληθεί — Απομένουν ${left} θέσεις με έως 50% έκπτωση!`,
  en: (taken: number, left: number) => `${taken} couples have already benefited — ${left} spots left at up to 50% off!`,
  it: (taken: number, left: number) => `${taken} coppie ne hanno già approfittato — Restano ${left} posti con fino al 50% di sconto!`,
} as const;

const oneOff = { el: "Εφάπαξ χρέωση ανά γάμο", en: "One-off charge per wedding", it: "Pagamento unico per matrimonio" } as const;

function Index() {
  const { t, lang } = useI18n();
  const { data: earlyBird } = useSuspenseQuery(earlyBirdQueryOptions);
  return (
    <div className="bg-background">
      <section className="relative isolate flex min-h-[min(760px,calc(100svh-48px))] items-center justify-center overflow-hidden">
        <img src={hero} alt={t.hero.subtitle} width={1920} height={1280} className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="hero-overlay pointer-events-none absolute inset-0 -z-10" />
        <Header overlay />
        <div className="relative z-10 mx-auto max-w-3xl px-6 pb-14 pt-28 text-center">
          <p className="eyebrow">{t.hero.eyebrow}</p>
          <h1 className="mt-4 font-display text-[32px] leading-[1.15] text-hero-foreground sm:text-5xl md:text-6xl">{t.hero.title}</h1>
          <p className="mt-5 text-base text-hero-foreground/90 md:text-lg">{t.hero.subtitle}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/auth" className="btn-gold px-8 py-4">{t.hero.plan}</Link>
            <Link to="/rsvp/$token" params={{ token: "demo-token" }} className="btn-ghost-light px-8 py-4 font-semibold">▶ {t.hero.demo}</Link>
          </div>
          <p className="mt-4 text-sm text-hero-foreground/80">{t.hero.micro}</p>
        </div>
      </section>

      <section id="features" className="scroll-mt-8 px-6 py-24 md:px-12">
        <SectionHead eyebrow={t.features.eyebrow} title={t.features.title} subtitle={t.features.subtitle} />
        <div className="mx-auto mt-14 grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.items.map((f, i) => {
            const Icon = featureIcons[i % featureIcons.length] ?? ClipboardList;
            const dest = featureDests[i % featureDests.length] ?? "/auth";
            const card = (
              <>
                <Icon className="h-7 w-7 text-navy" strokeWidth={1.5} />
                <h3 className="mt-5 font-display text-xl text-foreground">{f.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm text-gold group-hover:underline">
                  {t.eventTypes.open} <span aria-hidden="true">→</span>
                </span>
              </>
            );
            const cls = "card-elegant group flex h-full flex-col p-6 transition hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]";
            return dest === "/rsvp/$token" ? (
              <Link key={i} to="/rsvp/$token" params={{ token: "demo-token" }} className={cls}>{card}</Link>
            ) : dest === "/digital-invitations" ? (
              <Link key={i} to="/digital-invitations" className={cls}>{card}</Link>
            ) : dest === "/vendors" ? (
              <Link key={i} to="/vendors" className={cls}>{card}</Link>
            ) : (
              <Link key={i} to="/auth" className={cls}>{card}</Link>
            );
          })}
        </div>
      </section>

      <section id="events" className="scroll-mt-8 bg-secondary px-6 py-24 md:px-12">
        <SectionHead eyebrow={t.eventTypes.eyebrow} title={t.eventTypes.title} />
        <div className="mx-auto mt-14 grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.eventTypes.items.map((f, i) => (
            <Link
              key={i}
              to="/events/$type"
              params={{ type: EVENT_SLUGS[i] ?? "wedding" }}
              className="card-elegant group flex h-full flex-col p-6 transition hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
            >
              <h3 className="font-display text-xl text-foreground">{f.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-gold group-hover:underline">
                {t.eventTypes.open} <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="pricing" className="scroll-mt-8 bg-secondary px-6 py-24 md:px-12">
        <SectionHead eyebrow={t.pricing.eyebrow} title={t.pricing.title} />
        <div className="mt-6 flex justify-center">
          {earlyBird.active ? (
            <div className="flex w-full max-w-xl flex-col items-center gap-3 text-center">
              <span className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-muted px-4 py-2 text-sm text-foreground">
                <Sparkles className="h-4 w-4" /> {t.pricing.early}
              </span>
              <p className="font-display text-lg text-foreground" aria-live="polite"><strong className="text-gold">{counterCopy[lang](earlyBird.taken, earlyBird.remaining)}</strong></p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={earlyBird.limit} aria-valuenow={earlyBird.taken}>
                <div className="h-full bg-gold" style={{ width: `${Math.min(100, (earlyBird.taken / earlyBird.limit) * 100)}%` }} />
              </div>
            </div>
          ) : (
            <span className="inline-flex items-center rounded-full bg-muted px-4 py-2 text-sm text-foreground">
              {t.pricing.earlyOver}
            </span>
          )}
        </div>
        <div className="mx-auto mt-14 grid max-w-4xl items-center gap-6 md:grid-cols-2">
          {t.pricing.plans.map((p, i) => {
            const featured = i === 1;
            return (
              <div key={i} className={`card-elegant flex flex-col p-8 ${featured ? "border-2 border-gold md:scale-105" : ""}`}>
                {featured && <span className="mb-3 self-start rounded-full bg-gold/15 px-3 py-1 text-xs font-medium text-gold">{t.pricing.popular}</span>}
                <h3 className="font-display text-2xl text-foreground">{p.name}</h3>
                <p className="mt-2 font-display text-4xl font-semibold text-foreground">{earlyBird.active ? p.price : t.pricing.regularPrices[i] ?? p.price}</p>
                {<p className="mt-1 text-xs font-medium uppercase tracking-[0.15em] text-gold">{oneOff[lang]}</p>}
                <ul className="mt-6 flex-1 space-y-3">
                  {p.f.map((x) => (
                    <li key={x} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /> {x}
                    </li>
                  ))}
                </ul>
                <PlanButton
                  plan={i === 0 ? "standard" : "premium"}
                  early={earlyBird.active}
                  amount={(earlyBird.active ? PRICES.earlyBird : PRICES.regular)[i === 0 ? "standard" : "premium"]}
                  label={p.cta}
                  className={`mt-8 py-3 text-center ${featured ? "btn-gold" : "btn-outline-navy"}`}
                />
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">{earlyBird.active ? t.pricing.note : t.pricing.regularNote}</p>
      </section>

      <section id="vendors" className="scroll-mt-8 px-6 py-24 md:px-12">
        <SectionHead eyebrow={t.vendors.eyebrow} title={t.vendors.title} subtitle={t.vendors.subtitle} />
        <div className="mx-auto mt-12 max-w-7xl"><VendorDirectory /></div>
        <p className="mx-auto mt-10 max-w-2xl rounded-full bg-gold/15 px-6 py-3 text-center text-sm font-semibold text-foreground">{t.pricing.vendorsFree}</p>
        <div className="mt-6 flex justify-center">
          <Link to="/auth" search={{ plan: "professional" }} className="btn-outline-navy px-8 py-3">{t.vendors.cta}</Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
