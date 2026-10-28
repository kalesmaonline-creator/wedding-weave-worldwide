import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { HomeExtras } from "@/components/HomeExtras";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/budget")({
  head: ({ match }) => seoHead("/budget", { lang: langFromSearch(match.search) }),
  component: BudgetPage,
});

function BudgetPage() {
  const { lang } = useI18n();
  return (
    <main className="min-h-screen bg-background">
      <div className="px-5 pt-6"><Link to="/" className="font-display text-2xl">Kalesma</Link></div>
      <HomeExtras lang={lang} budgetOnly />
    </main>
  );
}
