import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/refund")({
  head: ({ match }) => seoHead("/refund", { lang: langFromSearch(match.search) }),
  component: () => <LegalPage kind="refund" />,
});
