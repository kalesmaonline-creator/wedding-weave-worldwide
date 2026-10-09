import { createFileRoute } from '@tanstack/react-router';
import { PageShell, SectionHead } from '@/components/site';
import { VendorDirectory } from '@/components/VendorDirectory';
import { useI18n } from '@/lib/i18n';

export const Route = createFileRoute('/vendors')({
  head: () => ({ meta: [
    { title: 'Wedding Professionals — Kalesma' },
    { name: 'description', content: 'Browse photographers, DJs, venues, catering, floral styling and decor on Kalesma. A 5% service commission applies to confirmed bookings.' },
    { property: 'og:title', content: 'Wedding Professionals — Kalesma' },
    { property: 'og:description', content: 'Explore wedding professional profiles and sample galleries across six categories.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: VendorsPage,
});

function VendorsPage() {
  const { t } = useI18n();
  return <PageShell><section className="mx-auto max-w-7xl px-6 py-14 md:px-12"><SectionHead eyebrow={t.vendors.eyebrow} title={t.vendors.title} subtitle={t.vendors.subtitle} as="h1" /><div className="mt-10"><VendorDirectory /></div></section></PageShell>;
}