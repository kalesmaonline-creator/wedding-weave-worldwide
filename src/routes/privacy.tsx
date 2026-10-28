import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: ({ match }) => seoHead("/privacy", { lang: langFromSearch(match.search) }),
  component: () => <LegalPage kind="privacy" />,
});
