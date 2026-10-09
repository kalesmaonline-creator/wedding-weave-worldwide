import { useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Heart, Images, MapPin, Star } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useI18n } from '@/lib/i18n';
import { useSession } from '@/lib/auth';
import { listFavorites, toggleFavorite } from '@/lib/planner.functions';
import { createQuoteRequest } from '@/lib/quotes.functions';
import { directoryCopy, sampleVendors, type SampleVendor } from '@/lib/vendors';

const favLabel = { el: 'Αποθήκευση στα αγαπημένα', en: 'Save to favorites', it: 'Salva nei preferiti' } as const;

export function VendorDirectory() {
  const { t, lang } = useI18n();
  const c = directoryCopy[lang];
  const { session } = useSession();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const listFn = useServerFn(listFavorites);
  const toggleFn = useServerFn(toggleFavorite);
  const favs = useQuery({ queryKey: ['favorites'], queryFn: () => listFn({ data: { scope: 'mine' } }), enabled: !!session, retry: false });
  const toggleFav = async (id: string) => {
    if (!session) { navigate({ to: '/auth' }); return; }
    try {
      await toggleFn({ data: { vendorId: id, on: !favs.data?.includes(id) } });
      qc.invalidateQueries({ queryKey: ['favorites'] });
    } catch { /* favorites become available after activation */ }
  };
  const [category, setCategory] = useState<number | null>(null);
  const [selected, setSelected] = useState<SampleVendor | null>(null);
  const [mode, setMode] = useState<'gallery' | 'request'>('gallery');
  const [image, setImage] = useState(0);
  const open = (vendor: SampleVendor, view: typeof mode) => { setSelected(vendor); setMode(view); setImage(0); };
  const visible = sampleVendors.filter(v => category === null || v.categories.includes(category));
  return <>
    <div className="flex flex-wrap justify-center gap-2" aria-label={t.nav.professionals}>
      {[c.all, ...t.vendors.cats].map((label, i) => <Button key={label} variant={category === (i === 0 ? null : i - 1) ? 'default' : 'outline'} className="h-auto min-h-10 whitespace-normal" aria-pressed={category === (i === 0 ? null : i - 1)} onClick={() => setCategory(i === 0 ? null : i - 1)}>{label}</Button>)}
    </div>
    <p className="mx-auto mt-5 max-w-2xl text-center text-xs text-muted-foreground">{c.sampleNote}</p>
    <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {visible.map(v => <article key={v.id} className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-soft">
        <div className="relative">
          <img src={v.images[0]} alt={`${v.name} — ${c.sample}`} width={1024} height={768} loading="lazy" className="aspect-[4/3] w-full object-cover" />
          <span className="absolute bottom-3 left-3 rounded bg-card px-2 py-1 text-xs text-foreground">{c.sample}</span>
          <Button type="button" size="icon" variant="outline" className="absolute right-3 top-3 z-10 bg-card" aria-label={favLabel[lang]} title={favLabel[lang]} aria-pressed={!!favs.data?.includes(v.id)} onClick={() => toggleFav(v.id)}><Heart className={favs.data?.includes(v.id) ? 'fill-gold text-gold' : ''} /></Button>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="text-xs text-muted-foreground">{v.categories.map(n => t.vendors.cats[n]).join(' · ')}</p>
          <h2 className="mt-2 font-display text-2xl text-foreground">{v.name}</h2>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{v.location[lang]}</span>
            <span className="inline-flex items-center gap-1" title={c.rating}><Star className="h-4 w-4 text-gold" />{v.rating}</span>
          </div>
          <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{v.description[lang]}</p>
          <div className="mt-5 flex flex-col gap-2">
            <Button variant="outline" onClick={() => open(v, 'gallery')}><Images />{c.gallery}</Button>
            <Button className="h-auto min-h-11 whitespace-normal bg-gold text-gold-foreground hover:bg-gold/90" onClick={() => open(v, 'request')}>{c.request}</Button>
          </div>
        </div>
      </article>)}
    </div>
    {visible.length === 0 && <p className="py-16 text-center text-muted-foreground">{c.empty}</p>}
    <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-muted-foreground">{c.commission}</p>
    <Dialog open={selected !== null} onOpenChange={value => { if (!value) setSelected(null); }}>
      <DialogContent closeLabel={c.close} className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
        <DialogTitle className="pr-8 font-display text-2xl">{selected?.name}</DialogTitle>
        <DialogDescription>{mode === 'gallery' ? c.sampleNote : c.demoForm}</DialogDescription>
        {selected && (mode === 'gallery' ? <>
          <img src={selected.images[image]} width={1024} height={768} alt={`${selected.name} — ${c.gallery} ${image + 1}`} className="aspect-[4/3] w-full rounded-md object-cover" />
          <div className="flex items-center justify-between">
            <Button variant="outline" size="icon" aria-label={c.previous} title={c.previous} onClick={() => setImage(n => (n - 1 + selected.images.length) % selected.images.length)}><ChevronLeft /></Button>
            <span className="text-sm text-muted-foreground">{image + 1} / {selected.images.length}</span>
            <Button variant="outline" size="icon" aria-label={c.next} title={c.next} onClick={() => setImage(n => (n + 1) % selected.images.length)}><ChevronRight /></Button>
          </div>
          <Button className="h-auto min-h-10 whitespace-normal" onClick={() => setMode('request')}>{c.request}</Button>
        </> : <SampleRequest key={selected.id} vendor={selected} />)}
      </DialogContent>
    </Dialog>
  </>;
}

