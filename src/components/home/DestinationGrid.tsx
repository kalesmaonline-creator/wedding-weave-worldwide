import { Link } from "@tanstack/react-router";

const DESTINATIONS = [
  {
    title: "Κυκλάδες",
    subtitle: "Σαντορίνη · Μύκονος · Πάρος",
    emoji: "🌊",
    bg: "from-blue-50 to-sky-100 dark:from-blue-950/40 dark:to-sky-900/40",
    accent: "#2563eb",
  },
  {

 */
export default function DestinationGrid() {
  return (
    <section className="border-t px-5 py-14">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-medium uppercase tracking-widest text-[#D4AF37]">
          ✈️ Destination Weddings στην Ελλάδα
        </p>
        <h2 className="mt-2 text-center font-serif text-3xl">
          Παντρευτείτε στον πιο όμορφο προορισμό
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm text-muted-foreground">
          Τρίγλωσσα προσκλητήρια (GR / EN / DE / IT), ταξιδιωτικές πληροφορίες για καλεσμένους
          από όλο τον κόσμο και RSVP χωρίς κόστος διεθνών ταχυδρομείων.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.map((d) => (
            <Link
              key={d.title}
              to="/create"
              className={`group flex flex-col rounded-2xl bg-gradient-to-br ${d.bg} border p-5 transition hover:-translate-y-1 hover:shadow-md`}
            >
              <span className="mb-3 text-3xl">{d.emoji}</span>
              <h3
                className="font-serif text-xl"
                style={{ color: d.accent }}
              >
                {d.title}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">{d.subtitle}</p>
              <span
                className="mt-4 text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100"
                style={{ color: d.accent }}
              >
                Φτιάξτε το προσκλητήριό σας →
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
          <span className="rounded-full border px-3 py-1">🌍 Ζευγάρια από Αμερική & Αυστραλία</span>
          <span className="rounded-full border px-3 py-1">🇬🇷 Ομογένεια</span>
          <span className="rounded-full border px-3 py-1">💌 Πρόσκληση σε 3 γλώσσες</span>
          <span className="rounded-full border px-3 py-1">🏨 Ταξιδιωτικές Οδηγίες</span>
        </div>
      </div>
    </section>
  );
}
