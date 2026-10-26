import { createFileRoute, Link } from "@tanstack/react-router";
import { HomeExtras } from "@/components/HomeExtras";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/budget")({
  head: () => ({
    meta: [
      { title: "Υπολογιστής Budget Γάμου — Kalesma" },
      { name: "description", content: "Βάλτε το ποσό και τους καλεσμένους σας και δείτε ενδεικτική κατανομή του προϋπολογισμού του γάμου σας." },
      { property: "og:title", content: "Υπολογιστής Budget Γάμου — Kalesma" },
      { property: "og:description", content: "Ενδεικτική κατανομή προϋπολογισμού γάμου ανά κατηγορία." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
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
