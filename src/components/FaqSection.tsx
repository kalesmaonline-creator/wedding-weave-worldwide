import { Link } from "@tanstack/react-router";
import type { Lang } from "@/lib/i18n";
import { ContactLinks } from "@/components/ContactLinks";

type Item = { q: string; a: string };

const COPY: Record<Lang, { title: string; help: string; items: Item[] }> = {
  el: {
    title: "Συχνές ερωτήσεις",
    help: "Δεν βρήκατε απάντηση; Μιλήστε μαζί μας:",
    items: [
      { q: "Χρειάζεται πιστωτική κάρτα για να ξεκινήσω;", a: "Όχι. Το δωρεάν πακέτο περιλαμβάνει έως 20 καλεσμένους, ψηφιακό προσκλητήριο και ιδιωτικό RSVP και δεν ζητά κάρτα." },
      { q: "Πώς πληρώνω ένα πακέτο;", a: "Με PayPal, IRIS ή τραπεζική μεταφορά. Μόλις η ομάδα μας επιβεβαιώσει την πληρωμή, το πακέτο ενεργοποιείται στον λογαριασμό σας. Η πληρωμή γίνεται μία φορά ανά εκδήλωση." },
      { q: "Πόσους καλεσμένους καλύπτει κάθε πακέτο;", a: "Δωρεάν έως 20, Basic έως 150 και Premium χωρίς όριο. Το Premium αφαιρεί και το διακριτικό σήμα Kalesma από το προσκλητήριο." },
      { q: "Μπορώ να πάρω πίσω τα χρήματά μου;", a: "Ναι. Προσφέρουμε εγγύηση επιστροφής χρημάτων 14 ημερών από την ημερομηνία της παραγγελίας. Δείτε την Πολιτική Επιστροφών." },
      { q: "Τι γίνεται με τα δεδομένα των καλεσμένων μου;", a: "Κάθε καλεσμένος έχει δικό του ιδιωτικό σύνδεσμο και μπορείτε να διαγράψετε τα δεδομένα των καλεσμένων σας με ένα κλικ." },
    ],
  },
  en: {
    title: "Frequently asked questions",
    help: "Can't find an answer? Talk to us:",
    items: [
      { q: "Do I need a credit card to start?", a: "No. The free package includes up to 20 guests, a digital invitation and private RSVP, and does not ask for a card." },
      { q: "How do I pay for a package?", a: "By PayPal, IRIS or bank transfer. Once our team confirms the payment, the package is activated on your account. You pay once per event." },
      { q: "How many guests does each package cover?", a: "Free up to 20, Basic up to 150 and Premium unlimited. Premium also removes the discreet Kalesma branding from your invitation." },
      { q: "Can I get my money back?", a: "Yes. We offer a 14-day money-back guarantee from your order date. See the Refund Policy." },
      { q: "What happens to my guests' data?", a: "Each guest has their own private link, and you can delete your guest data with one click." },
    ],
  },
  it: {
    title: "Domande frequenti",
    help: "Non trovi la risposta? Parla con noi:",
    items: [
      { q: "Serve una carta di credito per iniziare?", a: "No. Il pacchetto gratuito include fino a 20 invitati, invito digitale e RSVP privato e non richiede una carta." },
      { q: "Come pago un pacchetto?", a: "Con PayPal, IRIS o bonifico bancario. Appena il nostro team conferma il pagamento, il pacchetto viene attivato sul tuo account. Si paga una sola volta per evento." },
      { q: "Quanti invitati copre ogni pacchetto?", a: "Gratis fino a 20, Basic fino a 150 e Premium senza limite. Il Premium rimuove anche la firma discreta di Kalesma dall'invito." },
      { q: "Posso riavere i miei soldi?", a: "Sì. Offriamo una garanzia di rimborso di 14 giorni dalla data dell'ordine. Vedi la Politica di Rimborso." },
      { q: "Che fine fanno i dati dei miei invitati?", a: "Ogni invitato ha un link privato e puoi eliminare i dati degli invitati con un clic." },
    ],
  },
};

/** FAQPage structured data built from the same visible questions, so it never drifts from the page. */
export function faqJsonLd(lang: Lang): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: COPY[lang].items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
  });
}

export function FaqSection({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return (
    <section id="faq" className="border-y bg-card px-5 py-12">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center font-display text-3xl">{c.title}</h2>
        <div className="mt-8 divide-y rounded-lg border bg-background">
          {c.items.map((it) => (
            <details key={it.q} className="group px-5 py-4">
              <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-4 font-medium">
                <span>{it.q}</span>
                <span aria-hidden="true" className="text-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{it.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-8 flex flex-col items-center gap-3 text-sm text-muted-foreground">
          <p>{c.help}</p>
          <ContactLinks lang={lang} className="flex flex-wrap justify-center gap-x-6 gap-y-2" linkClass="font-medium text-foreground hover:text-gold" />
          <Link to="/refund" className="text-xs underline underline-offset-4 hover:text-foreground">{lang === "el" ? "Πολιτική Επιστροφών" : lang === "it" ? "Politica di Rimborso" : "Refund Policy"}</Link>
        </div>
      </div>
    </section>
  );
}
