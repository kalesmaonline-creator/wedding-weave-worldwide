import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Lang } from '@/lib/i18n';

const COPY = {
  el: { title: 'Προτεινόμενοι επαγγελματίες', cta: 'Δείτε το προφίλ στον κατάλογο' },
  en: { title: 'Featured professionals', cta: 'View in the directory' },
  it: { title: 'Professionisti in evidenza', cta: 'Vedi nel catalogo' },
} as const;

type Row = {
  id: string; business_name: string; category: string | null; city: string | null;
  logo_path: string | null; photo_paths: string[] | null; media_approved: boolean;
};

/** Approved professionals with an active PRO period. Renders nothing when there are none. */
export function HomeProShowcase({ lang }: { lang: Lang }) {
  const { data } = useQuery({
    queryKey: ['vendor-profiles', 'pro-showcase'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('vendor_profiles')
        .select('id,business_name,category,city,logo_path,photo_paths,media_approved')
        .or('approved.eq.true,published_at.not.is.null')
        .gt('pro_until' as never, new Date().toISOString() as never)
        .limit(6);
      if (error) return [] as Row[];
      return (data ?? []) as unknown as Row[];
    },
    retry: false,
  });
  if (!data?.length) return null;
  const c = COPY[lang];
  const media = (id: string, path: string) => `/api/public/vendor-media?id=${id}&path=${encodeURIComponent(path)}`;
  return (
    <section aria-label={c.title} className="border-b px-5 py-10">
      <h2 className="text-center font-display text-3xl">{c.title}</h2>
      <div className="mx-auto mt-6 flex max-w-5xl flex-wrap justify-center gap-6">
        {data.map((v) => {
          const photo = v.media_approved ? v.photo_paths?.[0] : undefined;
          const logo = v.media_approved ? v.logo_path : null;
          return (
            <Link key={v.id} to="/vendors" className="w-full max-w-xs overflow-hidden rounded-lg border border-gold/40 bg-card shadow-soft">
              {photo && <img src={media(v.id, photo)} alt={v.business_name} width={1024} height={768} loading="lazy" className="aspect-[4/3] w-full object-cover" />}
              <div className="p-4">
                <p className="flex items-center gap-1 text-xs font-semibold text-gold"><Star className="h-5 w-5 fill-gold text-gold" aria-hidden="true" />PRO</p>
                <h3 className="mt-2 flex items-center gap-3 font-display text-2xl text-foreground">
                  {logo && <img src={media(v.id, logo)} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-full border object-contain" />}
                  {v.business_name}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{[v.category, v.city].filter(Boolean).join(' · ')}</p>
                <p className="mt-3 text-sm text-gold underline">{c.cta}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
