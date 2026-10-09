import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { mapLinks } from "@/lib/event-info";
import { AddToCalendar, Countdown, GuestInfo } from "@/components/EventExtras";

export const Route = createFileRoute("/rsvp/$token")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "RSVP — Kalesma" },
      { name: "description", content: "Respond to your wedding invitation on Kalesma." },
      { property: "og:title", content: "RSVP — Kalesma" },
      { property: "og:description", content: "You're invited! Let the couple know if you can attend." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RsvpPage,
});

function RsvpPage() {
  const { t } = useI18n();
  const [attend, setAttend] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [guests, setGuests] = useState(1);
  const [diet, setDiet] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setErr(t.rsvp.nameReq);
    setErr("");
    setSent(true);
  };

  const places = [
    { label: t.rsvp.ceremony, place: t.rsvp.ceremonyPlace, q: "Ιερός Ναός Αγίου Νικολάου Αναβύσσος" },
    { label: t.rsvp.reception, place: t.rsvp.receptionPlace, q: "Κτήμα Ορίζοντες Κορωπί" },
  ];

  return (
    <PageShell>
      <div className="mx-auto max-w-xl px-6 py-16 text-center">
        <span className="rounded-full bg-gold/15 px-3 py-1 text-xs text-gold">{t.rsvp.demo}</span>
        <p className="mt-6 text-muted-foreground">{t.rsvp.invited}</p>
        <h1 className="mt-2 font-display text-5xl text-foreground">{t.rsvp.title}</h1>
        <p className="eyebrow mt-4">{t.rsvp.date}</p>
        <p className="mt-4 text-sm text-muted-foreground">{t.rsvp.deadline}</p>
        <Countdown />
        <Link to="/guestbook/$event" params={{ event: "maria-nikos" }} className="btn-outline-navy mt-6 inline-block px-6 py-2 text-sm">{t.guestbook.open}</Link>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {places.map((p) => (
            <div key={p.label} className="card-elegant p-5 text-left">
              <h2 className="font-display text-xl text-foreground">{p.label}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{p.place}</p>
              <p className="mt-3 inline-flex items-center gap-1 text-sm text-foreground"><MapPin className="h-4 w-4 text-gold" /> {t.rsvp.directions}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                {(["google", "apple", "waze"] as const).map((k) => (
                  <a key={k} href={mapLinks(p.q)[k]} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                    {k === "google" ? "Google Maps" : k === "apple" ? "Apple Maps" : "Waze"}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="card-elegant mt-8 p-6 text-left">
          {sent ? (
            <div className="text-center">
              <p className="font-display text-2xl text-foreground">{attend ? t.rsvp.thanksYes : t.rsvp.thanksNo}</p>
              {attend && <AddToCalendar />}
              <button type="button" onClick={() => setSent(false)} className="btn-outline-navy mt-6 px-6 py-2 text-sm">{t.rsvp.change}</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h2 className="text-center font-display text-2xl text-foreground">{t.rsvp.question}</h2>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setAttend(true)} className={`py-3 text-sm ${attend === true ? "btn-gold" : "btn-outline-navy"}`}>{t.rsvp.yes}</button>
                <button type="button" onClick={() => setAttend(false)} className={`py-3 text-sm ${attend === false ? "btn-gold" : "btn-outline-navy"}`}>{t.rsvp.no}</button>
              </div>
              {attend !== null && (
                <>
                  <label className="block">
                    <span className="text-sm text-foreground">{t.rsvp.name}</span>
                    <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} className="input-elegant mt-1" />
                    {err && <span className="mt-1 block text-xs text-destructive">{err}</span>}
                  </label>
                  {attend && (
                    <>
                      <label className="block">
                        <span className="text-sm text-foreground">{t.rsvp.guests}</span>
                        <input type="number" min={1} max={10} value={guests} onChange={(e) => setGuests(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} className="input-elegant mt-1" />
                      </label>
                      <label className="block">
                        <span className="text-sm text-foreground">{t.rsvp.diet}</span>
                        <input value={diet} maxLength={200} onChange={(e) => setDiet(e.target.value)} className="input-elegant mt-1" />
                      </label>
                    </>
                  )}
                  <button type="submit" className="btn-gold w-full py-3">{t.rsvp.send}</button>
                </>
              )}
            </form>
          )}
        </div>
        <GuestInfo />
      </div>
    </PageShell>
  );
}
