import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "@/integrations/supabase/client";
import { deleteAlbumEntry, getMyPhotoStream } from "@/lib/photo-stream.functions";
import { PHOTO_STREAM_COPY } from "@/lib/addons";
import { useI18n } from "@/lib/i18n";

type Entry = { id: string; author_name: string; message: string; photo_path: string | null };
const db = supabase as unknown as { rpc: (f: string, a: object) => Promise<{ data: unknown }> };
const REMOVE = { el: "Διαγραφή", en: "Remove", it: "Elimina" } as const;

/** The couple's own album: link, table QR, live screen and removal of unwanted uploads. Only for Premium or a paid Live Photo Stream. */
export function PhotoStreamAlbum() {
  const { lang } = useI18n();
  const c = PHOTO_STREAM_COPY[lang];
  const getSlug = useServerFn(getMyPhotoStream);
  const remove = useServerFn(deleteAlbumEntry);
  const q = useQuery({ queryKey: ["photo-stream"], queryFn: () => getSlug(), retry: false });
  const slug = q.data?.slug ?? null;
  const [entries, setEntries] = useState<Entry[]>([]);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const load = useCallback(async () => {
    if (!slug) return;
    const { data } = await db.rpc("get_guestbook_entries", { _event_slug: slug });
    setEntries((data ?? []) as Entry[]);
  }, [slug]);
  useEffect(() => { void load(); }, [load]);

  if (!slug) return null;
  const link = `${origin}/album/${slug}`;
  const src = (p: string) => `/api/public/guestbook-photo?event=${encodeURIComponent(slug)}&path=${encodeURIComponent(p)}`;
  return (
    <section className="mt-8 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5">
      <h2 className="font-serif text-2xl text-[var(--navy)]">{c.name}</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">{c.guestsSub}</p>
      <div className="mt-4 flex flex-wrap items-start gap-6">
        <div className="rounded bg-white p-3" aria-label={c.qrAlt}>{origin && <QRCodeSVG value={link} size={150} />}</div>
        <div className="flex flex-col gap-2 text-sm">
          <a className="text-gold underline" href={`/album/${slug}`} target="_blank" rel="noreferrer">{c.openAlbum}</a>
          <a className="text-gold underline" href={`/album-live/${slug}`} target="_blank" rel="noreferrer">{c.liveScreen}</a>
          <button type="button" className="min-h-9 rounded-md border px-3 text-left hover:bg-[var(--muted)]" onClick={() => { void navigator.clipboard?.writeText(link); setCopied(true); window.setTimeout(() => setCopied(false), 2000); }}>{copied ? c.copied : c.copyLink}</button>
          <button type="button" className="min-h-9 rounded-md border px-3 text-left hover:bg-[var(--muted)]" onClick={() => window.print()}>{c.print}</button>
        </div>
      </div>
      {entries.length > 0 && (
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {entries.map((en) => (
            <li key={en.id} className="overflow-hidden rounded-md border border-[var(--border)] text-xs">
              {en.photo_path && <img src={src(en.photo_path)} alt={en.author_name} loading="lazy" className="h-28 w-full object-cover" />}
              <div className="flex items-center justify-between gap-2 p-2">
                <span className="truncate">{en.author_name}</span>
                <button type="button" className="text-destructive underline" onClick={async () => { await remove({ data: { id: en.id } }); void load(); }}>{REMOVE[lang]}</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
