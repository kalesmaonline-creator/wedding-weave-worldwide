import { createFileRoute } from "@tanstack/react-router";
import { BLOG_POSTS } from "@/lib/blog-data";

const ORIGIN = "https://kalesma.online";
const PAGES = ["/", "/vendors", "/digital-invitations", "/digital-christening-invitations", "/events/wedding", "/events/christening", "/events/kids-party", "/events/celebration", "/godparents", "/terms", "/refund", "/privacy", "/contact", "/vendors?cat=stationery", "/vendors?cat=bridal", "/vendors?cat=jewelry", "/blog", ...BLOG_POSTS.map((p) => `/blog/${p.slug}`)];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const urls = PAGES.map((p) => `  <url><loc>${ORIGIN}${p}</loc></url>`).join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
      },
    },
  },
});
