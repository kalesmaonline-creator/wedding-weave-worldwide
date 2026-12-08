import venueSmall from "@/assets/home-optimized/vendor-venue-480.webp.asset.json";
import venue from "@/assets/home-optimized/vendor-venue-800.webp.asset.json";
import flowersSmall from "@/assets/home-optimized/vendor-flowers-480.webp.asset.json";
import flowers from "@/assets/home-optimized/vendor-flowers-800.webp.asset.json";
import cateringSmall from "@/assets/home-optimized/vendor-catering-480.webp.asset.json";
import catering from "@/assets/home-optimized/vendor-catering-800.webp.asset.json";
import santoriniSmall from "@/assets/home-optimized/demo-santorini-480.webp.asset.json";
import santorini from "@/assets/home-optimized/demo-santorini-800.webp.asset.json";
import newlywedsSmall from "@/assets/home-optimized/newlyweds-480.webp.asset.json";
import newlyweds from "@/assets/home-optimized/newlyweds-800.webp.asset.json";
import athensSmall from "@/assets/home-optimized/demo-athens-480.webp.asset.json";
import athens from "@/assets/home-optimized/demo-athens-800.webp.asset.json";
import type { Lang } from "@/lib/i18n";

type L = Record<Lang, string>;
const TITLE: L = { el: "Στιγμές που θα θυμάστε για πάντα", en: "Moments you will remember forever", it: "Momenti da ricordare per sempre" };
const SUB: L = { el: "Εσείς ζείτε τη μέρα σας — το Kalesma φροντίζει προσκλητήρια, απαντήσεις και τραπέζια.", en: "You live your day — Kalesma takes care of invitations, replies and tables.", it: "Voi vivete la vostra giornata — Kalesma pensa a inviti, risposte e tavoli." };
const PHOTOS: { src: string; small: string; alt: L; span?: string }[] = [
  { src: santorini.url, small: santoriniSmall.url, alt: { el: "Γάμος στη Σαντορίνη στο ηλιοβασίλεμα", en: "Sunset wedding in Santorini", it: "Matrimonio al tramonto a Santorini" }, span: "col-span-2 row-span-2" },
  { src: venue.url, small: venueSmall.url, alt: { el: "Στολισμένος χώρος δεξίωσης", en: "Decorated reception venue", it: "Location del ricevimento allestita" } },
  { src: flowers.url, small: flowersSmall.url, alt: { el: "Ανθοστολισμός γάμου", en: "Wedding flowers", it: "Fiori del matrimonio" } },
  { src: catering.url, small: cateringSmall.url, alt: { el: "Τραπέζι δεξίωσης γάμου", en: "Wedding reception table", it: "Tavolo del ricevimento" } },
  { src: newlyweds.url, small: newlywedsSmall.url, alt: { el: "Νεόνυμφοι", en: "Newlyweds", it: "Sposi novelli" } },
  { src: athens.url, small: athensSmall.url, alt: { el: "Γάμος στην Αθήνα", en: "Wedding in Athens", it: "Matrimonio ad Atene" }, span: "col-span-2" },
];

export function WeddingMoments({ lang }: { lang: Lang }) {
  return (
    <section aria-labelledby="moments-title" className="px-5 py-12">
      <div className="mx-auto max-w-5xl">
        <h2 id="moments-title" className="text-center font-display text-3xl">{TITLE[lang]}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">{SUB[lang]}</p>
        <div className="mt-8 grid auto-rows-[140px] grid-cols-2 gap-3 sm:auto-rows-[180px] md:grid-cols-4">
          {PHOTOS.map((p) => (
            <img key={p.src} src={p.src} srcSet={`${p.small} 480w, ${p.src} 800w`} sizes={p.span ? "(min-width: 1064px) 506px, (min-width: 768px) calc((100vw - 52px) / 2), calc(100vw - 40px)" : "(min-width: 1064px) 247px, (min-width: 768px) calc((100vw - 76px) / 4), calc((100vw - 52px) / 2)"} alt={p.alt[lang]} loading="lazy" decoding="async" className={`h-full w-full rounded-xl object-cover ${p.span ?? ""}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
