import { LANDING_LINKS } from "@/lib/landing-pages";
import { DESTINATION_LABEL } from "@/lib/destination-weddings";
import { AdvisorWidget } from "@/components/AdvisorWidget";
import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Armchair, BookOpen, Briefcase, Camera, Check, ClipboardList, Globe, Heart, Languages, Landmark, MapPin, Menu, PenLine, Send, UserCheck, CalendarHeart, Star, ShieldCheck, Phone } from "lucide-react";
import { FEATURE_ORDER, FOUNDER_IMAGE, HERO_IMAGES, HOME_V2 } from "@/lib/home-copy";
import { CONTACT } from "@/lib/contact";
const FEATURE_ICONS = { savedate: CalendarHeart, languages: Languages, rsvp: ClipboardList, travel: MapPin, seating: Armchair, photos: Camera, vendors: Landmark } as const;
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getApprovedReviewStats } from "@/lib/reviews.functions";
import { GoogleReviews } from "@/components/GoogleReviews";
import { reviewTrustItem, type ReviewStats } from "@/lib/review-stats";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LegalLine, SocialLinks } from "@/components/site";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LANGS } from "@/lib/i18n";
import { earlyBirdQueryOptions } from "@/lib/early-bird.functions";
import { displayPrice, money, showSpotCounter } from "@/lib/commission";
import { launchCopy } from "@/lib/launch-copy";
import { HomeExtras } from "@/components/HomeExtras";
import { HomeReviews } from "@/components/HomeReviews";
import { GoogleReviewCard } from "@/components/GoogleReviewCard";
import { PlanComparison } from "@/components/PlanComparison";
import { TrustBadges } from "@/components/TrustBadges";
import { FaqSection, faqJsonLd } from "@/components/FaqSection";
import { ContactLinks } from "@/components/ContactLinks";
import DestinationGrid from "@/components/home/DestinationGrid";
import { WeddingMoments } from "@/components/home/WeddingMoments";
import { HomePaymentOptions } from "@/components/home/HomePaymentOptions";
import { BlackFridayBanner } from "@/components/BlackFridayBanner";
import { PlanButton } from "@/components/PlanButton";
import { ChecklistLead, VipConcierge } from "@/components/HomeOffers";
import { WholeWedding } from "@/components/WholeWedding";
import { useI18n, type Lang } from "@/lib/i18n";
import { EMPTY_DRAFT, loadDraft, saveDraft, track } from "@/lib/draft";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [early] = await Promise.all([
      context.queryClient.ensureQueryData(earlyBirdQueryOptions),
      context.queryClient.ensureQueryData(reviewStatsQueryOptions),
    ]);
    return early;
  },
  head: ({ match }) => { const lang = langFromSearch(match.search); const base = seoHead("/", { lang }); return { ...base, scripts: [{ type: "application/ld+json", children: faqJsonLd(lang) }], links: [...(base.links ?? []), { rel: "preload", as: "image", href: HERO_IMAGES.mobile.src, media: "(max-width: 767px)", fetchPriority: "high" }, { rel: "preload", as: "image", href: HERO_IMAGES.desktop.src, media: "(min-width: 768px)", fetchPriority: "high" }] }; },
  component: Index,
});

