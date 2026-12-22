import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/lib/i18n";
import logo from "@/assets/ellwed-logo.png.asset.json";

const COPY = {
  el: {
    label: "Προτεινόμενος συνεργάτης · Έμπνευση για γάμους στην Ελλάδα",
    text: "Η Ellwed είναι μια βραβευμένη, εξειδικευμένη πλατφόρμα γάμου με έμφαση στο στυλ και στους γάμους με προορισμό την Ελλάδα. Μέσα από το blog, το podcast και το περιοδικό μας, συνδέουμε ζευγάρια από όλο τον κόσμο που έχουν επιλέξει συνειδητά την Ελλάδα για τον γάμο τους με επιλεγμένους επαγγελματίες και brands του γαμήλιου κλάδου. Παρουσιάζουμε πραγματικούς γάμους, έμπνευση, συμβουλές ειδικών και πρακτικές πληροφορίες για την οργάνωση ενός γάμου στην Ελλάδα.",
    cta: "Γνωρίστε την Ellwed",
  },
  en: {
    label: "Featured partner · Wedding inspiration in Greece",
    text: "Ellwed is an award-winning, niche and style-led destination wedding media platform dedicated exclusively to weddings in Greece. Through our blog, podcast and magazine, we connect couples from around the world who have consciously chosen Greece for their wedding with selected wedding professionals and brands. We feature real weddings, inspiration, expert advice and practical information to help couples plan their wedding in Greece.",
    cta: "Discover Ellwed",
  },
  it: {
    label: "Partner in evidenza · Ispirazione per matrimoni in Grecia",
    text: "Ellwed è una piattaforma editoriale premiata, specializzata e attenta allo stile, dedicata esclusivamente ai matrimoni in Grecia. Attraverso il nostro blog, podcast e magazine, mettiamo in contatto coppie da tutto il mondo che hanno scelto consapevolmente la Grecia per il loro matrimonio con professionisti e brand selezionati del settore. Presentiamo matrimoni reali, ispirazione, consigli di esperti e informazioni pratiche per organizzare un matrimonio in Grecia.",
    cta: "Scopri Ellwed",
  },
} satisfies Record<Lang, { label: string; text: string; cta: string }>;

/** Complimentary editorial placement, not a paid vendor subscription. */
export function EllwedFeature({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return <section aria-label={c.label} className="border-y bg-card px-5 py-12 md:px-12">
    <div className="mx-auto grid max-w-5xl gap-8 rounded-lg border border-gold/40 p-6 sm:p-8 md:grid-cols-[220px_minmax(0,1fr)] md:items-center">
      <div className="flex min-h-32 items-center justify-center rounded-md bg-white p-5">
        <img src={logo.url} alt="Ellwed" width={220} height={100} loading="lazy" className="h-24 w-full object-contain" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-wide text-gold">{c.label}</p>
        <h2 className="mt-3 font-display text-3xl">Ellwed</h2>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
        <Button asChild variant="outline" className="mt-6 min-h-12 whitespace-normal">
          <a href="https://ellwed.com/" target="_blank" rel="noopener noreferrer">{c.cta}<ArrowUpRight aria-hidden="true" /></a>
        </Button>
      </div>
    </div>
  </section>;
}