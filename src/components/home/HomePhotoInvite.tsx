import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { SignatureFront } from "@/components/invitation-designs";
import photo from "@/assets/home-optimized/demo-santorini-800.webp.asset.json";
import type { Lang } from "@/lib/i18n";

const COPY = {
  el: {
    eyebrow: "Η δική σας φωτογραφία", title: "Η φωτογραφία σας, πάνω στο προσκλητήριο",
    text: "Ανεβάστε μια φωτογραφία σας και το προσκλητήριο γίνεται προσωπικό: τα ονόματα, η ημερομηνία και το RSVP πάνω στη δική σας στιγμή.",
    points: ["Χωρίς γραφίστα, έτοιμο σε λίγα λεπτά", "Φαίνεται τέλεια στο κινητό των καλεσμένων", "Η ίδια εικόνα και για εκτύπωση"],
    cta: "Φτιάξτε το με τη φωτογραφία σας",
    eyebrowCard: "Παντρευόμαστε", names: "Μαρία & Νίκος", date: "12 Σεπτεμβρίου 2027", place: "Σαντορίνη",
    msg: "Με χαρά σας προσκαλούμε να γιορτάσετε μαζί μας.",
  },
  en: {
    eyebrow: "Your own photo", title: "Your photo, right on the invitation",
    text: "Upload a photo of the two of you and the invitation becomes personal: names, date and RSVP over your own moment.",
    points: ["No designer needed, ready in minutes", "Looks perfect on your guests' phones", "The same image for print"],
    cta: "Make it with your photo",
    eyebrowCard: "We are getting married", names: "Maria & Nick", date: "12 September 2027", place: "Santorini",
    msg: "We joyfully invite you to celebrate with us.",
  },
  it: {
    eyebrow: "La vostra foto", title: "La vostra foto, sull'invito",
    text: "Caricate una foto vostra e l'invito diventa personale: nomi, data e RSVP sul vostro momento.",
    points: ["Senza grafico, pronto in pochi minuti", "Perfetto sul telefono degli ospiti", "La stessa immagine anche per la stampa"],
    cta: "Create l'invito con la vostra foto",
    eyebrowCard: "Ci sposiamo", names: "Maria & Nicola", date: "12 settembre 2027", place: "Santorini",
    msg: "Siamo felici di invitarvi a festeggiare con noi.",
  },
} as const;

/** Shows the photo-on-invitation feature: a sample card over a wedding photo. */
export function HomePhotoInvite({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return (
    <section aria-labelledby="photo-invite" className="border-b bg-card px-5 py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-2">
        <div className="mx-auto w-full max-w-[300px] md:order-2">
          <SignatureFront id="photo-frame" className="rounded-2xl shadow-elegant" names={c.names} eyebrow={c.eyebrowCard} message={c.msg} dateText={c.date} places={[{ value: c.place }]} photo={photo.url} />
        </div>
        <div className="md:order-1">
          <p className="text-xs font-medium uppercase tracking-widest text-gold">{c.eyebrow}</p>
          <h2 id="photo-invite" className="mt-2 font-display text-3xl">{c.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {c.points.map((pt) => <li key={pt} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />{pt}</li>)}
          </ul>
          <Link to="/create" className="btn-gold mt-6 inline-flex px-6 py-3.5">{c.cta}</Link>
        </div>
      </div>
    </section>
  );
}
