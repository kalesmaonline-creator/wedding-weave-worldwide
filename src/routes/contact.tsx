import { seoHead, langFromSearch } from "@/lib/seo";
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { PageShell, SectionHead, SocialLinks } from '@/components/site';
import { useI18n, type Lang } from '@/lib/i18n';
import { ContactLinks } from '@/components/ContactLinks';

const COPY = {
  en: {
    eyebrow: 'Contact', title: 'Talk to us', subtitle: 'Questions about plans, professionals or your event? Send us a message and we reply within one business day.',
    name: 'Full name', email: 'Email', message: 'Your message', send: 'Send message', sending: 'Sending…',
    follow: 'Follow us', ok: 'Thank you! We received your message and will reply soon.', err: 'Something went wrong. Please try again or email us at kalesmaonline@gmail.com.',
    address: 'Headquarters', addressValue: 'Karaiskaki 4, Mintilogli, Patras, Greece',
  },
  el: {
    eyebrow: 'Επικοινωνία', title: 'Μιλήστε μας', subtitle: 'Ερωτήσεις για πακέτα, επαγγελματίες ή την εκδήλωσή σας; Στείλτε μας μήνυμα και απαντάμε εντός μίας εργάσιμης ημέρας.',
    name: 'Ονοματεπώνυμο', email: 'Email', message: 'Το μήνυμά σας', send: 'Αποστολή μηνύματος', sending: 'Αποστολή…',
    follow: 'Ακολουθήστε μας', ok: 'Ευχαριστούμε! Λάβαμε το μήνυμά σας και θα απαντήσουμε σύντομα.', err: 'Κάτι πήγε στραβά. Δοκιμάστε ξανά ή γράψτε μας στο kalesmaonline@gmail.com.',
    address: 'Έδρα', addressValue: 'Καραϊσκάκη 4, Μιντιλόγλι, Πάτρα',
  },
  it: {
    eyebrow: 'Contatti', title: 'Parla con noi', subtitle: 'Domande su piani, professionisti o il tuo evento? Inviaci un messaggio e rispondiamo entro un giorno lavorativo.',
    name: 'Nome e cognome', email: 'Email', message: 'Il tuo messaggio', send: 'Invia messaggio', sending: 'Invio…',
    follow: 'Seguici', ok: 'Grazie! Abbiamo ricevuto il tuo messaggio e risponderemo presto.', err: 'Qualcosa è andato storto. Riprova o scrivici a kalesmaonline@gmail.com.',
    address: 'Sede', addressValue: 'Karaiskaki 4, Mintilogli, Patrasso, Grecia',
  },
} as const;

export const Route = createFileRoute('/contact')({
  head: ({ match }) => seoHead("/contact", { lang: langFromSearch(match.search) }),
  component: ContactPage,
});

function ContactPage() {
  const { lang } = useI18n();
  const c = COPY[lang as keyof typeof COPY] ?? COPY.en;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      setState(res.ok ? 'ok' : 'err');
    } catch {
      setState('err');
    }
  }

  const input = 'w-full rounded-md border border-input bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50';
  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-6 py-14 md:px-12">
        <SectionHead eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} as="h1" />
        {state === 'ok' ? (
          <p className="mt-10 rounded-md border border-gold/40 bg-gold/10 px-5 py-4 text-sm">{c.ok}</p>
        ) : (
          <form onSubmit={submit} className="mt-10 space-y-5">
            <div>
              <label htmlFor="c-name" className="mb-1.5 block text-sm font-medium">{c.name}</label>
              <input id="c-name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={input} />
            </div>
            <div>
              <label htmlFor="c-email" className="mb-1.5 block text-sm font-medium">{c.email}</label>
              <input id="c-email" type="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
            </div>
            <div>
              <label htmlFor="c-msg" className="mb-1.5 block text-sm font-medium">{c.message}</label>
              <textarea id="c-msg" required maxLength={4000} rows={6} value={message} onChange={(e) => setMessage(e.target.value)} className={input} />
            </div>
            {state === 'err' && <p className="text-sm text-destructive">{c.err}</p>}
            <button type="submit" disabled={state === 'sending'} className="btn-gold px-6 py-3 text-sm disabled:opacity-60">
              {state === 'sending' ? c.sending : c.send}
            </button>
          </form>
        )}
        <div className="mt-12 border-t pt-8 text-center">
          <ContactLinks lang={lang as Lang} className="mb-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm" linkClass="btn-outline-navy px-5 py-2.5" />
          <p className="eyebrow">{c.follow}</p>
          <SocialLinks className="mt-4 justify-center text-sm" linkClass="btn-outline-navy px-5 py-2.5" />
          <p className="mt-3 text-xs text-muted-foreground">@kalesma.online</p>
          <p className="mt-4 text-xs text-muted-foreground">{c.address}: {c.addressValue}</p>
        </div>
      </section>
    </PageShell>
  );
}
