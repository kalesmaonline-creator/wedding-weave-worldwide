import { createFileRoute } from "@tanstack/react-router";
import { BLOG_POSTS } from "@/lib/blog-data";
import { SEO, SITE } from "@/lib/seo";
import { SEO_CATEGORIES, SEO_CITIES, comboPath, isIndexableCombo } from "@/data/seoLocationsAndCategories";

// lastmod only comes from page-specific content dates (SEO registry / blog post date); otherwise omitted.
type Entry = { path: string; lastmod?: string | undefined };
const PAGES: Entry[] = [
  "/", "/psifiakes-prosklisis-gamou", "/psifiakes-prosklisis-vaptisis", "/psifiakes-prosklisis-paidiko-party",
  "/vendors", "/digital-invitations", "/digital-christening-invitations",
  "/destination-weddings-greece", "/demo", "/demo/santorini", "/demo/athens",
  "/events/wedding", "/events/christening", "/events/kids-party", "/events/celebration",
  "/budget", "/godparents", "/partners", "/partner-terms", "/reviews", "/terms", "/refund", "/privacy", "/contact", "/about",
  "/vendors?cat=stationery", "/vendors?cat=bridal", "/vendors?cat=jewelry", "/blog", "/ypiresies",
].map((path) => ({ path, lastmod: SEO[path]?.lastmod }));

// Local pages appear here only when listed in INDEXABLE_COMBOS; all others are noindex and stay out of the sitemap.
const LOCAL: Entry[] = SEO_CATEGORIES.flatMap((c) => SEO_CITIES.filter((city) => isIndexableCombo(c.slug, city.slug)).map((city) => ({ path: comboPath(c.slug, city.slug) })));

const ALL: Entry[] = [...PAGES, ...BLOG_POSTS.map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.date })), ...LOCAL];
const esc = (s: string) => s.replace(/&/g, "&amp;");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => {
        const urls = ALL.map((e) => `  <url><loc>${esc(SITE + e.path)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}</url>`).join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
      },
    },
  },
});
