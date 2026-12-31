import { Link } from "@tanstack/react-router";
import { BookOpen, Download, Printer, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRINTABLE_PRICES, PRINTABLES_COPY } from "@/lib/printables";
import type { Lang } from "@/lib/i18n";
import plannerCover from "@/assets/books/planner-rich.webp.asset.json";
import guestbookCover from "@/assets/books/guestbook-rich.webp.asset.json";

const COVERS = { planner: plannerCover.url, guestbook: guestbookCover.url };

const COPY = {
  el: { title: "Τα βιβλία του γάμου σας", intro: "Οργανώστε τη μεγάλη μέρα και κρατήστε τις ευχές των αγαπημένων σας.", planner: "Βιβλίο οργάνωσης γάμου", guestbook: "Βιβλίο ευχών", format: "PDF A4 · 111 σελίδες το καθένα · στα αγγλικά", download: "Λήψη μετά την επιβεβαίωση πληρωμής", print: "Εκτυπώστε στο σπίτι ή σε κατάστημα εκτυπώσεων · για προσωπική χρήση", bundle: "Και τα δύο μαζί", cta: "Δείτε τα βιβλία" },
  en: { title: "Your wedding books", intro: "Plan your big day and keep your loved ones’ wishes.", planner: "Wedding planner", guestbook: "Wedding guest book", format: "A4 PDF · 111 pages each · in English", download: "Download after payment confirmation", print: "Print at home or at a print shop · for personal use", bundle: "Both books together", cta: "Explore the books" },
  it: { title: "I libri del vostro matrimonio", intro: "Organizzate il grande giorno e conservate gli auguri dei vostri cari.", planner: "Agenda del matrimonio", guestbook: "Libro degli auguri", format: "PDF A4 · 111 pagine ciascuno · in inglese", download: "Scaricate dopo la conferma del pagamento", print: "Stampate a casa o in copisteria · per uso personale", bundle: "Entrambi i libri insieme", cta: "Scoprite i libri" },
} as const;

export function HomeBooks({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return <section aria-labelledby="home-books-title" className="border-y bg-secondary px-5 py-12">
    <div className="mx-auto max-w-5xl">
      <div className="text-center">
        <BookOpen aria-hidden className="mx-auto mb-3 h-7 w-7 text-gold" />
        <h2 id="home-books-title" className="font-display text-3xl">{c.title}</h2>
        <p className="mt-3 text-muted-foreground">{c.intro}</p>
        <p className="mt-2 text-sm text-muted-foreground">{c.format}</p>
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {(["planner", "guestbook"] as const).map((product) => <article key={product} className="rounded-lg border bg-card p-6">
          <Link to="/printables" className="mb-6 flex justify-center rounded-md border bg-muted p-4 focus-visible:outline-2 focus-visible:outline-ring">
            <img src={COVERS[product]} alt={c[product]} width={560} height={792} loading="lazy" decoding="async" className="aspect-[560/792] w-full max-w-48 rounded-sm object-contain shadow-lg" />
          </Link>
          <h3 className="font-display text-2xl">{c[product]}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{PRINTABLES_COPY[lang].desc[product]}</p>
          <p className="mt-4 font-display text-3xl">{PRINTABLE_PRICES[product]}€</p>
        </article>)}
      </div>
      <div className="mt-6 flex flex-col items-center gap-3 text-center">
        <p className="font-semibold">{c.bundle} · {PRINTABLE_PRICES.bundle}€</p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Download aria-hidden className="h-4 w-4 shrink-0" />{c.download}</p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Printer aria-hidden className="h-4 w-4 shrink-0" />{c.print}</p>
        <Button asChild className="btn-gold mt-2 min-h-12"><Link to="/printables">{c.cta}<ArrowRight aria-hidden /></Link></Button>
      </div>
    </div>
  </section>;
}