export const HOME_COPY: Record<Lang, {
  how: string; login: string; title: string; ph: string; cta: string; trust: string; head: string; rsvp: string;
  steps: [string, string][]; demo: string; demoCta: string; pro: string; other: string; stepsTitle: string;
}> = {
  el: {
    how: "Πώς δουλεύει", login: "Σύνδεση", title: "Το προσκλητήριό σας, έτοιμο σε 2 λεπτά", ph: "Μαρία & Νίκος",
    cta: "Δείτε το προσκλητήριό σας", trust: "Χωρίς πιστωτική κάρτα · Δωρεάν έναρξη", head: "Παντρευόμαστε", rsvp: "Θα έρθω",
    stepsTitle: "Πώς δουλεύει",
    steps: [["Φτιάξτε", "Ονόματα, ημερομηνία, χώρος."], ["Στείλτε", "Με ένα link σε WhatsApp ή email."], ["Δείτε ποιος έρχεται", "Οι απαντήσεις έρχονται αυτόματα."]],
    demo: "Δείτε τι βλέπει ο καλεσμένος", demoCta: "Δοκιμάστε το δείγμα RSVP", pro: "Είστε επαγγελματίας;", other: "Άλλη εκδήλωση;",
  },
  en: {
    how: "How it works", login: "Sign in", title: "Your invitation, ready in 2 minutes", ph: "Maria & Nikos",
    cta: "See your invitation", trust: "No credit card · Free to start", head: "We're getting married", rsvp: "I'll be there",
    stepsTitle: "How it works",
    steps: [["Create", "Names, date, venue."], ["Send", "One link via WhatsApp or email."], ["See who's coming", "Replies arrive automatically."]],
    demo: "See what your guests see", demoCta: "Try the sample RSVP", pro: "Are you a professional?", other: "Another event?",
  },
  it: {
    how: "Come funziona", login: "Accedi", title: "Il vostro invito, pronto in 2 minuti", ph: "Maria & Nikos",
    cta: "Guarda la tua partecipazione", trust: "Nessuna carta di credito · Inizio gratuito", head: "Ci sposiamo", rsvp: "Ci sarò",
    stepsTitle: "Come funziona",
    steps: [["Crea", "Nomi, data, luogo."], ["Invia", "Un link su WhatsApp o email."], ["Scopri chi viene", "Le risposte arrivano da sole."]],
    demo: "Guarda cosa vedono gli ospiti", demoCta: "Prova l’RSVP di esempio", pro: "Sei un professionista?", other: "Un altro evento?",
  },
};

