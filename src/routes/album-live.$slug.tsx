import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { albumExists } from "@/lib/photo-stream.functions";
import { PHOTO_STREAM_COPY } from "@/lib/addons";
import { useI18n } from "@/lib/i18n";
import { noindexHead } from "@/lib/seo";

export const Route = createFileRoute("/album-live/$slug")({
  head: () => noindexHead("Ζωντανή προβολή φωτογραφιών | Kalesma", "Οι φωτογραφίες της βραδιάς, σε ζωντανή προβολή."),
  component: LiveScreen,
});

type Entry = { id: string; author_name: string; photo_path: string | null };
const db = supabase as unknown as { rpc: (f: string, a: object) => Promise<{ data: unknown }> };

/** Full-screen view for a projector or TV: newest photos first, refreshed every 10 seconds. */
function LiveScreen() {
  const { slug } = Route.useParams();
  const { lang } = useI18n();
  const c = PHOTO_STREAM_COPY[lang];
  const exists = useServerFn(albumExists);
  const [valid, setValid] = useState<boolean | null>(null);
  const [photos, setPhotos] = useState<Entry[]>([]);
  const [url, setUrl] = useState("");

  useEffect(() => { setUrl(`${window.location.origin}/album/${slug}`); }, [slug]);
  useEffect(() => { exists({ data: { slug } }).then((r) => setValid(r.exists)).catch(() => setValid(false)); }, [exists, slug]);

  const load = useCallback(async () => {
    const { data } = await db.rpc("get_guestbook_entries", { _event_slug: slug });
    setPhotos(((data ?? []) as Entry[]).filter((e) => e.photo_path));
  }, [slug]);
  useEffect(() => {
    if (!valid) return;
    void load();
    const id = window.setInterval(() => void load(), 10000);
    return () => window.clearInterval(id);
  }, [valid, load]);

  if (valid === false) return <main className="p-10 text-center">404</main>;
  const src = (p: string) => `/api/public/guestbook-photo?event=${encodeURIComponent(slug)}&path=${encodeURIComponent(p)}`;
  return (
    <main className="min-h-screen bg-black p-4 text-white">
      <header className="mb-4 flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl">{c.liveTitle}</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 rounded-md bg-white p-2 text-black">
            {url && <QRCodeSVG value={url} size={72} />}
            <span className="max-w-[10rem] text-xs">{c.liveScan}</span>
          </div>
          <button type="button" className="rounded border border-white/40 px-3 py-2 text-sm" onClick={() => void document.documentElement.requestFullscreen?.()}>{c.fullscreen}</button>
        </div>
      </header>
      {photos.length === 0 ? (
        <p className="mt-24 text-center text-xl text-white/70">{c.liveEmpty}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {photos.map((p) => <img key={p.id} src={src(p.photo_path!)} alt={p.author_name} className="aspect-square w-full rounded object-cover" />)}
        </div>
      )}
    </main>
  );
}
