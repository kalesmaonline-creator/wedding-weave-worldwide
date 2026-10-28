import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/components/LandingPage";
import { LANDINGS } from "@/lib/landing-pages";
import { seoHead, langFromSearch } from "@/lib/seo";

const PAGE = LANDINGS[2]!;

export const Route = createFileRoute("/psifiakes-prosklisis-paidiko-party")({
  head: ({ match }) => seoHead(PAGE.path, { lang: langFromSearch(match.search) }),
  component: () => <LandingPage page={PAGE} />,
});
