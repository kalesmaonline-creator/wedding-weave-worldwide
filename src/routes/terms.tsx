import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/terms")({
  head: ({ match }) => seoHead("/terms", { lang: langFromSearch(match.search) }),
  component: () => <LegalPage kind="terms" />,
});
