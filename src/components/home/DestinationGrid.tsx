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
    title: "Ιόνιο",
    subtitle: "Κέρκυρα · Λευκάδα · Ζάκυνθος",
    emoji: "🫒",
    bg: "from-emerald-50 to-green-100 dark:from-emerald-950/40 dark:to-green-900/40",
    accent: "#059669",
  },
  {
    title: "Κρήτη",
    subtitle: "Χανιά · Ελούντα · Ηράκλειο",
    emoji: "🏺",
    bg: "from-amber-50 to-orange-100 dark:from-amber-950/40 dark:to-orange-900/40",
    accent: "#d97706",
  },
  {
    title: "Ηπειρωτική & Χαλκιδική",
    subtitle: "Αθηναϊκή Ριβιέρα · Πήλιο · Χαλκιδική",
    emoji: "⛰️",
    bg: "from-violet-50 to-purple-100 dark:from-violet-950/40 dark:to-purple-900/40",
    accent: "#7c3aed",
  },
];

/**
 * Visual 4-card grid for destination wedding regions.
 * Add <DestinationGrid /> to the homepage after the features section.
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