const NAV = {
  el: { inv: "Προσκλητήρια", free: "Δωρεάν προσκλητήριο", finalTitle: "Ξεκινήστε το προσκλητήριό σας σήμερα" },
  en: { inv: "Invitations", free: "Free invitation", finalTitle: "Start your invitation today" },
  it: { inv: "Inviti", free: "Invito gratuito", finalTitle: "Iniziate oggi il vostro invito" },
} as const;
const TRUST = {
  el: [["Δωρεάν έως 40 καλεσμένους", "Χωρίς πιστωτική κάρτα"], ["Εγγύηση 14 ημερών", "Επιστροφή χρημάτων στα επί πληρωμή"], ["Ελληνική ομάδα", "Τηλέφωνο και WhatsApp"]],
  en: [["Free up to 40 guests", "No credit card"], ["14-day guarantee", "Refund on paid plans"], ["Greek team", "Phone and WhatsApp"]],
  it: [["Gratis fino a 40 invitati", "Nessuna carta di credito"], ["Garanzia di 14 giorni", "Rimborso sui piani a pagamento"], ["Team greco", "Telefono e WhatsApp"]],
} as const;
const ICONS = [PenLine, Send, UserCheck];
const reviewStatsQueryOptions = queryOptions({
  queryKey: ["approved-site-review-stats"],
  // A failed lookup hides the rating item instead of breaking the homepage.
  queryFn: (): Promise<ReviewStats> => getApprovedReviewStats().catch(() => ({ count: 0, average: 0 })),
  staleTime: 60_000,
});
const EXTRA = {
  el: { names: "Τα ονόματά σας", category: "Ψηφιακά προσκλητήρια", tools: "Όλα τα εργαλεία οργάνωσης", pricing: "Τέλος στα τηλέφωνα και τα χαρτιά. Εφάπαξ πληρωμή, ανά εκδήλωση.", once: "Εφάπαξ, ανά εκδήλωση", basic: "Έως 150 καλεσμένοι · ψηφιακό προσκλητήριο, αυτόματο RSVP & διατροφικές προτιμήσεις", premium: "Η απόλυτη εμπειρία για Destination Weddings & μεγάλες εκδηλώσεις — Απεριόριστοι καλεσμένοι, διαδραστικοί χάρτες & ταξιδιωτικές πληροφορίες", pro: "Είστε επαγγελματίας γάμου;", apply: "Εγγραφείτε εδώ — δωρεάν", events: "Κάθε ξεχωριστή στιγμή", christening: "Βάπτιση", party: "Παιδικό πάρτι", celebration: "Εκδηλώσεις", blog: "Άρθρα & ιδέες", blogSub: "Μικρές ιδέες για τη μεγάλη σας μέρα.", blogCta: "Διαβάστε τα άρθρα", photoAlt: "Στολισμένο τραπέζι γαμήλιας δεξίωσης", early: "Early bird: πρώτα {limit} ζευγάρια" },
  en: { names: "Your names", category: "Digital wedding invitation", tools: "All planning tools", pricing: "No more phone calls and paperwork. One payment, per event.", once: "One payment, per event", basic: "Up to 150 guests · digital invitation, automatic RSVP & dietary preferences", premium: "The ultimate experience for Destination Weddings & large events — Unlimited guests, interactive maps & travel info", pro: "Are you a wedding professional?", apply: "Join here — free", events: "Every special moment", christening: "Christening", party: "Kids’ party", celebration: "Celebrations", blog: "Articles & ideas", blogSub: "Little ideas for your big day.", blogCta: "Read the articles", photoAlt: "Decorated wedding reception table", early: "Early bird: first {limit} couples" },
  it: { names: "I vostri nomi", category: "Invito digitale di matrimonio", tools: "Tutti gli strumenti", pricing: "Basta telefonate e carta. Un solo pagamento, per evento.", once: "Un solo pagamento, per evento", basic: "Fino a 150 invitati · invito digitale, RSVP automatico e preferenze alimentari", premium: "L'esperienza definitiva per Destination Weddings e grandi eventi — Invitati illimitati, mappe interattive e info di viaggio", pro: "Siete professionisti del matrimonio?", apply: "Registratevi qui — gratis", events: "Ogni momento speciale", christening: "Battesimo", party: "Festa per bambini", celebration: "Celebrazioni", blog: "Articoli e idee", blogSub: "Piccole idee per il vostro grande giorno.", blogCta: "Leggete gli articoli", photoAlt: "Tavolo decorato per un ricevimento di matrimonio", early: "Early bird: prime {limit} coppie" },
} as const;

