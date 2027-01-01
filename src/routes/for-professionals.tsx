import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { PageShell, SectionHead } from '@/components/site';
import { VendorPricing } from '@/components/VendorPricing';
import { PartnerCreditPackages } from '@/components/PartnerCreditPackages';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { launchCopy } from '@/lib/launch-copy';
import { seoHead, langFromSearch } from '@/lib/seo';

export const Route = createFileRoute('/for-professionals')({
  head: ({ match }) => seoHead('/for-professionals', { lang: langFromSearch(match.search) }),
  component: ForProfessionalsPage,
});

const COPY = {
  el: { eyebrow: 'Συνεργασία', title: 'Για επαγγελματίες', cta: 'Δωρεάν Εγγραφή Επαγγελματία', partnerTitle: 'Γίνετε Συνεργάτης του Kalesma', partnerText: 'Κερδίστε 20% της τιμής του πακέτου (χωρίς ΦΠΑ) που αγοράζει ένα ζευγάρι που συστήσατε και 30% της προμήθειας 5% του Kalesma σε κάθε επιβεβαιωμένη κράτηση επαγγελματία που συστήσατε. Πληρωμή μία φορά τον μήνα.', partnerCta: 'Μάθετε περισσότερα & Εγγραφή' },
  en: { eyebrow: 'Work with us', title: 'For professionals', cta: 'Free Professional Sign-up', partnerTitle: 'Become a Kalesma Partner', partnerText: "Earn 20% of the package price (net of VAT) when a couple you refer buys a plan, and 30% of Kalesma's 5% commission on each confirmed booking of a professional you refer. Paid monthly.", partnerCta: 'Learn more & join' },
  it: { eyebrow: 'Collabora con noi', title: 'Per i professionisti', cta: 'Iscrizione Gratuita', partnerTitle: 'Diventa Partner di Kalesma', partnerText: 'Guadagna il 20% del prezzo del pacchetto (IVA esclusa) acquistato da una coppia che segnali e il 30% della commissione del 5% di Kalesma su ogni prenotazione confermata di un professionista che segnali. Pagamento mensile.', partnerCta: 'Scopri di più e iscriviti' },
} as const;

function ForProfessionalsPage() {
  const { lang } = useI18n();
  const c = COPY[lang];
  return (
    <PageShell>
      <section className="mx-auto max-w-5xl px-6 py-14 text-center">
        <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={launchCopy[lang].professionalOffer} as="h1" />
        <Button asChild className="btn-gold mt-8 h-auto min-h-12 whitespace-normal px-6 py-3"><Link to="/vendor-apply">{c.cta}</Link></Button>
      </section>
      <VendorPricing lang={lang} />
      <PartnerCreditPackages />
      <section className="mx-auto max-w-3xl px-6 py-14 text-center">
        <h2 className="font-display text-3xl">{c.partnerTitle}</h2>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.partnerText}</p>
        <Button asChild variant="outline" className="mt-6 h-auto min-h-12 whitespace-normal px-6"><Link to="/partners">{c.partnerCta}<ArrowRight /></Link></Button>
      </section>
    </PageShell>
  );
}
