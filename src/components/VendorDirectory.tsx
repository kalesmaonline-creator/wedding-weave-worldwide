import { STATIC_VENDOR_PHOTOS } from "@/lib/vendor-static-photos";
import { useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Heart, Images, MapPin, Star } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { dictionaries, useI18n } from '@/lib/i18n';
import { useSession } from '@/lib/auth';
import { listFavorites, toggleFavorite } from '@/lib/planner.functions';
import { createQuoteRequest } from '@/lib/quotes.functions';
import { questionsFor, YESNO } from '@/lib/quote-questions';
import { launchCopy } from '@/lib/launch-copy';
import { directoryCopy, sampleVendors, type SampleVendor } from '@/lib/vendors';

const favLabel = { el: 'Αποθήκευση στα αγαπημένα', en: 'Save to favorites', it: 'Salva nei preferiti' } as const;

/** Unified card for both approved real vendor profiles and the sample catalog. */
type Card = {
  id: string; name: string; cats: number[]; location: string; description: string;
  image: string | null; rating: number | string | null; real: boolean; partner?: boolean; images?: string[]; logo?: string | null;
  priceFrom: number | null; packages: string | null; portfolioUrl: string | null; website?: string | null; social?: string | null;
  sample: SampleVendor | null; pro?: boolean;
};

type ProfileRow = {
  id: string; business_name: string; category: string | null; categories: string[] | null; city: string | null;
  description: string | null; price_from: number | null; packages: string | null; portfolio_url: string | null; website?: string | null; social_url?: string | null;
  logo_path: string | null; photo_paths: string[] | null; media_approved: boolean; pro_until?: string | null;
};

const CATEGORY_IDS: Record<string, number> = { photography: 0, music: 1, venue: 2, catering: 3, flowers: 4, planning: 5, beauty: 6, cakes: 7, favors: 8, hotel: 9, stationery: 10, bridal: 11, jewelry: 12, 'photo-booth': 13, 'wedding-planner': 14, 'mobile-bar': 15, 'wedding-transport': 16, 'live-music': 17, fireworks: 18 };
// Applications store the localized label; map it back to its category index in any language.
const catIndex = (v: string) => CATEGORY_IDS[v] ?? (['en', 'el', 'it'] as const).map((l) => dictionaries[l].vendors.cats.indexOf(v)).find((i) => i >= 0);

function toCard(p: ProfileRow, fallbackName: string, fallbackCat: string, fallbackDesc: string): Card {
  // Prefer the multi-category array; fall back to single category for legacy rows.
  const rawCats: string[] = (p.categories && p.categories.length > 0)
    ? p.categories
    : p.category ? [p.category] : [];
  const cats = rawCats.map(c => catIndex(c)).filter((n): n is number => n !== undefined);
  // Uploaded media shows only after admin approval (also enforced by the media endpoint).
  const mediaUrl = (path: string) => `/api/public/vendor-media?id=${p.id}&path=${encodeURIComponent(path)}`;
  const media = [...(STATIC_VENDOR_PHOTOS[p.id] ?? []), ...(p.media_approved ? (p.photo_paths ?? []).map(mediaUrl) : [])];
  const logoUrl = p.media_approved && p.logo_path ? mediaUrl(p.logo_path) : null;
  return {
    id: `v:${p.id}`, name: p.business_name || fallbackName,
    cats: cats.length ? cats : [0], location: p.city || '', description: p.description || fallbackDesc,
    image: media[0] ?? null, images: media, logo: logoUrl,
    rating: null, real: true, priceFrom: p.price_from, packages: p.packages,
    portfolioUrl: p.portfolio_url, website: safeUrl(p.website), social: safeUrl(p.social_url), sample: null, pro: !!p.pro_until && new Date(p.pro_until).getTime() > Date.now(),
  };
}