const reqCopy = {
  el: { sent: 'Το αίτημα στάλθηκε! Η ομάδα Kalesma το προωθεί στον επαγγελματία. Θα δείτε την απάντηση στα «Τα αιτήματά μου».', mine: 'Τα αιτήματά μου', signIn: 'Συνδεθείτε για να στείλετε αίτημα', guests: 'Αριθμός καλεσμένων', err: 'Το αίτημα δεν στάλθηκε. Δοκιμάστε ξανά αργότερα.', send: 'Αποστολή αιτήματος', busy: 'Αποστολή…' },
  en: { sent: 'Request sent! The Kalesma team forwards it to the professional. You will see the reply in “My requests”.', mine: 'My requests', signIn: 'Sign in to send a request', guests: 'Number of guests', err: 'The request was not sent. Please try again later.', send: 'Send request', busy: 'Sending…' },
  it: { sent: 'Richiesta inviata! Il team Kalesma la inoltra al professionista. Vedrai la risposta in “Le mie richieste”.', mine: 'Le mie richieste', signIn: 'Accedi per inviare una richiesta', guests: 'Numero di invitati', err: 'La richiesta non è stata inviata. Riprova più tardi.', send: 'Invia richiesta', busy: 'Invio…' },
} as const;

function SampleRequest({ vendor }: { vendor: SampleVendor }) {
  const { lang } = useI18n();
  const c = directoryCopy[lang];
  const r = reqCopy[lang];
  const { session } = useSession();
  const createFn = useServerFn(createQuoteRequest);
  const [kind, setKind] = useState<'quote' | 'booking'>('quote');
  const [values, setValues] = useState({ date: '', guests: '', message: '' });
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setState('busy');
    try {
      await createFn({ data: { vendorId: vendor.id, vendorName: vendor.name, kind, eventDate: values.date, guests: values.guests ? Number(values.guests) : null, message: values.message } });
      setState('sent');
    } catch { setState('error'); }
  };
  if (!session) return <div className="space-y-3"><Link to="/auth" className="btn-gold inline-block px-5 py-2.5 text-sm">{r.signIn}</Link><p className="text-xs text-muted-foreground">{c.commission}</p></div>;
  if (state === 'sent') return <div className="space-y-3"><p role="status" className="text-sm text-foreground">{r.sent}</p><Link to="/requests" className="text-sm text-gold underline">{r.mine}</Link></div>;
  return <form onSubmit={submit} className="space-y-4">
    <div className="grid grid-cols-2 gap-2">{(['quote', 'booking'] as const).map(k => <Button type="button" key={k} variant={kind === k ? 'default' : 'outline'} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === 'quote' ? c.quote : c.booking}</Button>)}</div>
    <label className="block text-sm">{c.date}<input required type="date" value={values.date} onChange={e => setValues(v => ({ ...v, date: e.target.value }))} className="input-elegant mt-1" /></label>
    <label className="block text-sm">{r.guests}<input type="number" min={1} max={2000} value={values.guests} onChange={e => setValues(v => ({ ...v, guests: e.target.value }))} className="input-elegant mt-1" /></label>
    <label className="block text-sm">{c.message}<textarea required maxLength={2000} rows={3} value={values.message} onChange={e => setValues(v => ({ ...v, message: e.target.value }))} className="input-elegant mt-1" /></label>
    <label className="flex items-start gap-2 text-xs text-muted-foreground"><input required type="checkbox" className="mt-0.5 shrink-0 accent-primary" />{c.accept}</label>
    <Button type="submit" disabled={state === 'busy'} className="h-auto min-h-10 w-full whitespace-normal">{state === 'busy' ? r.busy : r.send}</Button>
    {state === 'error' && <p role="alert" className="text-sm text-destructive">{r.err}</p>}
    <p className="text-xs leading-relaxed text-muted-foreground">{c.commission}</p>
  </form>;
}
