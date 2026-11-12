import { LANDING_LINKS } from "@/lib/landing-pages";
import { DESTINATION_LABEL } from "@/lib/destination-weddings";
import { AdvisorWidget } from "@/components/AdvisorWidget";
import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Armchair, BookOpen, Camera, Check, ClipboardList, Globe, Landmark, Mail, MapPin, Menu, PenLine, Send, UserCheck } from "lucide-react";
const TOOL_ICONS = [ClipboardList, Mail, Armchair, MapPin, Camera, Landmark];
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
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
import { TrustBadges } from "@/components/TrustBadges";
import { FaqSection } from "@/components/FaqSection";
import { ContactLinks } from "@/components/ContactLinks";
import DestinationGrid from "@/components/home/DestinationGrid";
import { PlanButton } from "@/components/PlanButton";
import { ChecklistLead, VipConcierge } from "@/components/HomeOffers";
import hero from "@/assets/hero.webp";
import heroSm from "@/assets/hero-768.webp";
import { PhonePreview } from "@/components/PhonePreview";
import { useI18n, type Lang } from "@/lib/i18n";
import { EMPTY_DRAFT, loadDraft, saveDraft, track } from "@/lib/draft";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(earlyBirdQueryOptions),
  head: ({ match }) => seoHead("/", { lang: langFromSearch(match.search) }),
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

const HERO_CHIPS = [
  { to: "/psifiakes-prosklisis-gamou", label: { el: "Γάμος", en: "Wedding", it: "Matrimonio" } },
  { to: "/psifiakes-prosklisis-vaptisis", label: { el: "Βάπτιση", en: "Christening", it: "Battesimo" } },
  { to: "/psifiakes-prosklisis-paidiko-party", label: { el: "Παιδικό πάρτι", en: "Kids' party", it: "Festa bambini" } },
  { to: "/events/celebration" as "/psifiakes-prosklisis-gamou", label: { el: "Εκδήλωση", en: "Event", it: "Evento" } },
] as const;
const CHIPS_LABEL = { el: "Τύποι εκδήλωσης", en: "Event types", it: "Tipi di evento" } as const;

const ICONS = [PenLine, Send, UserCheck];
const EXTRA = {
  el: { names: "Τα ονόματά σας", category: "Ψηφιακό προσκλητήριο γάμου", tools: "Όλα τα εργαλεία οργάνωσης", pricing: "Τέλος στα τηλέφωνα και τα χαρτιά. Εφάπαξ πληρωμή, ανά εκδήλωση.", once: "Εφάπαξ, ανά εκδήλωση", basic: "Έως 150 καλεσμένοι · ψηφιακό προσκλητήριο, αυτόματο RSVP & διατροφικές προτιμήσεις", premium: "Η απόλυτη εμπειρία για Destination Weddings & μεγάλες εκδηλώσεις — Απεριόριστοι καλεσμένοι, διαδραστικοί χάρτες & ταξιδιωτικές πληροφορίες", pro: "Είστε επαγγελματίας γάμου;", apply: "Εγγραφείτε εδώ — δωρεάν", events: "Κάθε ξεχωριστή στιγμή", christening: "Βάπτιση", party: "Παιδικό πάρτι", celebration: "Εκδηλώσεις", blog: "Άρθρα & ιδέες", blogSub: "Μικρές ιδέες για τη μεγάλη σας μέρα.", blogCta: "Διαβάστε τα άρθρα", photoAlt: "Στολισμένο τραπέζι γαμήλιας δεξίωσης", early: "Early bird: πρώτα {limit} ζευγάρια" },
  en: { names: "Your names", category: "Digital wedding invitation", tools: "All planning tools", pricing: "No more phone calls and paperwork. One payment, per event.", once: "One payment, per event", basic: "Up to 150 guests · digital invitation, automatic RSVP & dietary preferences", premium: "The ultimate experience for Destination Weddings & large events — Unlimited guests, interactive maps & travel info", pro: "Are you a wedding professional?", apply: "Join here — free", events: "Every special moment", christening: "Christening", party: "Kids’ party", celebration: "Celebrations", blog: "Articles & ideas", blogSub: "Little ideas for your big day.", blogCta: "Read the articles", photoAlt: "Decorated wedding reception table", early: "Early bird: first {limit} couples" },
  it: { names: "I vostri nomi", category: "Invito digitale di matrimonio", tools: "Tutti gli strumenti", pricing: "Basta telefonate e carta. Un solo pagamento, per evento.", once: "Un solo pagamento, per evento", basic: "Fino a 150 invitati · invito digitale, RSVP automatico e preferenze alimentari", premium: "L'esperienza definitiva per Destination Weddings e grandi eventi — Invitati illimitati, mappe interattive e info di viaggio", pro: "Siete professionisti del matrimonio?", apply: "Registratevi qui — gratis", events: "Ogni momento speciale", christening: "Battesimo", party: "Festa per bambini", celebration: "Celebrazioni", blog: "Articoli e idee", blogSub: "Piccole idee per il vostro grande giorno.", blogCta: "Leggete gli articoli", photoAlt: "Tavolo decorato per un ricevimento di matrimonio", early: "Early bird: prime {limit} coppie" },
} as const;

