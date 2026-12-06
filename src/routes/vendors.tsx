import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute, Link } from '@tanstack/react-router';
import { PageShell, SectionHead } from '@/components/site';
import { VendorDirectory } from '@/components/VendorDirectory';
import { CoupleBridge } from '@/components/CoupleBridge';
import { VendorPricing } from '@/components/VendorPricing';
import { WholeWedding } from '@/components/WholeWedding';
import { useI18n } from '@/lib/i18n';
import { launchCopy } from '@/lib/launch-copy';
import { Button } from '@/components/ui/button';
import { VENDOR_CATEGORY_LINKS as CAT_SLUGS } from '@/lib/vendor-category-links';


export const Route = createFileRoute('/vendors')({
  validateSearch: (s: Record<string, unknown>): { cat?: string } => (typeof s['cat'] === 'string' && s['cat'] in CAT_SLUGS ? { cat: s['cat'] } : {}),
  head: ({ match }) => seoHead("/vendors", { lang: langFromSearch(match.search) }),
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
  <CoupleBridge className="mx-auto mt-8 max-w-2xl" />
  <WholeWedding className="mt-10 px-0" />
  <div className="mt-10 flex flex-col items-center gap-4 border-y border-gold py-6 text-center md:flex-row md:text-left"><span className="shrink-0 text-sm font-semibold text-gold">{e.badge}</span><p className="flex-1 text-foreground">{launchCopy[lang].professionalOffer}</p><Button asChild className="btn-gold h-auto min-h-12 whitespace-normal px-6 py-3"><Link to="/vendor-apply">{e.cta}</Link></Button></div><div className="mt-10"><VendorDirectory key={cat ?? 'all'} initialCategory={cat ? CAT_SLUGS[cat] : undefined} /></div><p className="mt-10 text-center text-sm text-muted-foreground">{lang === 'el' ? 'Θέλετε να συστήνετε το Kalesma και να λαμβάνετε προμήθεια;' : lang === 'it' ? 'Vuoi consigliare Kalesma e ricevere una commissione?' : 'Want to recommend Kalesma and earn a commission?'} <Link to="/partners" className="text-gold underline">{lang === 'el' ? 'Πρόγραμμα συνεργατών' : lang === 'it' ? 'Programma partner' : 'Partner programme'}</Link></p></section><VendorPricing lang={lang} /></PageShell>;
}