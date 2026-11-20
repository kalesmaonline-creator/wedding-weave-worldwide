import venue from "@/assets/vendor-venue.jpg";
import flowers from "@/assets/vendor-flowers.jpg";
import catering from "@/assets/vendor-catering.jpg";
import santorini from "@/assets/demo-santorini.jpg";
import newlyweds from "@/assets/newlyweds.webp";
import athens from "@/assets/demo-athens.jpg";
import type { Lang } from "@/lib/i18n";

type L = Record<Lang, string>;
const TITLE: L = { el: "Στιγμές που θα θυμάστε για πάντα", en: "Moments you will remember forever", it: "Momenti da ricordare per sempre" };
const SUB: L = { el: "Εσείς ζείτε τη μέρα σας — το Kalesma φροντίζει προσκλητήρια, απαντήσεις και τραπέζια.", en: "You live your day — Kalesma takes care of invitations, replies and tables.", it: "Voi vivete la vostra giornata — Kalesma pensa a inviti, risposte e tavoli." };
const PHOTOS: { src: string; alt: L; span?: string }[] = [
  { src: santorini, alt: { el: "Γάμος στη Σαντορίνη στο ηλιοβασίλεμα", en: "Sunset wedding in Santorini", it: "Matrimonio al tramonto a Santorini" }, span: "col-span-2 row-span-2" },
  { src: venue, alt: { el: "Στολισμένος χώρος δεξίωσης", en: "Decorated reception venue", it: "Location del ricevimento allestita" } },
  { src: flowers, alt: { el: "Ανθοστολισμός γάμου", en: "Wedding flowers", it: "Fiori del matrimonio" } },
  { src: catering, alt: { el: "Τραπέζι δεξίωσης γάμου", en: "Wedding reception table", it: "Tavolo del ricevimento" } },
  { src: newlyweds, alt: { el: "Νεόνυμφοι", en: "Newlyweds", it: "Sposi novelli" } },
  { src: athens, alt: { el: "Γάμος στην Αθήνα", en: "Wedding in Athens", it: "Matrimonio ad Atene" }, span: "col-span-2" },
];

export function WeddingMoments({ lang }: { lang: Lang }) {
  return (
    <section aria-labelledby="moments-title" className="px-5 py-12">
      <div className="mx-auto max-w-5xl">
        <h2 id="moments-title" className="text-center font-display text-3xl">{TITLE[lang]}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">{SUB[lang]}</p>
        <div className="mt-8 grid auto-rows-[140px] grid-cols-2 gap-3 sm:auto-rows-[180px] md:grid-cols-4">
          {PHOTOS.map((p) => (
            <img key={p.src} src={p.src} alt={p.alt[lang]} loading="lazy" decoding="async" className={`h-full w-full rounded-xl object-cover ${p.span ?? ""}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
