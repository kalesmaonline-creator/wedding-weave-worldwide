import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { GuestCta } from "@/components/GuestCta";
import { supabase } from "@/integrations/supabase/client";
import { albumExists } from "@/lib/photo-stream.functions";
import { useI18n } from "@/lib/i18n";
import { noindexHead } from "@/lib/seo";

export const Route = createFileRoute("/album/$slug")({
  head: () => noindexHead("Άλμπουμ φωτογραφιών | Kalesma", "Ανεβάστε φωτογραφίες και ευχές στο κοινό άλμπουμ της εκδήλωσης."),
  component: AlbumPage,
});

type Entry = { id: string; author_name: string; message: string; photo_path: string | null; created_at: string };
const MAX = 8 * 1024 * 1024;
// Photo-only uploads still need a non-empty message in the shared guestbook table.
const PHOTO_ONLY = "📷";
const db = supabase as unknown as { from: (t: string) => any; rpc: (f: string, a: object) => Promise<{ data: unknown }> };

function AlbumPage() {
  const { slug } = Route.useParams();
  const { t } = useI18n();
  const g = t.guestbook;
  const exists = useServerFn(albumExists);
  const [valid, setValid] = useState<boolean | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");

  useEffect(() => { exists({ data: { slug } }).then((r) => setValid(r.exists)).catch(() => setValid(false)); }, [exists, slug]);

  const load = useCallback(async () => {
    const { data } = await db.rpc("get_guestbook_entries", { _event_slug: slug });
    setEntries((data ?? []) as Entry[]);
  }, [slug]);
  useEffect(() => { if (valid) void load(); }, [valid, load]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const m = message.trim();
    if (!n || (!m && !file)) return setErr(g.nameReq);
    if (file && (file.size > MAX || !file.type.startsWith("image/"))) return setErr(g.tooBig);
    setErr(""); setStatus("sending");
    let photo_path: string | null = null;
    if (file) {
      const ext = (file.name.split(".").pop() ?? "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "jpg";
      photo_path = `${slug}/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from("guestbook-photos").upload(photo_path, file, { contentType: file.type });
      if (up.error) { setStatus("idle"); return setErr(g.failed); }
    }
    const { error } = await db.from("guestbook_entries").insert({ event_slug: slug, author_name: n.slice(0, 100), message: (m || PHOTO_ONLY).slice(0, 1000), photo_path });
    if (error) { setStatus("idle"); return setErr(g.failed); }
    setMessage(""); setFile(null); setStatus("done");
    void load();
  };

  if (valid === null) return <PageShell><div className="mx-auto max-w-3xl px-6 py-24 text-center text-muted-foreground">{t.auth.loading}</div></PageShell>;
  if (!valid) return <PageShell><div className="mx-auto max-w-3xl px-6 py-24 text-center text-muted-foreground">404</div></PageShell>;

  const src = (p: string) => `/api/public/guestbook-photo?event=${encodeURIComponent(slug)}&path=${encodeURIComponent(p)}`;
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="text-center">
          <h1 className="font-display text-4xl text-foreground">{g.title}</h1>
          <p className="mt-3 text-muted-foreground">{g.subtitle}</p>
        </div>
        <form onSubmit={submit} className="card-elegant mt-8 space-y-4 p-6">
          <label className="block"><span className="text-sm text-foreground">{g.name}</span>
            <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} className="input-elegant mt-1" /></label>
          <label className="block"><span className="text-sm text-foreground">{g.photo}</span>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm text-muted-foreground" /></label>
          <label className="block"><span className="text-sm text-foreground">{g.message}</span>
            <textarea value={message} maxLength={1000} rows={3} onChange={(e) => setMessage(e.target.value)} className="input-elegant mt-1" /></label>
          {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
          {status === "done" && <p role="status" className="text-sm text-gold">{g.thanks}</p>}
          <button type="submit" disabled={status === "sending"} className="btn-gold w-full py-3">{status === "sending" ? g.sending : g.send}</button>
          <p className="text-xs text-muted-foreground">{g.note}</p>
        </form>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {entries.length === 0 && <p className="col-span-full text-center text-muted-foreground">{g.empty}</p>}
          {entries.map((en) => (
            <article key={en.id} className="card-elegant overflow-hidden">
              {en.photo_path && <img src={src(en.photo_path)} alt={`${en.author_name}`} loading="lazy" className="h-56 w-full object-cover" />}
              <div className="p-4">
                {en.message !== PHOTO_ONLY && <p className="text-foreground">“{en.message}”</p>}
                <p className="mt-2 font-display text-gold">— {en.author_name}</p>
              </div>
            </article>
          ))}
        </div>
        <GuestCta />
      </div>
    </PageShell>
  );
}
