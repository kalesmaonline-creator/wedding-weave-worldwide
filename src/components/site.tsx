import { Link } from "@tanstack/react-router";
import { Check, Globe, Heart } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LANGS, useI18n } from "@/lib/i18n";
import { useIsAdmin, useSession } from "@/lib/auth";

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

export function LanguageSwitcher({ light = false }: { light?: boolean }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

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

export function Header({ overlay = false }: { overlay?: boolean }) {
  const { t } = useI18n();
  const { session } = useSession();
  const isAdmin = useIsAdmin(session?.user.id);
  const links = [
    { hash: "features", label: t.nav.features },
    { hash: "pricing", label: t.nav.pricing },
    { hash: "vendors", label: t.nav.professionals },
  ];
  return (
    <header className={`${overlay ? "absolute inset-x-0 top-0" : "relative border-b bg-card"} z-40`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5 md:px-12">
        <Logo light={overlay} />
        <nav className="flex items-center gap-2 md:gap-6">
          {links.map((l) => (
            <Link key={l.hash} to={l.hash === "vendors" ? "/vendors" : "/"} {...(l.hash === "vendors" ? {} : { hash: l.hash })} className={`hidden text-sm md:block ${overlay ? "text-hero-foreground/90 hover:text-hero-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {l.label}
            </Link>
          ))}
          {session && <Link to="/requests" className={`text-sm ${overlay ? "text-hero-foreground/90 hover:text-hero-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t.auth.account === "Ο λογαριασμός μου" ? "Αιτήματα" : t.auth.account === "My account" ? "Requests" : "Richieste"}</Link>}
          {session && <Link to="/guests" className={`text-sm ${overlay ? "text-hero-foreground/90 hover:text-hero-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t.nav.guests}</Link>}
          {session && <Link to="/day" className={`text-sm ${overlay ? "text-hero-foreground/90 hover:text-hero-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t.nav.day}</Link>}
          {session && <Link to="/vendor" className={`text-sm ${overlay ? "text-hero-foreground/90 hover:text-hero-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t.nav.vendorPortal}</Link>}
          {session && <Link to="/invitation" className={`hidden text-sm lg:block ${overlay ? "text-hero-foreground/90 hover:text-hero-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t.nav.invitation}</Link>}
          {session && <Link to="/planner" className={`text-sm ${overlay ? "text-hero-foreground/90 hover:text-hero-foreground" : "text-muted-foreground hover:text-foreground"}`}>AI Planner</Link>}
          {isAdmin && <Link to="/admin" className="text-sm font-medium text-gold hover:underline">{t.auth.account === "Ο λογαριασμός μου" ? "Διαχείριση" : t.auth.account === "My account" ? "Admin" : "Gestione"}</Link>}
          <LanguageSwitcher light={overlay} />
          <Link to="/auth" className="btn-gold px-5 py-2.5 text-sm">{session ? t.auth.account : t.nav.getStarted}</Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-10 text-sm md:flex-row md:px-12">
        <Logo light tagline={false} />
        <p className="text-center text-navy-foreground/70">
          kalesma.online — {t.brand.tagline} © 2026 ·{" "}
          <a href="mailto:kalesmaonline@gmail.com" className="hover:text-gold">kalesmaonline@gmail.com</a> ·{" "}
          <Link to="/terms" className="hover:text-gold">{t.footer.terms}</Link> ·{" "}
          <Link to="/refund" className="hover:text-gold">{t.footer.refund}</Link> ·{" "}
          <Link to="/privacy" className="hover:text-gold">{t.footer.privacy}</Link>
        </p>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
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
