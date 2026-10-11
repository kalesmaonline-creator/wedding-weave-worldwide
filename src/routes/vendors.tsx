import { createFileRoute, Link } from '@tanstack/react-router';
import { PageShell, SectionHead } from '@/components/site';
import { VendorDirectory } from '@/components/VendorDirectory';
import { useI18n } from '@/lib/i18n';

const CAT_SLUGS: Record<string, number> = { stationery: 10, bridal: 11, jewelry: 12 };

export const Route = createFileRoute('/vendors')({
  validateSearch: (s: Record<string, unknown>): { cat?: string } => (typeof s['cat'] === 'string' && s['cat'] in CAT_SLUGS ? { cat: s['cat'] } : {}),
  head: () => ({ meta: [
    { title: 'Wedding Professionals — Kalesma' },
    { name: 'description', content: 'Browse photographers, DJs, venues, catering, floral styling, decor, invitations & printing, bridal gowns and wedding rings on Kalesma. Request quotes and compare offers in one place.' },
    { property: 'og:title', content: 'Wedding Professionals — Kalesma' },
    { property: 'og:description', content: 'Explore wedding professional profiles and sample galleries across thirteen categories.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: VendorsPage,
});

const registrationCopy = {
  el: { badge: 'Δωρεάν για όλους', text: 'Δωρεάν εγγραφή για όλους τους επαγγελματίες. Δωρεάν καταχώριση χωρίς πάγιο, με προμήθεια 5% μόνο σε επιβεβαιωμένη κράτηση.', cta: 'Δωρεάν Εγγραφή Επαγγελματία' },
  en: { badge: 'Free for everyone', text: 'Free registration for all professionals. Free listing with no recurring fee, and a 5% commission only on confirmed bookings.', cta: 'Free Professional Sign-up' },
  it: { badge: 'Gratis per tutti', text: 'Iscrizione gratuita per tutti i professionisti. Inserimento gratuito senza canone, con una commissione del 5% solo sulle prenotazioni confermate.', cta: 'Iscrizione Gratuita' },
} as const;

function VendorsPage() {
  const { t, lang } = useI18n();
  const e = registrationCopy[lang];
  const { cat } = Route.useSearch();
  return <PageShell><section className="mx-auto max-w-7xl px-6 py-14 md:px-12"><SectionHead eyebrow={t.vendors.eyebrow} title={t.vendors.title} subtitle={t.vendors.subtitle} as="h1" />
  <div className="card-elegant mt-10 flex flex-col items-center gap-4 border-2 border-gold p-6 text-center md:flex-row md:text-left"><span className="shrink-0 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">{e.badge}</span><p className="flex-1 text-foreground">{e.text}</p><Link to="/vendor-apply" className="btn-gold px-6 py-3">{e.cta}</Link></div><div className="mt-10"><VendorDirectory key={cat ?? 'all'} initialCategory={cat ? CAT_SLUGS[cat] : undefined} /></div></section></PageShell>;
}