function Index() {
  const { lang, setLang, t } = useI18n();
  const c = HOME_COPY[lang];
  const x = EXTRA[lang];
  const launch = launchCopy[lang];
  const { data: early } = useSuspenseQuery(earlyBirdQueryOptions);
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
      <Link to="/partners" className="block bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground">
        {lang === "en" ? "★ Content creators wanted: 20% commission · 15% off for your followers · a free Premium gift → Join" : lang === "it" ? "★ Cerchiamo content creator: 20% di commissione · 15% di sconto per i tuoi follower · un Premium in regalo → Partecipa" : "★ Ψάχνουμε content creators: 20% προμήθεια · 15% έκπτωση στους ακολούθους σου · δώρο ένα Premium → Γίνε creator"}
      </Link>
      <a href="#pricing" className="block border-b border-border bg-secondary px-4 py-2 text-center text-sm font-medium text-secondary-foreground">
        {lang === "en" ? "★ Founding 30: free Premium with code VIP30 · Your opinion matters — leave us a review" : lang === "it" ? "★ I primi 30: Premium gratis con il codice VIP30 · La vostra opinione conta — lasciateci una recensione" : "★ Οι πρώτοι 30: δωρεάν Premium με τον κωδικό VIP30 · Η γνώμη σας μετράει — αφήστε μας κριτική"}
      </a>
      <div className="relative isolate overflow-hidden">
      <img src={hero} srcSet={`${heroSm} 768w, ${hero} 1440w`} sizes="100vw" alt={x.photoAlt} fetchPriority="high" loading="eager" width={1440} height={883} className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-center" />
      <div className="hero-overlay pointer-events-none absolute inset-0 -z-10" />
      <header className="relative z-20 mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 text-hero-foreground">
        <Link to="/" aria-label="Kalesma" className="font-serif text-3xl italic tracking-tight text-gold sm:text-4xl">kalesma</Link>
        <nav className="flex items-center gap-1 text-sm font-medium [&_button]:text-hero-foreground">
          <a href="#how" className="hidden min-h-12 items-center px-3 sm:flex">{c.how}</a>
          <Link to="/auth" className="flex min-h-12 items-center px-2">{c.login}</Link>
          <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="h-12 w-12 p-0" aria-label={t.nav.language}><Globe /></Button></DropdownMenuTrigger><DropdownMenuContent align="end">{LANGS.map((l) => <DropdownMenuItem key={l.code} onSelect={() => setLang(l.code)} className="min-h-12">{l.label}{lang === l.code && <Check className="ml-auto" />}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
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
          </DropdownMenuContent></DropdownMenu>
        </nav>
      </header>

        <section className="relative z-10 mx-auto flex min-h-[min(680px,calc(100svh-72px))] max-w-3xl flex-col items-center justify-center px-6 pb-14 pt-10 text-center">
          <h1 className="font-display text-[32px] leading-[1.15] text-hero-foreground sm:text-5xl md:text-6xl">Destination Wedding</h1>
          <p className="mt-3 text-base font-light tracking-widest text-hero-foreground/80 sm:text-lg">Γάμος · Βάπτιση · Εκδήλωση</p>
          <p className="mx-auto mt-4 max-w-xl text-base text-hero-foreground/90 md:text-lg">{t.hero.subtitle}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/create" className="btn-gold px-8 py-4">{t.hero.plan}</Link>
            <Link to="/demo" className="btn-ghost-light px-8 py-4 font-semibold">▶ {t.hero.demo}</Link>
          </div>
          <p className="mt-4 text-sm text-hero-foreground/80">{t.hero.micro}</p>
          <nav aria-label={CHIPS_LABEL[lang]} className="mt-6 flex flex-wrap justify-center gap-2">
            {HERO_CHIPS.map((c) => <Link key={c.to} to={c.to} className="rounded-full border border-hero-foreground/50 px-4 py-2 text-sm text-hero-foreground hover:border-gold hover:text-gold">{c.label[lang]}</Link>)}
          </nav>
        </section>
      </div>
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

        <section id="tools" className="scroll-mt-4 border-t px-5 py-14">
          <div className="mx-auto max-w-5xl">
            <p className="text-center text-xs font-medium uppercase tracking-widest text-gold">{t.features.eyebrow}</p>
            <h2 className="mt-2 text-center font-display text-3xl">{t.features.title}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">{t.features.subtitle}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {t.features.items.map((f, i) => { const Icon = TOOL_ICONS[i % TOOL_ICONS.length] ?? ClipboardList; return (
                <div key={f.t} className="card-elegant flex h-full flex-col p-6 transition hover:-translate-y-1">
                  <Icon className="mb-4 h-7 w-7 text-navy" strokeWidth={1.5} />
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
            <h2 className="mt-2 font-display text-3xl">{t.vendors.title}</h2>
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
            <h2 className="text-center font-display text-3xl">{launch.pricingTitle}</h2>
            <p className="mt-3 text-center text-sm text-muted-foreground">{x.pricing}</p>
            {early.active && <p className="mt-3 text-center text-sm text-gold">{x.early.replace("{limit}", String(early.limit))}{showSpotCounter(early.taken) ? ` · ${Math.min(early.taken, early.limit)} / ${early.limit}` : ""}</p>}
            {!early.active && <p className="mt-1 text-center text-xs text-muted-foreground">{t.pricing.earlyOver}</p>}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <article className="flex flex-col rounded-lg border p-5"><h3 className="font-display text-2xl">{launch.free.name}</h3><p className="my-3 font-display text-4xl">0€</p><p className="mb-5 text-sm text-muted-foreground">{launch.free.features[0]} · {launch.free.features[1]}</p><Button asChild className="btn-gold mt-auto min-h-12 whitespace-normal"><Link to="/create">{launch.free.cta}</Link></Button></article>
              {t.pricing.plans.map((p, i) => { const plan = i === 0 ? "standard" : "premium"; const amount = prices[plan]; return <article key={plan} className="flex flex-col rounded-lg border p-5"><h3 className="font-display text-2xl">{p.name}</h3><p className="my-3 font-display text-4xl">{money(amount)}{early.active && <span className="ml-2 align-middle text-lg font-normal text-muted-foreground line-through">{money(early.prices[plan].regular)}</span>}</p><p className="mb-5 text-sm text-muted-foreground">{i === 0 ? x.basic : x.premium}</p><PlanButton plan={plan} early={early.active} amount={amount} label={p.cta} className="btn-gold mt-auto flex min-h-12 items-center justify-center px-3 py-3 text-center text-sm" /></article>; })}
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              {(early.active ? t.pricing.note : t.pricing.regularNote)
                .replace("{limit}", String(early.limit))
                .replace("{standard}", String(early.prices.standard.regular))
                .replace("{premium}", String(early.prices.premium.regular))}
            </p>
            <p className="mt-5 text-center text-xs text-muted-foreground">{x.once} · {launch.celebrations}</p>
            <p className="mt-2 text-center text-xs text-muted-foreground">{launch.trust[0]}</p>
            <TrustBadges className="mt-6" />
          </div>
        </section>
        <VipConcierge lang={lang} />
        <GoogleReviewCard lang={lang} />
        <HomeReviews lang={lang} />
        <ChecklistLead lang={lang} />
        <FaqSection lang={lang} />
        <section id="professionals" className="px-5 py-12"><div className="mx-auto max-w-3xl text-center"><h2 className="font-display text-3xl">{x.pro}</h2><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{launch.professionalOffer}</p><div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild className="btn-gold min-h-12 whitespace-normal px-6"><Link to="/vendor-apply">{x.apply}</Link></Button><Button asChild variant="outline" className="min-h-12 whitespace-normal"><Link to="/vendors">{launch.browse}<ArrowRight /></Link></Button></div></div></section>
        <section id="partners-program" className="px-5 pb-12"><div className="mx-auto max-w-3xl rounded-2xl border border-gold/40 bg-card p-6 text-center"><h2 className="font-display text-2xl">{lang === "en" ? "Become a Kalesma Partner" : lang === "it" ? "Diventa Partner di Kalesma" : "Γίνετε Συνεργάτης του Kalesma"}</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{lang === "en" ? "Earn 30% by referring wedding professionals and 20% by referring couples, paid monthly." : lang === "it" ? "Guadagna il 30% segnalando professionisti e il 20% segnalando coppie, con pagamento mensile." : "Κερδίστε 30% συστήνοντας επαγγελματίες και 20% συστήνοντας ζευγάρια, με πληρωμή μία φορά τον μήνα."}</p><Button asChild className="btn-gold mt-5 min-h-12 whitespace-normal px-6"><Link to="/partners">{lang === "en" ? "Learn more & join" : lang === "it" ? "Scopri di più e iscriviti" : "Μάθετε περισσότερα & Εγγραφή"}<ArrowRight /></Link></Button></div></section>
        <section id="events" className="border-y bg-card px-5 py-12"><div className="mx-auto max-w-4xl text-center"><h2 className="font-display text-3xl">{x.events}</h2><div className="mt-6 flex flex-wrap justify-center gap-3">{([['christening', x.christening], ['kids-party', x.party], ['celebration', x.celebration]] as const).map(([type, label]) => <Button key={type} asChild variant="outline" className="min-h-12"><Link to="/events/$type" params={{ type }}>{label}<ArrowRight /></Link></Button>)}</div></div></section>
        <section className="px-5 py-12 text-center"><BookOpen className="mx-auto mb-3 h-6 w-6 text-gold" /><h2 className="font-display text-3xl">{x.blog}</h2><p className="mt-3 text-sm text-muted-foreground">{x.blogSub}</p><Button asChild variant="link" className="mt-3 min-h-12"><Link to="/blog">{x.blogCta}<ArrowRight /></Link></Button></section>
      </main>

      <footer className="border-t px-5 py-8 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Link to="/vendors" className="flex min-h-12 items-center">{c.pro}</Link>
          <Link to="/destination-weddings-greece" search={{ lang }} className="flex min-h-12 items-center">{DESTINATION_LABEL[lang]}</Link>
          <Link to="/events/$type" params={{ type: "christening" }} className="flex min-h-12 items-center">{c.other}</Link>
          {LANDING_LINKS.map((l) => <Link key={l.to} to={l.to} className="flex min-h-12 items-center">{l.label}</Link>)}
          <Link to="/privacy" className="flex min-h-12 items-center">{t.footer.privacy}</Link>
          <Link to="/terms" className="flex min-h-12 items-center">{t.footer.terms}</Link>
          <Link to="/refund" className="flex min-h-12 items-center">{t.footer.refund}</Link>
          <Link to="/contact" className="flex min-h-12 items-center">{t.footer.contact}</Link>
          <SocialLinks />
        </div>
        <ContactLinks lang={lang} className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2" linkClass="hover:text-foreground" />
        <TrustBadges compact className="mt-4" />
        <LegalLine className="mt-4 text-center text-xs" />
      </footer>
      <AdvisorWidget />
    </div>
  );
}
