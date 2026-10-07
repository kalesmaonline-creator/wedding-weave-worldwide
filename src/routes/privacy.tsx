import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Kalesma" },
      { name: "description", content: "How Kalesma collects, uses and protects your data." },
      { property: "og:title", content: "Privacy Policy — Kalesma" },
      { property: "og:description", content: "How Kalesma collects, uses and protects your data." },
    ],
  }),
  component: () => <LegalPage kind="privacy" />,
});
