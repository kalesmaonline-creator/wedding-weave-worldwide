import { createFileRoute, Link } from "@tanstack/react-router";
import { seoHead, langFromSearch } from "@/lib/seo";
import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { CONTACT } from "@/lib/contact";

const COPY = {
  el: {
    eyebrow: "Ποιοι είμαστε",
    title: "Γεια σας, είμαι η Αγγελική!",
    intro: [
      "Χαίρομαι πολύ που βρίσκεστε εδώ.",
      "Το Kalesma δεν ξεκίνησε από κάποιο απρόσωπο γραφείο, αλλά από το σπίτι μου στην Πάτρα, με πολλή αγάπη και ένα πολύ προσωπικό όνειρο: να βοηθήσω κάθε ζευγάρι και κάθε οικογένεια να χαρεί τη διαδρομή προς τη γιορτή του, χωρίς το άγχος που συνήθως τη συνοδεύει.",
      "Η οργάνωση ενός γάμου ή μιας βάπτισης πρέπει να είναι μια από τις πιο όμορφες περιόδους της ζωής σας — όχι μια πηγή κούρασης με χαρτάκια που χάνονται, ατελείωτα τηλεφωνήματα για το «ποιος θα έρθει τελικά», άγχος για τα τραπέζια και περιττά έξοδα.",
      "Έφτιαξα το Kalesma ακριβώς γι’ αυτό. Για να έχετε τα πάντα μαζεμένα, όμορφα και απλά, στο κινητό σας:",
    ],
    list: [
      ["Ψηφιακά προσκλητήρια", "με στιλ, που στέλνονται με ένα κλικ στους αγαπημένους σας."],
      ["Ζωντανό RSVP & διατροφικές συνήθειες,", "ώστε να γνωρίζετε εγκαίρως ποιοι θα έρθουν και τι χρειάζονται, χωρίς να κυνηγάτε κανέναν."],
      ["Πλάνο τραπεζιών και έτοιμη λίστα για το catering", "με ένα μόνο πάτημα."],
      ["Επιλεγμένους επαγγελματίες", "με καθαρές τιμές και χωρίς κρυφές χρεώσεις."],
    ],
    promiseTitle: "Η υπόσχεσή μου",
    promise: [
      "Πίσω από αυτή την οθόνη δεν υπάρχει μια μηχανή ή ένα απρόσωπο σύστημα. Είμαι εγώ.",
      "Όταν χρειαστείτε μια βοήθεια, μια γνώμη ή απλώς μια διευκρίνιση για τη δική σας μοναδική μέρα, δεν θα μιλήσετε με κάποιο ρομπότ. Είμαι στην άλλη άκρη της γραμμής —στο τηλέφωνο ή στο WhatsApp— για να σας ακούσω και να σας βοηθήσω σαν δικός σας άνθρωπος.",
      "Σας εύχομαι ολόψυχα η μέρα της γιορτής σας να είναι ακριβώς όπως την ονειρευτήκατε: γεμάτη χαμόγελα, αγάπη και ανθρώπους που σας αγαπούν!",
    ],
    sign: "Με πολλή αγάπη,", ps: "Μη διστάσετε να μου στείλετε μήνυμα όποτε θέλετε!",
    wa: "Μιλήστε μου στο WhatsApp", call: "Τηλέφωνο", create: "Φτιάξτε την πρόσκλησή σας",
  },
  en: {
    eyebrow: "About us",
    title: "Hi, I'm Angeliki!",
    intro: [
      "I'm so glad you're here.",
      "Kalesma didn't start in some faceless office, but at my home in Patras, with a lot of love and a very personal dream: to help every couple and every family enjoy the journey to their celebration, without the stress that usually comes with it.",
      "Planning a wedding or a christening should be one of the most beautiful times of your life — not a source of exhaustion with lost notes, endless calls about “who's actually coming”, worry about tables and unnecessary costs.",
      "That's exactly why I created Kalesma. So you have everything together, beautiful and simple, on your phone:",
    ],
    list: [
      ["Digital invitations", "with style, sent to your loved ones in one click."],
      ["Live RSVP & dietary needs,", "so you know in time who's coming and what they need, without chasing anyone."],
      ["Seating plan and a ready catering list", "with a single tap."],
      ["Selected professionals", "with clear prices and no hidden fees."],
    ],
    promiseTitle: "My promise",
    promise: [
      "Behind this screen there's no machine or faceless system. It's me.",
      "Whenever you need help, an opinion or just a quick answer about your special day, you won't be talking to a robot. I'm on the other end of the line — by phone or WhatsApp — to listen and help you like one of your own.",
      "I wholeheartedly wish your celebration day to be exactly as you dreamed it: full of smiles, love and people who love you!",
    ],
    sign: "With love,", ps: "Feel free to message me anytime!",
    wa: "Chat with me on WhatsApp", call: "Phone", create: "Create your invitation",
  },
  it: {
    eyebrow: "Chi siamo",
    title: "Ciao, sono Angeliki!",
    intro: [
      "Sono davvero felice che tu sia qui.",
      "Kalesma non è nato in un ufficio impersonale, ma a casa mia a Patrasso, con tanto amore e un sogno molto personale: aiutare ogni coppia e ogni famiglia a godersi il percorso verso la propria festa, senza lo stress che di solito lo accompagna.",
      "Organizzare un matrimonio o un battesimo dovrebbe essere uno dei periodi più belli della vita — non una fonte di fatica tra foglietti persi, telefonate infinite su “chi verrà davvero”, ansia per i tavoli e spese inutili.",
      "Ho creato Kalesma proprio per questo. Per avere tutto riunito, bello e semplice, sul tuo telefono:",
    ],
    list: [
      ["Inviti digitali", "con stile, inviati ai tuoi cari con un clic."],
      ["RSVP in tempo reale ed esigenze alimentari,", "per sapere in tempo chi verrà e di cosa ha bisogno, senza rincorrere nessuno."],
      ["Piano dei tavoli e lista pronta per il catering", "con un solo tocco."],
      ["Professionisti selezionati", "con prezzi chiari e senza costi nascosti."],
    ],
    promiseTitle: "La mia promessa",
    promise: [
      "Dietro questo schermo non c'è una macchina né un sistema impersonale. Ci sono io.",
      "Quando avrai bisogno di aiuto, di un parere o di un semplice chiarimento sul tuo giorno speciale, non parlerai con un robot. Sono dall'altra parte della linea — al telefono o su WhatsApp — per ascoltarti e aiutarti come una persona di famiglia.",
      "Ti auguro di cuore che il giorno della tua festa sia esattamente come l'hai sognato: pieno di sorrisi, amore e persone che ti vogliono bene!",
    ],
    sign: "Con tanto affetto,", ps: "Scrivimi quando vuoi!",
    wa: "Scrivimi su WhatsApp", call: "Telefono", create: "Crea il tuo invito",
  },
} as const;