const safeUrl = (u?: string | null) => (u && /^https?:\/\//i.test(u) ? u : null);
const visitCopy = { el: 'Επίσκεψη στην ιστοσελίδα', en: 'Visit website', it: 'Visita il sito' } as const;

function sampleCard(v: SampleVendor, location: string, description: string): Card {
  return { id: v.id, name: v.name, cats: v.categories, location, description, image: v.images[0] ?? null, rating: null, real: false, partner: !!v.partner, website: v.website ?? null, social: v.social ?? null, priceFrom: null, packages: null, portfolioUrl: null, sample: v };
}

export function VendorDirectory({ initialCategory }: { initialCategory?: number | undefined } = {}) {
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

  // Approved professional profiles are public (RLS: SELECT approved only).
  const profiles = useQuery({
    queryKey: ['vendor-profiles', 'approved'],
    queryFn: async () => {
      const base = 'id,business_name,category,categories,city,description,price_from,packages,portfolio_url,website,social_url,logo_path,photo_paths,media_approved';
      const run = (cols: string) => supabase.from('vendor_profiles').select(cols).or('approved.eq.true,published_at.not.is.null').order('created_at', { ascending: false }).limit(50);
      // pro_until arrives with migration 0030; until then fall back so the directory never goes empty.
      const withPro = await run(`${base},pro_until`);
      if (!withPro.error) return (withPro.data ?? []) as unknown as ProfileRow[];
      const plain = await run(base);
      if (plain.error) return [] as ProfileRow[];
      return (plain.data ?? []) as unknown as ProfileRow[];
    },
    retry: false,
  });

  // A professional can exist both as a prepared catalog entry and as a real profile: show one card.
  // The real profile wins once it has photos; until then the prepared entry (with images) stays.
  const realCards = (profiles.data ?? []).map((p) => toCard(p, c.realName, t.vendors.cats[0] ?? '', c.realNote));
  const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const cards: Card[] = [
    ...realCards.filter((r) => r.image || !sampleVendors.some((v) => sameName(v.name, r.name))),
    ...sampleVendors
      .filter((v) => !realCards.some((r) => r.image && sameName(v.name, r.name)))
      .map((v) => sampleCard(v, v.location[lang] ?? '', v.description[lang] ?? '')),
  ];
  const [category, setCategory] = useState<number | null>(initialCategory ?? null);
  const [selected, setSelected] = useState<Card | null>(null);
  const [mode, setMode] = useState<'gallery' | 'request'>('gallery');
  const [image, setImage] = useState(0);
  const open = (vendor: Card, view: typeof mode) => { setSelected(vendor); setMode(vendor.real && !vendor.image ? 'request' : view); setImage(0); };
  const visible = cards.filter(v => category === null || v.cats.includes(category)).sort((a, b) => Number(!!b.pro) - Number(!!a.pro));
  return <>
    <div className="flex flex-wrap justify-center gap-2" aria-label={t.nav.professionals}>
      {[c.all, ...t.vendors.cats].map((label, i) => <Button key={label} variant={category === (i === 0 ? null : i - 1) ? 'default' : 'outline'} className="h-auto min-h-10 whitespace-normal" aria-pressed={category === (i === 0 ? null : i - 1)} onClick={() => setCategory(i === 0 ? null : i - 1)}>{label}</Button>)}
    </div>
    <p className="mx-auto mt-5 max-w-2xl text-center text-xs text-muted-foreground">{c.sampleNote}</p>
    <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {visible.map(v => <article key={v.id} className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-soft">
        <div className="relative">
          {v.image
            ? <img src={v.image} alt={`${v.name} — ${v.real || v.partner ? c.verified : c.sample}`} width={1024} height={768} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            : <div aria-hidden="true" className="flex aspect-[4/3] w-full items-center justify-center bg-muted font-display text-3xl text-gold">{v.name.slice(0, 1)}</div>}
          <span className="absolute bottom-3 left-3 rounded bg-card px-2 py-1 text-xs text-foreground">{v.pro && <><Star className="mr-1 inline h-4 w-4 fill-gold text-gold align-text-bottom" aria-hidden="true" />PRO ✓ </>}{v.real || v.partner ? c.verified : c.sample}</span>
          <Button type="button" size="icon" variant="outline" className="absolute right-3 top-3 z-10 bg-card" aria-label={favLabel[lang]} title={favLabel[lang]} aria-pressed={!!favs.data?.includes(v.id)} onClick={() => toggleFav(v.id)}><Heart className={favs.data?.includes(v.id) ? 'fill-gold text-gold' : ''} /></Button>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="text-xs text-muted-foreground">{v.cats.map(n => t.vendors.cats[n]).join(' · ')}</p>
          <h2 className="mt-2 flex items-center gap-3 font-display text-2xl text-foreground">{v.logo && <img src={v.logo} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-full border object-contain" />}{v.name}</h2>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{v.location}</span>
            {v.rating !== null && <span className="inline-flex items-center gap-1" title={c.rating}><Star className="h-4 w-4 text-gold" />{v.rating}</span>}
          </div>
          {v.priceFrom !== null && <p className="mt-2 text-sm text-foreground">{c.from} {v.priceFrom}€</p>}
          <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{v.description}</p>
          <div className="mt-5 flex flex-col gap-2">
            {v.image && <Button variant="outline" onClick={() => open(v, 'gallery')}><Images />{v.real ? c.portfolio : c.gallery}</Button>}
            {v.website && <Button asChild variant="outline"><a href={v.website} target="_blank" rel="noopener noreferrer">{visitCopy[lang]} ↗</a></Button>}
            {v.social && <Button asChild variant="outline"><a href={v.social} target="_blank" rel="noopener noreferrer">Social ↗</a></Button>}
            <Button className="h-auto min-h-11 whitespace-normal bg-gold text-gold-foreground hover:bg-gold/90" onClick={() => open(v, 'request')}>{c.request}</Button>
          </div>
        </div>
      </article>)}
    </div>
    {visible.length === 0 && <p className="py-16 text-center text-muted-foreground">{c.empty}</p>}
    <Dialog open={selected !== null} onOpenChange={value => { if (!value) setSelected(null); }}>
      <DialogContent closeLabel={c.close} className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
        <DialogTitle className="pr-8 font-display text-2xl">{selected?.name}</DialogTitle>
        <DialogDescription>{selected?.real ? c.realNote : mode === 'gallery' ? c.sampleNote : c.demoForm}</DialogDescription>
        {selected && selected.image && mode === 'gallery' ? (() => {
          const imgs = selected.sample ? selected.sample.images : (selected.images?.length ? selected.images : [selected.image]);
          return <>
          <img src={imgs[image]} width={1024} height={768} alt={`${selected.name} — ${c.gallery} ${image + 1}`} className="aspect-[4/3] w-full rounded-md object-cover" />
          <div className="flex items-center justify-between">
            <Button variant="outline" size="icon" aria-label={c.previous} title={c.previous} onClick={() => setImage(n => n - 1)} disabled={image === 0}><ChevronLeft /></Button>
            <span className="text-sm text-muted-foreground">{image + 1} / {imgs.length}</span>
            <Button variant="outline" size="icon" aria-label={c.next} title={c.next} onClick={() => setImage(n => n + 1)} disabled={image >= imgs.length - 1}><ChevronRight /></Button>
          </div>
          <Button className="h-auto min-h-10 whitespace-normal" onClick={() => setMode('request')}>{c.request}</Button>
        </>;
        })() : selected ? (selected.real ? <SampleRequest key={selected.id} vendorId={selected.id} vendorName={selected.name} cats={selected.cats} /> : <SampleInfo />) : null}
      </DialogContent>
    </Dialog>
  </>;
}

const reqCopy = {
  el: { sent: 'Το αίτημα στάλθηκε στον επαγγελματία! Θα δείτε την απάντηση και τυχόν διευκρινίσεις στα «Τα αιτήματά μου».', noContact: 'Μην γράφετε τηλέφωνα, email ή συνδέσμους: τα στοιχεία επικοινωνίας ανοίγουν μετά την αποδοχή προσφοράς.', blocked: 'Το κείμενο περιέχει τηλέφωνο, email ή σύνδεσμο. Αφαιρέστε το και στείλτε ξανά.', mine: 'Τα αιτήματά μου', signIn: 'Συνδεθείτε για να στείλετε αίτημα', guests: 'Αριθμός καλεσμένων', err: 'Το αίτημα δεν στάλθηκε. Δοκιμάστε ξανά αργότερα.', send: 'Αποστολή αιτήματος', busy: 'Αποστολή…' },
  en: { sent: 'Request sent to the professional! You will see the reply and any questions in “My requests”.', noContact: 'Please do not write phone numbers, emails or links: contact details unlock after you accept an offer.', blocked: 'The text contains a phone number, email or link. Remove it and send again.', mine: 'My requests', signIn: 'Sign in to send a request', guests: 'Number of guests', err: 'The request was not sent. Please try again later.', send: 'Send request', busy: 'Sending…' },
  it: { sent: 'Richiesta inviata al professionista! Vedrai risposta e domande in “Le mie richieste”.', noContact: 'Non scrivere telefoni, email o link: i contatti si sbloccano dopo l\'accettazione dell\'offerta.', blocked: 'Il testo contiene telefono, email o link. Rimuovilo e invia di nuovo.', mine: 'Le mie richieste', signIn: 'Accedi per inviare una richiesta', guests: 'Numero di invitati', err: 'La richiesta non è stata inviata. Riprova più tardi.', send: 'Invia richiesta', busy: 'Invio…' },
} as const;

function SampleRequest({ vendorId, vendorName, cats }: { vendorId: string; vendorName: string; cats: number[] }) {
  const { lang } = useI18n();
  const c = directoryCopy[lang];
  const r = reqCopy[lang];
  const { session } = useSession();
  const createFn = useServerFn(createQuoteRequest);
  const [kind, setKind] = useState<'quote' | 'booking'>('quote');
  const [values, setValues] = useState({ date: '', guests: '', message: '' });
  const [details, setDetails] = useState<Record<string, string>>({});
  const questions = questionsFor(cats);
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error' | 'blocked'>('idle');
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setState('busy');
    try {
      await createFn({ data: { vendorId, vendorName, kind, eventDate: values.date, guests: values.guests ? Number(values.guests) : null, message: values.message, details } });
      setState('sent');
    } catch (err) { setState(err instanceof Error && err.message.includes('CONTACT_NOT_ALLOWED') ? 'blocked' : 'error'); }
  };
  if (!session) return <div className="space-y-3"><Link to="/auth" className="btn-gold inline-block px-5 py-2.5 text-sm">{r.signIn}</Link></div>;
  if (state === 'sent') return <div className="space-y-3"><p role="status" className="text-sm text-foreground">{r.sent}</p><Link to="/requests" className="text-sm text-gold underline">{r.mine}</Link></div>;
  return <form onSubmit={submit} className="space-y-4">
    <div className="grid grid-cols-2 gap-2">{(['quote', 'booking'] as const).map(k => <Button type="button" key={k} variant={kind === k ? 'default' : 'outline'} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === 'quote' ? c.quote : c.booking}</Button>)}</div>
    <label className="block text-sm">{c.date}<input required type="date" value={values.date} onChange={e => setValues(v => ({ ...v, date: e.target.value }))} className="input-elegant mt-1" /></label>
    <label className="block text-sm">{r.guests}<input type="number" min={1} max={2000} value={values.guests} onChange={e => setValues(v => ({ ...v, guests: e.target.value }))} className="input-elegant mt-1" /></label>
    {questions.map(q => <div key={q.id} className="block text-sm">
      <span>{q.label[lang]}</span>
      {q.type === 'text'
        ? <input type="text" maxLength={q.max} value={details[q.id] ?? ''} onChange={e => setDetails(d => ({ ...d, [q.id]: e.target.value }))} className="input-elegant mt-1" />
        : <div className="mt-1 flex flex-wrap gap-2">{(q.type === 'yesno' ? YESNO : q.options).map(o => <Button type="button" key={o.value} size="sm" variant={details[q.id] === o.value ? 'default' : 'outline'} aria-pressed={details[q.id] === o.value} onClick={() => setDetails(d => ({ ...d, [q.id]: o.value }))}>{o.label[lang]}</Button>)}</div>}
    </div>)}
    <label className="block text-sm">{c.message}<textarea required maxLength={2000} rows={3} value={values.message} onChange={e => setValues(v => ({ ...v, message: e.target.value }))} className="input-elegant mt-1" /></label>
    <label className="flex items-start gap-2 text-xs text-muted-foreground"><input required type="checkbox" className="mt-0.5 shrink-0 accent-primary" />{c.accept}</label>
    <Button type="submit" disabled={state === 'busy'} className="h-auto min-h-10 w-full whitespace-normal">{state === 'busy' ? r.busy : r.send}</Button>
    <p className="text-xs text-muted-foreground">{r.noContact}</p>
    {state === 'blocked' && <p role="alert" className="text-sm text-destructive">{r.blocked}</p>}
    {state === 'error' && <p role="alert" className="text-sm text-destructive">{r.err}</p>}
  </form>;
}

function SampleInfo() {
  const { lang } = useI18n();
  const l = launchCopy[lang];
  return <div className="space-y-4"><p role="status" className="text-sm text-foreground">{l.sampleRequest}</p>
    <div className="flex flex-wrap gap-2"><Link to="/vendor-apply" className="btn-gold px-5 py-2.5 text-sm">{l.join}</Link><Link to="/auth" className="btn-outline-navy px-5 py-2.5 text-sm">{l.free.cta}</Link></div></div>;
}
