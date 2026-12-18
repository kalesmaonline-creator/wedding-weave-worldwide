import { createFileRoute } from "@tanstack/react-router";
import { seoHead, langFromSearch } from "@/lib/seo";
import { PageShell } from "@/components/site";
import { PrintablesShop, printableAvailabilityOptions } from "@/components/PrintablesShop";
import { PRINTABLES_COPY } from "@/lib/printables";

export const Route = createFileRoute("/printables")({
  head: ({ match }) => {
    const lang = langFromSearch(match.search);
    return seoHead("/printables", { lang, title: `${PRINTABLES_COPY[lang].title} | Kalesma`, description: PRINTABLES_COPY[lang].intro.slice(0, 155) });
  },
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(printableAvailabilityOptions); },
  errorComponent: () => <PageShell><p className="mx-auto max-w-2xl px-6 py-20 text-center text-muted-foreground">Kalesma — printables are temporarily unavailable. Please reload the page.</p></PageShell>,
  notFoundComponent: () => <PageShell><p className="mx-auto max-w-2xl px-6 py-20 text-center text-muted-foreground">404</p></PageShell>,
  component: () => <PageShell><PrintablesShop /></PageShell>,
});