export const Route = createFileRoute("/about")({
  head: ({ match }) => seoHead("/about", { lang: langFromSearch(match.search) }),
  component: AboutPage,
});

function AboutPage() {
  const { lang } = useI18n();
  const c = COPY[lang as keyof typeof COPY] ?? COPY.el;
  return (
    <PageShell>
      <article className="mx-auto max-w-2xl px-6 py-14 md:px-12">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">{c.eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl">{c.title}</h1>
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-foreground/85">
          {c.intro.map((p) => <p key={p}>{p}</p>)}
        </div>
        <ul className="mt-6 space-y-3 rounded-xl border bg-card p-6 text-base leading-relaxed">
          {c.list.map(([b, r]) => (
            <li key={b} className="flex gap-3"><span aria-hidden className="text-gold">♥</span><span><strong>{b}</strong> {r}</span></li>
          ))}
        </ul>
        <h2 className="mt-12 font-display text-2xl">{c.promiseTitle}</h2>
        <div className="mt-4 space-y-5 text-lg leading-relaxed text-foreground/85">
          {c.promise.map((p) => <p key={p}>{p}</p>)}
        </div>
        <p className="mt-10 italic text-muted-foreground">{c.sign}</p>
        <p className="font-display text-2xl">Αγγελική Καρβέλα</p>
        <p className="mt-1 text-sm italic text-muted-foreground">{c.ps}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex min-h-12 items-center rounded-md px-5 text-sm font-semibold">{c.wa}</a>
          <a href={CONTACT.phoneHref} className="inline-flex min-h-12 items-center rounded-md border px-5 text-sm font-semibold hover:bg-muted">{c.call}: {CONTACT.phoneDisplay}</a>
          <Link to="/create" className="inline-flex min-h-12 items-center rounded-md border px-5 text-sm font-semibold hover:bg-muted">{c.create}</Link>
        </div>
      </article>
    </PageShell>
  );
}
