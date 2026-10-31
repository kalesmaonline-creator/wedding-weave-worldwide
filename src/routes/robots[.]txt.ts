import { createServerFileRoute } from "@tanstack/react-start/server";

export const ServerRoute = createServerFileRoute("/robots.txt").methods({
  GET: () =>
    new Response(
      [
        "User-agent: *",
        "Allow: /",
        "Disallow: /api/",
        "Disallow: /lovable/",
        "",
        "Sitemap: https://kalesma.online/sitemap.xml",
      ].join("\n"),
      {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=86400",
        },
      },
    ),
});
