import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

const COPY = {
  el: {
    h: "Για δημιουργούς περιεχομένου",
    p: "Δημιουργείτε περιεχόμενο για γάμους, βάπτιση ή lifestyle; Συνεργαστείτε μαζί μας χωρίς κόστος.",
    items: [
      "Δωρεάν Premium για να δείξετε το προσκλητήριο στο κοινό σας",
      "20% προμήθεια σε κάθε αγορά μέσω του προσωπικού σας συνδέσμου",
      "Προβολή του προφίλ σας στα κανάλια της Kalesma",
    ],
    cta: "Αίτηση δημιουργού",
  },
  en: {
    h: "For content creators",
    p: "Do you create wedding, christening or lifestyle content? Partner with us at no cost.",
    items: [
      "Free Premium to show the invitation to your audience",
      "20% commission on every purchase through your personal link",
      "Your profile featured on Kalesma's channels",
    ],
    cta: "Apply as a creator",
  },
  it: {
    h: "Per content creator",
    p: "Crei contenuti su matrimoni, battesimi o lifestyle? Collabora con noi senza costi.",
    items: [
      "Premium gratuito per mostrare la partecipazione al tuo pubblico",
      "20% di commissione su ogni acquisto tramite il tuo link personale",
      "Il tuo profilo in evidenza sui canali di Kalesma",
    ],
    cta: "Candidati come creator",
  },
} as const;

export function CreatorsSection() {
  const { lang } = useI18n();
  const c = COPY[lang as keyof typeof COPY] ?? COPY.el;
  return (
    <section className="mt-14 card-elegant p-6" aria-labelledby="creators">
      <h2 id="creators" className="font-display text-3xl">{c.h}</h2>
      <p className="mt-3 text-muted-foreground">{c.p}</p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        {c.items.map((i) => <li key={i}>{i}</li>)}
      </ul>
      <Link to="/partner" className="btn-gold mt-6 inline-block px-6 py-3">{c.cta}</Link>
    </section>
  );
}
