import { PRINTABLES_LABEL } from "@/lib/printables";
import { LANDING_LINKS, landingLinkLabel } from "@/lib/landing-pages";
import { Link, useRouterState } from "@tanstack/react-router";
import { Check, ChevronDown, Globe, Heart, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { LANGS, useI18n } from "@/lib/i18n";
import { useIsAdmin, useSession } from "@/lib/auth";
import { EVENT_PAGES, EVENT_SLUGS, EVENTS_LABEL } from "@/lib/event-pages";
import { BLOG_LABEL } from "@/lib/blog-data";
import { TrustBadges } from "@/components/TrustBadges";
import { ContactLinks } from "@/components/ContactLinks";
import { DESTINATION_LABEL } from "@/lib/destination-weddings";
import { BlackFridayBanner } from "@/components/BlackFridayBanner";

const PARTNERS_LABEL = { el: "Πρόγραμμα συνεργατών", en: "Partner programme", it: "Programma partner" } as const;
const FOR_PROS_LABEL = { el: "Για επαγγελματίες", en: "For professionals", it: "Per i professionisti" } as const;
const SERVICES_LABEL = { el: "Υπηρεσίες ανά περιοχή", en: "Services by area", it: "Servizi per zona" } as const;
const ABOUT_LABEL = { el: "Ποιοι είμαστε", en: "About us", it: "Chi siamo" } as const;
const REVIEW_LABEL = { el: "Αφήστε την κριτική σας", en: "Leave a review", it: "Lascia una recensione" } as const;

export function Logo({ light = false, tagline = true }: { light?: boolean; tagline?: boolean }) {
  const { t } = useI18n();
  return (
    <Link to="/" className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-gold text-gold-foreground shadow-soft">
        <Heart className="h-5 w-5 fill-current" />
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-xl ${light ? "text-hero-foreground" : "text-foreground"}`}>Kalesma</span>
        {tagline && <span className={`block text-xs ${light ? "text-hero-foreground/80" : "text-muted-foreground"}`}>{t.brand.tagline}</span>}
      </span>
    </Link>
  );
}

/** Closes an open popover when the user clicks outside it or presses Escape. */
function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [ref, open, close]);
}

export function LanguageSwitcher({ light = false }: { light?: boolean }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];
  useDismiss(ref, open, close);

  return (
    <div ref={ref} className="relative z-50">
      <button
        type="button"
        aria-label={t.nav.language}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${light ? "text-hero-foreground hover:bg-hero-foreground/10" : "text-foreground hover:bg-muted"}`}
      >
        <Globe className="h-4 w-4" />
        {current.short}
      </button>
      {open && (
        <ul role="menu" className="absolute right-0 mt-2 w-44 overflow-hidden rounded-lg border bg-popover py-1 text-popover-foreground shadow-elegant">
          {LANGS.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                role="menuitem"
                onClick={() => { setLang(l.code); setOpen(false); }}
                className="flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-muted"
              >
                <span>{l.label}</span>
                {l.code === lang && <Check className="h-4 w-4 text-gold" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Desktop dropdown with every signed-in section, so the bar never overflows. */
function AccountMenu({ light = false }: { light?: boolean }) {
  const { t } = useI18n();
  const { session } = useSession();
  const isAdmin = useIsAdmin(session?.user.id);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useDismiss(ref, open, close);
  if (!session) return null;

  const item = "flex w-full items-center px-4 py-2 text-left text-sm hover:bg-muted";
  return (
    <div ref={ref} className="relative hidden md:block">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${light ? "text-hero-foreground hover:bg-hero-foreground/10" : "text-foreground hover:bg-muted"}`}
      >
        {t.auth.account}
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open && (
        <ul role="menu" className="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border bg-popover py-1 text-popover-foreground shadow-elegant">
          <li><Link role="menuitem" to="/space" onClick={close} className={`${item} font-medium`}>Kalesma ✦</Link></li>
          <li><Link role="menuitem" to="/account" onClick={close} className={item}>{t.nav.account}</Link></li>
          <li><Link role="menuitem" to="/requests" onClick={close} className={item}>{t.nav.requests}</Link></li>
          <li><Link role="menuitem" to="/guests" onClick={close} className={item}>{t.nav.guests}</Link></li>
          <li><Link role="menuitem" to="/day" onClick={close} className={item}>{t.nav.day}</Link></li>
          <li><Link role="menuitem" to="/invitation" onClick={close} className={item}>{t.nav.invitation}</Link></li>
          <li><Link role="menuitem" to="/planner" onClick={close} className={item}>{t.nav.aiPlanner}</Link></li>
          <li><Link role="menuitem" to="/vendor" onClick={close} className={item}>{t.nav.vendorPortal}</Link></li>
          {isAdmin && <li><Link role="menuitem" to="/admin" onClick={close} className={`${item} font-medium text-gold`}>{t.nav.admin}</Link></li>}
        </ul>
      )}
    </div>
  );
}

function EventsMenu({ className }: { className: string }) {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const href = useRouterState({ select: (s) => s.location.href });
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  useEffect(() => { setOpen(false); }, [href]);
  return (
    <div ref={ref} className="relative hidden md:block">
      <button type="button" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((o) => !o)} className={`flex items-center gap-1 text-sm ${className}`}>
        {EVENTS_LABEL[lang]} <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open && (
        <ul role="menu" className="absolute left-0 top-full z-50 mt-2 min-w-48 rounded-md border bg-card p-1 shadow-elegant">
          {EVENT_SLUGS.map((s) => (
            <li key={s}><Link role="menuitem" to="/events/$type" params={{ type: s }} className="block rounded px-3 py-2 text-sm text-foreground hover:bg-muted">{EVENT_PAGES[s].title[lang]}</Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Header({ overlay = false }: { overlay?: boolean }) {
  const { t, lang, setLang } = useI18n();
  const { session } = useSession();
  const isAdmin = useIsAdmin(session?.user.id);
  const [open, setOpen] = useState(false);
  const headRef = useRef<HTMLElement>(null);
  const close = () => setOpen(false);
  const href = useRouterState({ select: (s) => s.location.href });
  useDismiss(headRef, open, close);
  useEffect(() => { setOpen(false); }, [href]);

  const subtle = overlay ? "text-hero-foreground/90 hover:text-hero-foreground" : "text-muted-foreground hover:text-foreground";
  const row = "block rounded-md px-3 py-2.5 text-base font-medium text-foreground hover:bg-muted";

  return (
    <header ref={headRef} className={`${overlay ? "absolute inset-x-0 top-0" : "relative border-b bg-card"} z-40`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-5 md:px-12">
        <Logo light={overlay} />
        <nav className="flex items-center gap-1 md:gap-4" aria-label={t.nav.menu}>
          <EventsMenu className={subtle} />
          <Link to="/" hash="pricing" className={`hidden text-sm md:block ${subtle}`}>{t.nav.pricing}</Link>
          <Link to="/vendors" className={`hidden text-sm md:block ${subtle}`}>{t.nav.professionals}</Link>
          <Link to="/destination-weddings-greece" search={{ lang }} className={`hidden text-sm lg:block ${subtle}`}>{DESTINATION_LABEL[lang]}</Link>
          <Link to="/blog" className={`hidden text-sm md:block ${subtle}`}>{BLOG_LABEL[lang]}</Link>
          {isAdmin && <Link to="/admin" className="hidden text-sm font-medium text-gold md:block">{t.nav.admin}</Link>}
          <AccountMenu light={overlay} />
          <LanguageSwitcher light={overlay} />
          {!session && <Link to="/auth" className={`hidden text-sm md:block ${subtle}`}>{t.auth.signIn}</Link>}
          <Link to={session ? "/auth" : "/create"} className="btn-gold px-4 py-2.5 text-sm">{session ? t.auth.account : t.nav.getStarted}</Link>
          <button
            type="button"
            aria-label={open ? t.nav.close : t.nav.menu}
            aria-expanded={open}
            aria-controls="kalesma-mobile-menu"
            onClick={() => setOpen((o) => !o)}
            className={`rounded-md p-2 md:hidden ${overlay ? "text-hero-foreground hover:bg-hero-foreground/10" : "text-foreground hover:bg-muted"}`}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </div>

      <nav className="hidden border-t px-6 py-2 text-center md:block lg:hidden" aria-label={DESTINATION_LABEL[lang]}>
        <Link to="/destination-weddings-greece" search={{ lang }} className={`text-sm ${subtle}`}>{DESTINATION_LABEL[lang]}</Link>
      </nav>
      {open && (
        <div id="kalesma-mobile-menu" className="border-t bg-card px-6 pb-8 pt-4 shadow-elegant md:hidden">
          <nav className="flex flex-col" aria-label={t.nav.menu}>
            {isAdmin && <Link to="/admin" onClick={close} className="btn-gold mb-3 block rounded-md px-4 py-3 text-center text-sm font-semibold">{t.nav.admin}</Link>}
            <p className="px-3 pb-1 font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">{EVENTS_LABEL[lang]}</p>
            {EVENT_SLUGS.map((s) => (
              <Link key={s} to="/events/$type" params={{ type: s }} onClick={close} className={row}>{EVENT_PAGES[s].title[lang]}</Link>
            ))}
            <span className="my-3 h-px bg-border" />
            <p className="px-3 pb-1 font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.footer.platform}</p>
            <Link to="/" hash="features" onClick={close} className={row}>{t.nav.features}</Link>
            <Link to="/" hash="pricing" onClick={close} className={row}>{t.nav.pricing}</Link>
            <Link to="/vendors" onClick={close} className={row}>{t.nav.professionals}</Link>
            <Link to="/destination-weddings-greece" search={{ lang }} onClick={close} className={row}>{DESTINATION_LABEL[lang]}</Link>
            <Link to="/blog" onClick={close} className={row}>{BLOG_LABEL[lang]}</Link>
            <Link to="/about" onClick={close} className={row}>{ABOUT_LABEL[lang]}</Link>
            <Link to="/reviews" onClick={close} className={row}>{REVIEW_LABEL[lang]}</Link>

            {session && (
              <>
                <span className="my-3 h-px bg-border" />
                <p className="px-3 pb-1 font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.auth.account}</p>
                <Link to="/account" onClick={close} className={row}>{t.nav.account}</Link>
                <Link to="/requests" onClick={close} className={row}>{t.nav.requests}</Link>
                <Link to="/guests" onClick={close} className={row}>{t.nav.guests}</Link>
                <Link to="/day" onClick={close} className={row}>{t.nav.day}</Link>
                <Link to="/invitation" onClick={close} className={row}>{t.nav.invitation}</Link>
                <Link to="/planner" onClick={close} className={row}>{t.nav.aiPlanner}</Link>
                <Link to="/vendor" onClick={close} className={row}>{t.nav.vendorPortal}</Link>
                {isAdmin && <Link to="/admin" onClick={close} className={`${row} font-medium text-gold`}>{t.nav.admin}</Link>}
              </>
            )}

            {!session && (
              <>
                <Link
                  to="/create"
                  onClick={close}
                  className="btn-gold mt-1 block rounded-md px-4 py-3 text-center text-sm font-semibold"
                >
                  {t.nav.getStarted}
                </Link>
                <Link to="/auth" onClick={close} className="mt-2 block px-3 py-2 text-center text-sm text-muted-foreground hover:text-foreground">
                  {t.auth.signIn}
                </Link>
              </>
            )}

            <span className="my-4 h-px bg-border" />
            <div className="flex items-center justify-between px-3">
              <p className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">{t.footer.legal}</p>
              <div className="flex items-center gap-1" role="group" aria-label={t.nav.language}>
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLang(l.code)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${l.code === lang ? "bg-gold/15 text-gold" : "text-muted-foreground hover:bg-muted"}`}
                  >
                    {l.short}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 px-3 text-sm text-muted-foreground">
              <Link to="/terms" onClick={close} className="hover:text-foreground">{t.footer.terms}</Link>
              <Link to="/privacy" onClick={close} className="hover:text-foreground">{t.footer.privacy}</Link>
              <Link to="/refund" onClick={close} className="hover:text-foreground">{t.footer.refund}</Link>
              <a href="mailto:kalesmaonline@gmail.com" className="hover:text-foreground">{t.footer.contact}</a>
            </div>
            <SocialLinks className="mt-4 px-3 text-sm" linkClass="text-muted-foreground hover:text-gold" />
          </nav>
        </div>
      )}
    </header>
  );
}

export const SOCIAL = [
  { name: "Instagram", handle: "@kalesma.online", href: "https://www.instagram.com/kalesma.online" },
  { name: "TikTok", handle: "@kalesma.online", href: "https://www.tiktok.com/@kalesma.online" },
] as const;

function SocialIcon({ name }: { name: string }) {
  return name === "Instagram" ? (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z" /></svg>
  );
}

/** Official Kalesma social accounts (icon + handle). */
export function SocialLinks({ className = "", linkClass = "" }: { className?: string; linkClass?: string }) {
  return (
    <div className={`flex flex-wrap gap-4 ${className}`}>
      {SOCIAL.map((x) => (
        <a key={x.name} href={x.href} target="_blank" rel="noopener noreferrer" aria-label={`${x.name} ${x.handle}`} className={`inline-flex items-center gap-2 ${linkClass}`}>
          <SocialIcon name={x.name} /> <span>{x.name}</span>
        </a>
      ))}
    </div>
  );
}

export function Footer() {
  const { t, lang } = useI18n();
  const { session } = useSession();
  const isAdmin = useIsAdmin(session?.user.id);
  const link = "text-navy-foreground/70 transition-colors hover:text-gold";
  const head = "font-display text-sm uppercase tracking-[0.2em] text-gold";
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-4 md:px-12">
        <div>
          <Logo light tagline={false} />
          <p className="mt-4 text-sm text-navy-foreground/70">{t.brand.tagline}</p>
        </div>
        <nav aria-label={t.footer.platform}>
          <h2 className={head}>{t.footer.platform}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/" hash="features" className={link}>{t.nav.features}</Link></li>
            <li><Link to="/" hash="pricing" className={link}>{t.nav.pricing}</Link></li>
            <li><Link to="/vendors" className={link}>{t.footer.professionals}</Link></li>
            <li><Link to="/destination-weddings-greece" search={{ lang }} className={link}>{DESTINATION_LABEL[lang]}</Link></li>
            <li><Link to="/blog" className={link}>{BLOG_LABEL[lang]}</Link></li>
            <li><Link to="/printables" className={link}>{PRINTABLES_LABEL[lang]}</Link></li>
            <li><Link to="/ypiresies" className={link}>{SERVICES_LABEL[lang]}</Link></li>
            <li><Link to="/for-professionals" className={link}>{FOR_PROS_LABEL[lang]}</Link></li>
            <li><Link to="/partners" className={link}>{PARTNERS_LABEL[lang]}</Link></li>
            <li><Link to="/reviews" className={link}>{REVIEW_LABEL[lang]}</Link></li>
            {LANDING_LINKS.map((l) => <li key={l.to}><Link to={l.to} className={link}>{landingLinkLabel(l, lang)}</Link></li>)}
            <li><Link to="/auth" className={link}>{t.nav.getStarted}</Link></li>
            {isAdmin && <li><Link to="/admin" className="font-medium text-gold hover:underline">{t.nav.admin}</Link></li>}
          </ul>
        </nav>
        <nav aria-label={t.footer.legal}>
          <h2 className={head}>{t.footer.legal}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/terms" className={link}>{t.footer.terms}</Link></li>
            <li><Link to="/privacy" className={link}>{t.footer.privacy}</Link></li>
            <li><Link to="/refund" className={link}>{t.footer.refund}</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className={head}>{t.footer.contact}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/about" className={link}>{ABOUT_LABEL[lang]}</Link></li>
            <li><Link to="/contact" className={link}>{t.footer.contact}</Link></li>
            <li><a href="mailto:kalesmaonline@gmail.com" className={link}>kalesmaonline@gmail.com</a></li>
            <li className="text-navy-foreground/70">kalesma.online</li>
          </ul>
          <ContactLinks lang={lang} className="mt-2 space-y-2 text-sm" linkClass={link} />
          <SocialLinks className="mt-4 text-sm" linkClass={link} />
        </div>
      </div>
      <div className="border-t border-navy-foreground/10 px-6 py-5 text-center text-xs text-navy-foreground/60 md:px-12">
        <TrustBadges variant="dark" className="mb-4" />
        <LegalLine className="mb-2" />
        © 2026 Kalesma.online — {t.footer.rights}
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <BlackFridayBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function SectionHead({ eyebrow, title, subtitle, as: H = "h2" }: { eyebrow: string; title: string; subtitle?: string; as?: "h1" | "h2" }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="eyebrow">{eyebrow}</p>
      <H className="mt-3 font-display text-4xl text-foreground md:text-5xl">{title}</H>
      {subtitle && <p className="mt-4 text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

export function LegalLine({ className = "" }: { className?: string }) {
  return (
    <p className={className}>
      Kalesma.online · Υπεύθυνη λειτουργίας: Αγγελική Καρβέλα · Καραϊσκάκη 4, Μιντιλόγλι, Πάτρα ·{" "}
      <a href="tel:+306934489451" className="hover:underline">+30 693 448 9451</a> ·{" "}
      <a href="mailto:kalesmaonline@gmail.com" className="hover:underline">kalesmaonline@gmail.com</a> · Πληρωμή με PayPal, IRIS ή τραπεζική κατάθεση
    </p>
  );
}
