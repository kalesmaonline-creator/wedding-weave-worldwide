import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Terms of Service — Kalesma" },
      { name: "description", content: "The terms for using the Kalesma wedding platform." },
      { property: "og:title", content: "Terms of Service — Kalesma" },
      { property: "og:description", content: "The terms for using the Kalesma wedding platform." },
    ],
  }),
  component: () => <LegalPage kind="terms" />,
});