function Index() {
  const { lang, setLang, t } = useI18n();
  const c = HOME_COPY[lang];
  const x = EXTRA[lang];
  const EVENT_CHIPS: { type: string; label: string }[] = [
    { type: "wedding", label: { el: "Γάμος", en: "Wedding", it: "Matrimonio" }[lang] },
    { type: "christening", label: x.christening },
    { type: "kids-party", label: x.party },
  ];
  const h = HOME_V2[lang];
  const launch = launchCopy[lang];
  const { data: early } = useSuspenseQuery(earlyBirdQueryOptions);
  const { data: reviewStats } = useSuspenseQuery(reviewStatsQueryOptions);
  const reviewItem = reviewTrustItem(reviewStats, lang);
  const trustItems = [
    ...(reviewItem ? [{ title: reviewItem[0], sub: reviewItem[1], Icon: Star }] : []),
    ...TRUST[lang].map(([title, sub], i) => ({ title, sub, Icon: [Heart, ShieldCheck, Phone][i]! })),
  ];
  const prices = {
    standard: displayPrice(early.prices, "standard", early.active),
    premium: displayPrice(early.prices, "premium", early.active),
  };
  const navigate = useNavigate();
  const [names, setNames] = useState("");
  const typed = useRef(false);
  useEffect(() => { const d = loadDraft(); if (d?.names) setNames(d.names); }, []);

  const onType = (v: string) => {
    setNames(v);
    if (!typed.current && v.trim()) { typed.current = true; track("typed_names"); }
  };
  const go = () => {
    saveDraft({ ...(loadDraft() ?? EMPTY_DRAFT), names: names.trim() || c.ph });
    track("saw_preview");
    navigate({ to: "/create" });
  };

  return (
    <div className="min-h-svh bg-background text-foreground">
      <BlackFridayBanner />
      <div className="relative isolate overflow-hidden">
      <picture>
        <source media="(max-width: 767px)" srcSet={HERO_IMAGES.mobile.src} width={HERO_IMAGES.mobile.width} height={HERO_IMAGES.mobile.height} />
        <img src={HERO_IMAGES.desktop.src} alt={h.hero.imageAlt} fetchPriority="high" loading="eager" decoding="sync" width={HERO_IMAGES.desktop.width} height={HERO_IMAGES.desktop.height} style={{ "--hero-pos-m": HERO_IMAGES.mobile.position, "--hero-pos-d": HERO_IMAGES.desktop.position } as CSSProperties} className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-[var(--hero-pos-m)] md:object-[var(--hero-pos-d)]" />
      </picture>
      <div className="hero-overlay-side pointer-events-none absolute inset-0 -z-10" />
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 text-hero-foreground">
        <Link to="/" aria-label="Kalesma" className="font-serif text-3xl italic tracking-tight text-gold sm:text-4xl">kalesma</Link>
        <nav className="flex items-center gap-1 text-sm font-medium [&_button]:text-hero-foreground">
          <a href="#tools" className="hidden min-h-12 items-center px-3 lg:flex">{NAV[lang].inv}</a>
          <a href="#pricing" className="hidden min-h-12 items-center px-3 lg:flex">{t.nav.pricing}</a>
          <Link to="/destination-weddings-greece" search={{ lang }} className="hidden min-h-12 items-center px-3 lg:flex">{DESTINATION_LABEL[lang]}</Link>
          <Link to="/vendors" className="hidden min-h-12 items-center px-3 lg:flex">{t.nav.professionals}</Link>
          <Link to="/blog" className="hidden min-h-12 items-center px-3 lg:flex">Blog</Link>
          <Link to="/auth" className="hidden min-h-12 items-center px-2 sm:flex">{c.login}</Link>
          <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="h-12 gap-1 px-2" aria-label={t.nav.language}><Globe /><span className="text-xs font-semibold uppercase">{lang}</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end">{LANGS.map((l) => <DropdownMenuItem key={l.code} onSelect={() => setLang(l.code)} className="min-h-12">{l.label}{lang === l.code && <Check className="ml-auto" />}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
          <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="h-12 w-12 p-0" aria-label={t.nav.menu}><Menu /></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-64">
            <DropdownMenuItem asChild className="min-h-12"><a href="#how">{c.how}</a></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12"><a href="#pricing">{t.nav.pricing}</a></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12"><Link to="/budget">{lang === "en" ? "Budget calculator" : lang === "it" ? "Calcolatore budget" : "Υπολογιστής Budget"}</Link></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12"><a href="#tools">{t.features.eyebrow}</a></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12"><Link to="/vendors">{t.nav.professionals}</Link></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12"><Link to="/destination-weddings-greece" search={{ lang }}>{DESTINATION_LABEL[lang]}</Link></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12"><Link to="/vendor-apply">{launch.join}</Link></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12"><Link to="/events/$type" params={{ type: "christening" }}>{x.christening}</Link></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12"><a href="#events">{x.celebration}</a></DropdownMenuItem>
            {LANDING_LINKS.map((l) => <DropdownMenuItem key={l.to} asChild className="min-h-12"><Link to={l.to}>{l.label}</Link></DropdownMenuItem>)}
            <DropdownMenuItem asChild className="min-h-12"><Link to="/blog">{x.blog}</Link></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12"><Link to="/space">{x.tools}</Link></DropdownMenuItem>
            <DropdownMenuItem asChild className="min-h-12 sm:hidden"><Link to="/auth">{c.login}</Link></DropdownMenuItem>
          </DropdownMenuContent></DropdownMenu>
          <Link to="/create" className="btn-gold ml-1 hidden px-4 py-2.5 text-sm sm:inline-flex">{NAV[lang].free}</Link>
        </nav>
      </header>

        <section className="relative z-10 mx-auto flex max-w-6xl items-center gap-10 px-5 pb-10 pt-2 sm:pb-16 sm:pt-8 md:min-h-[min(620px,calc(100svh-72px))]">
          <div className="max-w-2xl text-hero-foreground">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">{x.category}</p>
            <h1 className="max-w-xl font-display text-[28px] leading-[1.15] sm:text-5xl">{h.hero.title}</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-hero-foreground/90 sm:text-lg">{h.hero.subtitle}</p>
            <ul className="mt-4 space-y-2 text-sm text-hero-foreground/90 sm:text-base">
              {h.hero.bullets.map((b) => <li key={b} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />{b}</li>)}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={x.events}>
              {EVENT_CHIPS.map((chip) => (
                <Link key={chip.type} to="/create" search={{ type: chip.type }} className="rounded-full border border-gold/60 px-4 py-2 text-sm font-medium text-hero-foreground transition hover:bg-gold/20">{chip.label}</Link>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Link to="/create" className="btn-gold px-6 py-3.5 text-center sm:whitespace-nowrap">{h.hero.primary}</Link>
              <Link to="/demo/$slug" params={{ slug: "santorini" }} className="btn-ghost-light px-6 py-3.5 text-center font-semibold sm:whitespace-nowrap">▶ {h.hero.secondary}</Link>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-hero-foreground/80 sm:text-sm">{h.hero.trust}</p>
          </div>
          <div aria-hidden className="ml-auto hidden w-72 shrink-0 rounded-2xl border border-gold/40 bg-background p-8 text-center text-foreground shadow-2xl lg:block">
            <p className="text-[10px] uppercase tracking-[0.3em] text-gold">{c.head}</p>
            <p className="mt-4 font-display text-3xl leading-tight">{c.ph.replace(" & ", " & ")}</p>
            <p className="mt-3 text-xs text-muted-foreground">12.09.2027</p>
            <div className="mx-auto my-4 h-px w-16 bg-gold" />
            <p className="flex items-center justify-center gap-1 text-xs"><MapPin className="h-3 w-3 text-gold" />Santorini</p>
            <div className="mt-6 grid grid-cols-2 gap-2"><span className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">{c.rsvp}</span><span className="rounded-full border px-3 py-2 text-xs text-muted-foreground">{lang === "en" ? "Can't make it" : lang === "it" ? "Non possiamo" : "Δεν μπορούμε"}</span></div>
          </div>
        </section>
      </div>
      <section aria-label="Trust" className="border-b bg-card px-5 py-6">
        <ul className={`mx-auto grid max-w-5xl grid-cols-2 gap-4 text-center text-sm ${trustItems.length === 4 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {trustItems.map(({ title, sub, Icon }) => (
            <li key={title}><Icon className="mx-auto mb-1 h-5 w-5 text-gold" aria-hidden /><p className="font-semibold">{title}</p><p className="text-xs text-muted-foreground">{sub}</p></li>
          ))}
        </ul>
      </section>
      <section aria-label={h.split.label} className="px-5 py-10 sm:py-12">
        <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
          <article className="card-elegant flex flex-col p-6">
            <Heart className="mb-3 h-7 w-7 text-gold" strokeWidth={1.5} aria-hidden />
            <h2 className="font-display text-2xl">{h.split.couples.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{h.split.couples.lead}</p>
            <ul className="mt-4 space-y-1.5 text-sm">
              {h.split.couples.points.map((pt) => <li key={pt} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />{pt}</li>)}
            </ul>
            <Button asChild className="btn-gold mt-6 min-h-12 whitespace-normal"><Link to="/create">{h.split.couples.cta}</Link></Button>
          </article>
          <article className="card-elegant flex flex-col p-6">
            <Briefcase className="mb-3 h-7 w-7 text-gold" strokeWidth={1.5} aria-hidden />
            <h2 className="font-display text-2xl">{h.split.pros.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{h.split.pros.lead}</p>
            <Button asChild className="btn-gold mt-6 min-h-12 whitespace-normal"><Link to="/vendor-apply">{h.split.pros.cta}</Link></Button>
            <p className="mt-5 border-t pt-4 text-sm text-muted-foreground">{h.split.pros.partner}</p>
            <Button asChild variant="link" className="mt-1 h-auto min-h-12 justify-start whitespace-normal px-0"><Link to="/partners">{h.split.pros.partnerCta}<ArrowRight /></Link></Button>
          </article>
        </div>
      </section>
      <WeddingMoments lang={lang} />
      <main>
        <section id="how" className="scroll-mt-4 bg-card px-5 py-12">
          <h2 className="text-center font-display text-3xl">{c.stepsTitle}</h2>
          <ol className="mx-auto mt-10 grid max-w-4xl gap-8 sm:grid-cols-3">
            {c.steps.map(([t, d], i) => {
              const Icon = ICONS[i] ?? PenLine;
              return (
                <li key={t} className="text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-background text-gold"><Icon className="h-6 w-6" /></span>
                  <p className="mt-3 font-display text-xl">{i + 1}. {t}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{d}</p>
                </li>
              );
            })}
          </ol>
          <div id="features" className="mt-6 text-center"><Button asChild variant="link" className="min-h-12 whitespace-normal"><Link to="/space">{x.tools}<ArrowRight /></Link></Button></div>
        </section>

        <WholeWedding />
        <section id="tools" className="scroll-mt-4 border-t px-5 py-14">
          <div className="mx-auto max-w-5xl">
            <p className="text-center text-xs font-medium uppercase tracking-widest text-gold">{t.features.eyebrow}</p>
            <h2 className="mt-2 text-center font-display text-3xl">{h.features.title}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">{h.features.subtitle}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURE_ORDER.map((key) => { const f = h.features.items[key]; const Icon = FEATURE_ICONS[key]; return (
                <div key={key} className="card-elegant flex h-full flex-col p-6">
                  <Icon className="mb-4 h-7 w-7 text-navy" strokeWidth={1.5} aria-hidden />
                  <h3 className="font-display text-lg">{f.t}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
                </div>
              ); })}
            </div>
          </div>
        </section>
        <section id="categories" className="scroll-mt-4 border-t bg-card px-5 py-14">
          <div className="mx-auto max-w-5xl text-center">
            <p className="text-xs font-medium uppercase tracking-widest text-gold">{t.vendors.eyebrow}</p>
            <h2 className="mt-2 font-display text-3xl">{h.vendorsTitle}</h2>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {t.vendors.cats.map((cat) => (
                <Link key={cat} to="/vendors" className="flex min-h-14 items-center justify-center rounded-xl border bg-background px-3 py-3 text-sm font-medium hover:border-gold">{cat}</Link>
              ))}
            </div>
            <Button asChild variant="outline" className="mt-8 min-h-12"><Link to="/vendor-apply">{t.vendors.cta}</Link></Button>
          </div>
        </section>
        <DestinationGrid />
        <HomeExtras lang={lang} />
        <section id="pricing" className="scroll-mt-4 border-y bg-card px-5 py-12">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center font-display text-3xl">{h.pricingTitle}</h2>
            <p className="mt-3 text-center text-sm text-muted-foreground">{x.pricing}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <article className="flex flex-col rounded-lg border p-5"><h3 className="font-display text-2xl">{launch.free.name}</h3><p className="my-3 font-display text-4xl">0€</p><p className="mb-5 text-sm text-muted-foreground">{launch.free.features[0]} · {launch.free.features[1]}</p><Button asChild className="btn-gold mt-auto min-h-12 whitespace-normal"><Link to="/create">{launch.free.cta}</Link></Button></article>
              {t.pricing.plans.map((p, i) => { const plan = i === 0 ? "standard" : "premium"; const amount = prices[plan]; return <article key={plan} className="flex flex-col rounded-lg border p-5"><h3 className="font-display text-2xl">{p.name}</h3><p className="my-3 font-display text-4xl">{money(amount)}</p><p className="mb-5 text-sm text-muted-foreground">{i === 0 ? x.basic : x.premium}</p><PlanButton plan={plan} early={early.active} amount={amount} label={p.cta} className="btn-gold mt-auto flex min-h-12 items-center justify-center px-3 py-3 text-center text-sm" /></article>; })}
            </div>
            <p className="mt-5 text-center text-xs text-muted-foreground">{x.once} · {launch.celebrations}</p>
            <p className="mt-2 text-center text-xs text-muted-foreground">{launch.trust[0]}</p>
            <HomePaymentOptions lang={lang} />
            <PlanComparison lang={lang} />
            <TrustBadges className="mt-6" />
          </div>
        </section>
        <VipConcierge lang={lang} />
        <GoogleReviewCard lang={lang} />
        <HomeReviews lang={lang} extra={
          <div aria-labelledby="founder-title" className="flex w-full flex-col rounded-lg border border-gold/40 bg-secondary p-5 text-center">
            {FOUNDER_IMAGE && <img src={FOUNDER_IMAGE} alt={h.about.imageAlt} loading="lazy" decoding="async" width={160} height={160} className="mx-auto mb-3 h-24 w-24 rounded-full object-cover" />}
            <p className="text-xs font-medium text-gold">{h.about.eyebrow}</p>
            <h2 id="founder-title" className="mt-1 font-display text-2xl">{h.about.title}</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{h.about.text}</p>
            <div className="mt-4 flex flex-col gap-2">
              <Button asChild variant="outline" className="h-auto min-h-12 whitespace-normal"><a href={CONTACT.whatsappHref}>{h.about.whatsapp}</a></Button>
              <Button asChild variant="link" className="h-auto min-h-12 whitespace-normal"><Link to="/about">{h.about.link}<ArrowRight aria-hidden /></Link></Button>
            </div>
          </div>
        } />
        <GoogleReviews lang={lang} />
        <ChecklistLead lang={lang} />
        <FaqSection lang={lang} />
        <section id="professionals" className="px-5 py-14"><div className="mx-auto grid max-w-5xl items-start gap-6 md:grid-cols-2"><div><h2 className="font-display text-3xl">{x.pro}</h2><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{launch.professionalOffer}</p><div className="mt-6 flex flex-wrap gap-3"><Button asChild className="btn-gold min-h-12 whitespace-normal px-6"><Link to="/vendor-apply">{x.apply}</Link></Button><Button asChild variant="outline" className="min-h-12 whitespace-normal"><Link to="/vendors">{launch.browse}<ArrowRight /></Link></Button></div></div><div id="partners-program" className="rounded-2xl border border-gold/40 bg-card p-6"><h2 className="font-display text-2xl">{lang === "en" ? "Become a Kalesma Partner" : lang === "it" ? "Diventa Partner di Kalesma" : "Γίνετε Συνεργάτης του Kalesma"}</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{lang === "en" ? "Earn 20% of the package price (net of VAT) when a couple you refer buys a plan, and 30% of Kalesma's 5% commission on each confirmed booking of a professional you refer. Paid monthly." : lang === "it" ? "Guadagna il 20% del prezzo del pacchetto (IVA esclusa) acquistato da una coppia che segnali e il 30% della commissione del 5% di Kalesma su ogni prenotazione confermata di un professionista che segnali. Pagamento mensile." : "Κερδίστε 20% της τιμής του πακέτου (χωρίς ΦΠΑ) που αγοράζει ένα ζευγάρι που συστήσατε και 30% της προμήθειας 5% του Kalesma σε κάθε επιβεβαιωμένη κράτηση επαγγελματία που συστήσατε. Πληρωμή μία φορά τον μήνα."}</p><Button asChild className="btn-gold mt-5 min-h-12 whitespace-normal px-6"><Link to="/partners">{lang === "en" ? "Learn more & join" : lang === "it" ? "Scopri di più e iscriviti" : "Μάθετε περισσότερα & Εγγραφή"}<ArrowRight /></Link></Button></div></div></section>
        <section id="events" className="border-y bg-card px-5 py-12"><div className="mx-auto max-w-4xl text-center"><h2 className="font-display text-3xl">{x.events}</h2><div className="mt-6 flex flex-wrap justify-center gap-3">{([['christening', x.christening], ['kids-party', x.party], ['celebration', x.celebration]] as const).map(([type, label]) => <Button key={type} asChild variant="outline" className="min-h-12"><Link to="/events/$type" params={{ type }}>{label}<ArrowRight /></Link></Button>)}</div></div></section>
        <section className="px-5 py-12 text-center"><BookOpen className="mx-auto mb-3 h-6 w-6 text-gold" /><h2 className="font-display text-3xl">{x.blog}</h2><p className="mt-3 text-sm text-muted-foreground">{x.blogSub}</p><Button asChild variant="link" className="mt-3 min-h-12"><Link to="/blog">{x.blogCta}<ArrowRight /></Link></Button></section>
      </main>

      <section className="bg-secondary px-5 py-16 text-center">
        <h2 className="font-display text-3xl sm:text-4xl">{NAV[lang].finalTitle}</h2>
        <p className="mt-3 text-sm text-muted-foreground">{h.hero.trust}</p>
        <Link to="/create" className="btn-gold mt-6 inline-flex px-6 py-3.5">{h.hero.primary}</Link>
      </section>
      <footer className="border-t px-5 py-8 text-sm text-muted-foreground">
        <div className="mx-auto grid max-w-5xl gap-8 text-center sm:grid-cols-3 sm:text-left">
          <div>
            <p className="mb-2 font-display text-base text-foreground">{({ el: "Πλατφόρμα", en: "Platform", it: "Piattaforma" } as Record<string, string>)[lang]}</p>
            <a href="#pricing" className="flex min-h-12 items-center justify-center sm:justify-start">{t.nav.pricing}</a>
            <Link to="/vendors" className="flex min-h-12 items-center justify-center sm:justify-start">{c.pro}</Link>
            <Link to="/destination-weddings-greece" search={{ lang }} className="flex min-h-12 items-center justify-center sm:justify-start">{DESTINATION_LABEL[lang]}</Link>
            <Link to="/events/$type" params={{ type: "christening" }} className="flex min-h-12 items-center justify-center sm:justify-start">{c.other}</Link>
          </div>
          <div>
            <p className="mb-2 font-display text-base text-foreground">{({ el: "Πληροφορίες", en: "Information", it: "Informazioni" } as Record<string, string>)[lang]}</p>
            <Link to="/blog" className="flex min-h-12 items-center justify-center sm:justify-start">Blog</Link>
            <Link to="/privacy" className="flex min-h-12 items-center justify-center sm:justify-start">{t.footer.privacy}</Link>
            <Link to="/terms" className="flex min-h-12 items-center justify-center sm:justify-start">{t.footer.terms}</Link>
            <Link to="/refund" className="flex min-h-12 items-center justify-center sm:justify-start">{t.footer.refund}</Link>
          </div>
          <div>
            <p className="mb-2 font-display text-base text-foreground">{({ el: "Επικοινωνία", en: "Contact", it: "Contatti" } as Record<string, string>)[lang]}</p>
            <Link to="/contact" className="flex min-h-12 items-center justify-center sm:justify-start">{t.footer.contact}</Link>
            <ContactLinks lang={lang} className="flex flex-col items-center gap-2 sm:items-start" linkClass="hover:text-foreground" />
            <div className="mt-3 flex justify-center sm:justify-start"><SocialLinks /></div>
          </div>
        </div>
        <div className="mx-auto mt-6 flex max-w-5xl flex-wrap justify-center gap-x-6 gap-y-1 text-xs">
          {LANDING_LINKS.map((l) => <Link key={l.to} to={l.to} className="flex min-h-12 items-center">{l.label}</Link>)}
        </div>
        <TrustBadges compact className="mt-4" />
        <LegalLine className="mt-4 text-center text-xs" />
      </footer>
      <AdvisorWidget />
    </div>
  );
}
