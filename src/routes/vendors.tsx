import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute, Link } from '@tanstack/react-router';
import { PageShell, SectionHead } from '@/components/site';
import { VendorDirectory } from '@/components/VendorDirectory';
import { CoupleBridge } from '@/components/CoupleBridge';
import { WholeWedding } from '@/components/WholeWedding';
import { useI18n } from '@/lib/i18n';
import { VENDOR_CATEGORY_LINKS as CAT_SLUGS } from '@/lib/vendor-category-links';


export const Route = createFileRoute('/vendors')({
  validateSearch: (s: Record<string, unknown>): { cat?: string } => (typeof s['cat'] === 'string' && s['cat'] in CAT_SLUGS ? { cat: s['cat'] } : {}),
  head: ({ match }) => seoHead("/vendors", { lang: langFromSearch(match.search) }),
  component: VendorsPage,
});

const proLink = { el: 'Είστε επαγγελματίας;', en: 'Are you a professional?', it: 'Sei un professionista?' } as const;

function VendorsPage() {
  const { t, lang } = useI18n();
  const { cat } = Route.useSearch();
  return <PageShell><section className="mx-auto max-w-7xl px-6 py-14 md:px-12"><SectionHead eyebrow={t.vendors.eyebrow} title={t.vendors.title} subtitle={t.vendors.subtitle} as="h1" />
  <CoupleBridge className="mx-auto mt-8 max-w-2xl" />
  <WholeWedding className="mt-10 px-0" />
  <div className="mt-10"><VendorDirectory key={cat ?? 'all'} initialCategory={cat ? CAT_SLUGS[cat] : undefined} /></div><p className="mt-10 text-center text-sm"><Link to="/for-professionals" className="text-gold underline">{proLink[lang]}</Link></p></section></PageShell>;
}