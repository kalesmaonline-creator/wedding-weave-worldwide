import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Camera, Car, ClipboardCheck, Globe, MapPin, Music, Sparkles, Building2 } from "lucide-react";
import { PageShell } from "@/components/site";
import { EllwedFeature } from "@/components/EllwedFeature";
import { Button } from "@/components/ui/button";
import { useI18n, type Lang } from "@/lib/i18n";
import { seoHead } from "@/lib/seo";
import { destinationCopy, DESTINATION_CATEGORIES, DESTINATION_IMAGE } from "@/lib/destination-weddings";
import { PRINTABLES_TEASER } from "@/lib/printables";
import hero from "@/assets/destination-weddings-greece.jpg";

function destinationHead(lang: Lang) {
  const head = seoHead("/destination-weddings-greece", { lang, image: DESTINATION_IMAGE });
  return { ...head, meta: head.meta.map((meta) => meta.property === "og:image:alt" ? { property: "og:image:alt", content: destinationCopy[lang].alt } : meta) };
}

export const Route = createFileRoute("/destination-weddings-greece")({
  validateSearch: (search: Record<string, unknown>): { lang: Lang } => ({ lang: search["lang"] === "el" || search["lang"] === "it" ? search["lang"] : "en" }),
  head: ({ match }) => destinationHead(match.search.lang),
  component: DestinationWeddingsPage,
});

const BENEFIT_ICONS = [Globe, ClipboardCheck, MapPin, Camera];
const VENDOR_ICONS = { venue: Building2, photo: Camera, car: Car, planner: Sparkles, music: Music };

function DestinationWeddingsPage() {
  const search = Route.useSearch();
  const { lang, setLang } = useI18n();
  const [ready, setReady] = useState(false);
  const activeLang = ready ? lang : search.lang;
  const c = destinationCopy[activeLang];
  useEffect(() => {
    // Run after the shared provider's saved/browser-language initialization.
    const timer = window.setTimeout(() => { setLang(search.lang); setReady(true); }, 0);
    return () => window.clearTimeout(timer);
  }, [search.lang, setLang]);
  useEffect(() => {
    if (!ready) return;
    const head = destinationHead(activeLang);
    for (const meta of head.meta) {
      if (meta.title) document.title = meta.title;
      else if (meta.name || meta.property) {
        const attr = meta.name ? "name" : "property";
        const value = meta.name ?? meta.property;
        document.querySelector(`meta[${attr}="${value}"]`)?.setAttribute("content", meta.content ?? "");
      }
    }
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", head.links[0]?.href ?? "");
  }, [activeLang, ready]);

  return <PageShell>
    <section className="relative isolate flex min-h-[min(660px,78svh)] items-center overflow-hidden">
      <img src={hero} alt={c.alt} width={1536} height={1024} fetchPriority="high" loading="eager" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-navy/60" />
      <div className="mx-auto w-full max-w-7xl px-6 py-12 md:px-12 md:py-20">
        <p className="mb-4 text-sm text-hero-foreground">Kalesma · Greece</p>
        <h1 className="max-w-3xl font-display text-4xl leading-tight text-hero-foreground sm:text-5xl lg:text-6xl">{c.title}</h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-hero-foreground sm:text-lg">{c.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="ghost" className="btn-gold h-auto min-h-12 whitespace-normal px-6 py-3 text-center hover:bg-gold hover:text-gold-foreground"><Link to="/create">{c.create}<ArrowRight /></Link></Button>
          <Button asChild variant="ghost" className="h-auto min-h-12 whitespace-normal border border-hero-foreground px-6 py-3 text-center text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground"><Link to="/vendors">{c.explore}</Link></Button>
        </div>
        <p className="mt-5 text-sm text-hero-foreground">{c.trust}</p>
      </div>
    </section>
    <section className="bg-background px-6 py-14 md:px-12 md:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-3xl font-display text-3xl leading-tight md:text-4xl">{c.benefitsTitle}</h2>
        <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {c.benefits.map((benefit, i) => { const Icon = BENEFIT_ICONS[i] ?? Globe; return <article key={benefit.title} className="border-t pt-6"><Icon className="mb-4 h-7 w-7 text-gold" aria-hidden="true" /><h3 className="font-display text-2xl">{benefit.title}</h3><p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{benefit.text}</p></article>; })}
        </div>
      </div>
    </section>
    <section className="border-y bg-card px-6 py-14 md:px-12 md:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-3xl md:text-4xl">{c.vendorsTitle}</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">{c.vendorsText}</p>
        <nav className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label={c.vendorsTitle}>
          {DESTINATION_CATEGORIES.map((category, i) => { const Icon = VENDOR_ICONS[category.icon]; return <Button key={category.cat} asChild variant="outline" className="h-auto min-h-28 flex-col whitespace-normal p-5 text-center"><Link to="/vendors" search={{ cat: category.cat }}><Icon />{c.categories[i]}<ArrowRight /></Link></Button>; })}
        </nav>
      </div>
    </section>
    <EllwedFeature lang={activeLang} />
    <section className="px-6 py-16 text-center md:px-12">
      <h2 className="mx-auto max-w-3xl font-display text-3xl md:text-4xl">{c.closing}</h2>
      <Button asChild variant="ghost" className="btn-gold mt-7 h-auto min-h-12 whitespace-normal px-6 py-3 hover:bg-gold hover:text-gold-foreground"><Link to="/create">{c.create}<ArrowRight /></Link></Button>
      <p className="mt-6 text-sm"><Link to="/printables" className="font-medium text-gold hover:underline">{PRINTABLES_TEASER[activeLang]}</Link></p>
    </section>
  </PageShell>;
}