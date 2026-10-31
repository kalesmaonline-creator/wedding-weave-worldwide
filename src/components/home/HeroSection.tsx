import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

/**
 * Homepage hero — kalesma brand left, Destination Wedding center, trilingual.
 * Drop-in: <HeroSection /> inside the index route hero section.
 */
export default function HeroSection() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
      {/* Top bar: brand left, destination right */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <span className="font-serif text-3xl italic tracking-tight text-[#D4AF37] sm:text-4xl">
          kalesma
        </span>
        <span className="rounded-full border border-[#D4AF37]/60 bg-[#FFFBF2] px-4 py-1.5 text-xs font-medium text-[#2B2118]">
          ✈️ Destination Weddings &amp; Πανελλαδικά · GR / EN / DE
        </span>
      </div>

      {/* Central headline */}
      <div className="text-center">
        <h1 className="font-serif text-4xl leading-tight text-foreground sm:text-6xl">
          Destination Wedding
        </h1>
        <p className="mt-3 text-lg font-light tracking-widest text-muted-foreground sm:text-xl">
          Γάμος · Βάπτιση · Εκδήλωση
        </p>
        <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
          Ψηφιακά Προσκλητήρια και κορυφαία οργάνωση για κάθε στιγμή.
        </p>

        {/* CTAs */}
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
        </div>

        {/* Social proof */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
          <span>⭐ 4.9 / 5 από ζευγάρια</span>
          <span>💍 Γάμοι σε όλη την Ελλάδα</span>
          <span>✈️ Destination Weddings</span>
          <span>🔒 RSVP με προστασία δεδομένων</span>
        </div>
      </div>
    </section>
  );
}
