import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const LANG_CHIPS = ["GR", "EN", "DE"];

/**
 * Homepage hero — trilingual, panhellenic + destination weddings.
 * Drop-in replacement: <HeroSection /> inside the index route.
 */
export default function HeroSection() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:py-24">
      <span className="inline-block rounded-full border border-[#D4AF37]/60 bg-[#FFFBF2] px-4 py-1.5 text-xs text-[#2B2118] sm:text-sm">
        🌐 Η #1 Τρίγλωσση Πλατφόρμα για Γάμους &amp; Βαπτίσεις σε όλη την Ελλάδα &amp; Destination Weddings (GR / EN / DE)
      </span>

      <h1 className="mt-6 font-serif text-3xl leading-tight text-foreground sm:text-5xl">
        Η πιο όμορφη στιγμή της ζωής σας, αξίζει το δικό της Κάλεσμα —{" "}
        <span className="text-[#D4AF37]">Πανελλαδικά &amp; Destination Weddings.</span>
      </h1>

      <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
        Φτιάξτε εύκολα το ψηφιακό σας προσκλητήριο σε πολλαπλές γλώσσες, διαχειριστείτε
        το RSVP &amp; τις αλλεργίες καλεσμένων, και συνδεθείτε με κορυφαίους
        επαγγελματίες σε όλη την Ελλάδα.
      </p>

      <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <Button
          asChild
          size="lg"
          className="h-12 bg-[#D4AF37] text-[#2B2118] hover:bg-[#c29f2f]"
        >
          <Link to="/create">Φτιάξτε το προσκλητήριό σας</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="h-12">
          <Link to="/vendors">Βρείτε επαγγελματίες</Link>
        </Button>
        <div className="flex gap-1.5" aria-label="Διαθέσιμες γλώσσες">
          {LANG_CHIPS.map((l) => (
            <span key={l} className="rounded-md border px-2 py-1 text-xs font-semibold">
              {l}
            </span>
          ))}
        </div>
      </div>

      {/* Social proof strip */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
        <span>⭐ 4.9 / 5 από ζευγάρια</span>
        <span>💍 Γάμοι σε όλη την Ελλάδα</span>
        <span>✈️ Destination Weddings</span>
        <span>🔒 RSVP με προστασία δεδομένων</span>
      </div>
    </section>
  );
}
