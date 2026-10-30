import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, SectionHead } from "@/components/site";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { seoHead, langFromSearch } from "@/lib/seo";
import { listApprovedReviews, submitReview, type ApprovedReview } from "@/lib/reviews.functions";

export const Route = createFileRoute("/reviews")({
  head: ({ match }) => seoHead("/reviews", { lang: langFromSearch(match.search) }),
  loader: () => listApprovedReviews(),
  component: ReviewsPage,
});

// ─── copy ──────────────────────────────────────────────────────────────────────
const COPY = {
  el: {
    eyebrow: "Κριτικές",
    title: "Τι λένε οι χρήστες μας",
    sub: "Πραγματικές εμπειρίες από ζευγάρια και οικογένειες που χρησιμοποίησαν το Kalesma.",
    formTitle: "Αφήστε την κριτική σας",
    name: "Το όνομά σας",
    namePh: "π.χ. Μαρία & Νίκος",
    eventType: "Τύπος εκδήλωσης",
    rating: "Βαθμολογία",
    body: "Η κριτική σας",
    bodyPh: "Πώς βρήκατε την πλατφόρμα; (τουλάχιστον 10 χαρακτήρες)",
    submit: "Υποβολή κριτικής",
    submitting: "Αποστολή…",
    success: "Ευχαριστούμε! Η κριτική σας στάλθηκε και θα εμφανιστεί μόλις εγκριθεί.",
    error: "Κάτι πήγε στραβά. Προσπαθήστε ξανά.",
    noReviews: "Δεν υπάρχουν κριτικές ακόμα. Γίνετε ο πρώτος!",
    eventTypes: { wedding: "Γάμος", christening: "Βάπτιση", "kids-party": "Παιδικό πάρτι", celebration: "Εκδήλωση" },
    stars: (n: number) => "★".repeat(n) + "☆".repeat(5 - n),
  },
  en: {
    eyebrow: "Reviews",
    title: "What our users say",
    sub: "Real experiences from couples and families who used Kalesma.",
    formTitle: "Leave a review",
    name: "Your name",
    namePh: "e.g. Maria & Nikos",
    eventType: "Event type",
    rating: "Rating",
    body: "Your review",
    bodyPh: "How did you find the platform? (at least 10 characters)",
    submit: "Submit review",
    submitting: "Sending…",
    success: "Thank you! Your review has been submitted and will appear once approved.",
    error: "Something went wrong. Please try again.",
    noReviews: "No reviews yet. Be the first!",
    eventTypes: { wedding: "Wedding", christening: "Christening", "kids-party": "Kids party", celebration: "Celebration" },
    stars: (n: number) => "★".repeat(n) + "☆".repeat(5 - n),
  },
  it: {
    eyebrow: "Recensioni",
    title: "Cosa dicono i nostri utenti",
    sub: "Esperienze reali di coppie e famiglie che hanno usato Kalesma.",
    formTitle: "Lascia una recensione",
    name: "Il tuo nome",
    namePh: "es. Maria e Nikos",
    eventType: "Tipo di evento",
    rating: "Valutazione",
    body: "La tua recensione",
    bodyPh: "Come hai trovato la piattaforma? (almeno 10 caratteri)",
    submit: "Invia recensione",
    submitting: "Invio…",
    success: "Grazie! La tua recensione è stata inviata e apparirà dopo l'approvazione.",
    error: "Qualcosa è andato storto. Riprova.",
    noReviews: "Nessuna recensione ancora. Sii il primo!",
    eventTypes: { wedding: "Matrimonio", christening: "Battesimo", "kids-party": "Festa bambini", celebration: "Celebrazione" },
    stars: (n: number) => "★".repeat(n) + "☆".repeat(5 - n),
  },
} as const;

type EventType = "wedding" | "christening" | "kids-party" | "celebration";

// ─── page ──────────────────────────────────────────────────────────────────────
function ReviewsPage() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const reviews: ApprovedReview[] = Route.useLoaderData() ?? [];

  const [name, setName] = useState("");
  const [eventType, setEventType] = useState<EventType>("wedding");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"" | "sending" | "ok" | "err">("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      await submitReview({ data: { author_name: name.trim(), event_type: eventType, rating, body: body.trim() } });
      setStatus("ok");
      setName(""); setBody(""); setRating(5); setEventType("wedding");
    } catch {
      setStatus("err");
    }
  }

  return (
    <PageShell>
      {/* Approved reviews */}
      <section className="px-6 py-16 md:px-12">
        <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.sub} />
        {reviews.length === 0 ? (
          <p className="mt-10 text-center text-muted-foreground">{c.noReviews}</p>
        ) : (
          <ul className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
              <li key={r.id} className="card-elegant flex flex-col gap-3 p-5">
                <p className="text-sm text-gold" aria-label={`${r.rating} αστέρια`}>{c.stars(r.rating)}</p>
                <p className="flex-1 text-sm text-foreground">{r.body}</p>
                <div className="border-t border-border pt-3">
                  <p className="font-medium text-foreground">{r.author_name}</p>
                  <p className="text-xs text-muted-foreground">{c.eventTypes[r.event_type as EventType] ?? r.event_type}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Submission form */}
      <section className="border-t bg-muted/30 px-6 py-16 md:px-12">
        <div className="mx-auto max-w-lg">
          <h2 className="font-display text-2xl text-foreground">{c.formTitle}</h2>
          {status === "ok" ? (
            <p className="mt-6 rounded-xl bg-green-50 p-5 text-sm text-green-700">{c.success}</p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {/* Name */}
              <label className="block">
                <span className="text-sm text-muted-foreground">{c.name}</span>
                <input required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)}
                  placeholder={c.namePh}
                  className="mt-1 h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-gold" />
              </label>

              {/* Event type */}
              <label className="block">
                <span className="text-sm text-muted-foreground">{c.eventType}</span>
                <select value={eventType} onChange={(e) => setEventType(e.target.value as EventType)}
                  className="mt-1 h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus:border-gold">
                  {(["wedding", "christening", "kids-party", "celebration"] as EventType[]).map((t) => (
                    <option key={t} value={t}>{c.eventTypes[t]}</option>
                  ))}
                </select>
              </label>

              {/* Star rating */}
              <fieldset>
                <legend className="text-sm text-muted-foreground">{c.rating}</legend>
                <div className="mt-2 flex gap-1" role="group">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" aria-label={`${n} αστέρι${n === 1 ? "" : "α"}`}
                      onClick={() => setRating(n)}
                      className={`text-2xl ${n <= rating ? "text-gold" : "text-border hover:text-gold/50"}`}>★</button>
                  ))}
                </div>
              </fieldset>

              {/* Body */}
              <label className="block">
                <span className="text-sm text-muted-foreground">{c.body}</span>
                <textarea required minLength={10} maxLength={800} rows={5} value={body} onChange={(e) => setBody(e.target.value)}
                  placeholder={c.bodyPh}
                  className="mt-1 w-full resize-y rounded-xl border border-input bg-background px-4 py-3 text-base outline-none focus:border-gold" />
                <span className="mt-1 block text-right text-xs text-muted-foreground">{body.length}/800</span>
              </label>

              {status === "err" && <p className="text-sm text-destructive">{c.error}</p>}

              <Button type="submit" disabled={status === "sending"} className="btn-gold w-full py-3 text-sm">
                {status === "sending" ? c.submitting : c.submit}
              </Button>
            </form>
          )}
        </div>
      </section>
    </PageShell>
  );
}
