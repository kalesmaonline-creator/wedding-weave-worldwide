import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider, useI18n } from "../lib/i18n";
import { useRouterState } from "@tanstack/react-router";
import { SEO, SITE, OG_IMAGE } from "../lib/seo";
import { ReferralCapture } from "../components/ReferralCapture";
import DiscountPopup from "../components/DiscountPopup";
import { WhatsAppButton } from "../components/WhatsAppButton";
import { CardPaymentReturn } from "../components/CardPaymentReturn";
import { ConsentBanner } from "../components/ConsentBanner";

/** Keeps <title> and meta description in the visible language when it differs from the server default. */
function LocalizedHeadSync() {
  const { lang } = useI18n();
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const e = SEO[path.length > 1 ? path.replace(/\/$/, "") : path];
    if (!e) return;
    const id = window.setTimeout(() => {
      document.title = e[lang].t;
      document.querySelector('meta[name="description"]')?.setAttribute("content", e[lang].d);
    }, 0);
    return () => window.clearTimeout(id);
  }, [lang, path]);
  return null;
}

const ORG_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE}/#org`, name: "Kalesma", url: SITE, logo: OG_IMAGE, email: "kalesmaonline@gmail.com" },
    { "@type": "ProfessionalService", "@id": `${SITE}/#business`, name: "Kalesma", url: SITE, image: OG_IMAGE, logo: OG_IMAGE, email: "kalesmaonline@gmail.com", description: "Ψηφιακά προσκλητήρια, RSVP και κατάλογος επαγγελματιών για γάμους, βαπτίσεις και εκδηλώσεις στην Ελλάδα.", areaServed: { "@type": "Country", name: "Greece" }, address: { "@type": "PostalAddress", addressCountry: "GR" }, availableLanguage: ["el", "en", "it"], parentOrganization: { "@id": `${SITE}/#org` } },
    { "@type": "WebSite", "@id": `${SITE}/#website`, name: "Kalesma", url: SITE, inLanguage: ["el", "en", "it"], publisher: { "@id": `${SITE}/#org` } },
  ],
});

function NotFoundComponent() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t.notFound.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t.notFound.body}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.notFound.home}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-site-verification", content: "SZ3RKfD25gyUIG3876KrM4HmiHVW8SEuI9f9lfn1YZA" },
      { title: "Kalesma — Ψηφιακές προσκλήσεις" },
      { name: "description", content: "Ψηφιακές προσκλήσεις με RSVP και εργαλεία οργάνωσης εκδηλώσεων." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Kalesma" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Comfortaa:wght@500;700&family=Cormorant+Garamond:wght@400;500;600&family=EB+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Great+Vibes&family=Inter:wght@400;500;600&display=swap" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
    scripts: [{ type: "application/ld+json", children: ORG_LD }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="el" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <I18nProvider>
        <LocalizedHeadSync />
        <CardPaymentReturn />
        <Outlet />
        <ReferralCapture />
        <DiscountPopup />
        <WhatsAppButton />
        <ConsentBanner />
      </I18nProvider>
    </QueryClientProvider>
  );
}
