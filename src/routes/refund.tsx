import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/refund")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Refund Policy — Kalesma" },
      { name: "description", content: "The refund policy for Kalesma package purchases." },
      { property: "og:title", content: "Refund Policy — Kalesma" },
      { property: "og:description", content: "The refund policy for Kalesma package purchases." },
    ],
  }),
  component: () => <LegalPage kind="refund" />,
});
