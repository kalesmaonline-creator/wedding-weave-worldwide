import { createFileRoute } from "@tanstack/react-router";
import { seoHead, langFromSearch } from "@/lib/seo";
import { PageShell } from "@/components/site";
import { PrintablesShop } from "@/components/PrintablesShop";
import { PRINTABLES_COPY } from "@/lib/printables";

export const Route = createFileRoute("/printables")({
  head: ({ match }) => {
    const lang = langFromSearch(match.search);
    return seoHead("/printables", { lang, title: `${PRINTABLES_COPY[lang].title} | Kalesma`, description: PRINTABLES_COPY[lang].intro.slice(0, 155) });
  },
  component: () => <PageShell><PrintablesShop /></PageShell>,
});
