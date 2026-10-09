import { createFileRoute } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { PageShell } from "@/components/site";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/guestbook/$event")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Digital Guestbook — Kalesma" },
      { name: "description", content: "Leave your wishes and photos for the couple on Kalesma." },
      { property: "og:title", content: "Digital Guestbook — Kalesma" },
      { property: "og:description", content: "Scan, write a wish and share your wedding photos." },
    ],
  }),
  component: GuestbookPage,
});

type Entry = { id: string; author_name: string; message: string; photo_path: string | null; created_at: string; url?: string | undefined };
const MAX = 8 * 1024 * 1024;
const schema = z.object({ name: z.string().trim().min(1).max(100), message: z.string().trim().min(1).max(1000) });
// Table is created when the draft is accepted; typed loosely until types regenerate.
const db = supabase as unknown as { from: (t: string) => any };

function GuestbookPage() {
  const { event } = Route.useParams();
  const { t } = useI18n();
  const g = t.guestbook;
  const [entries, setEntries] = useState<Entry[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const [url, setUrl] = useState("");

  useEffect(() => setUrl(window.location.href), []);

  const load = useCallback(async () => {
    const { data } = await db.from("guestbook_entries").select("id,author_name,message,photo_path,created_at").eq("event_slug", event).order("created_at", { ascending: false }).limit(100);
    const rows = (data ?? []) as Entry[];
    const paths = rows.map((r) => r.photo_path).filter(Boolean) as string[];
    if (paths.length) {
      const { data: signed } = await supabase.storage.from("guestbook-photos").createSignedUrls(paths, 3600);
      const map = new Map<string, string>();
      (signed ?? []).forEach((s) => { if (s.path && s.signedUrl) map.set(s.path, s.signedUrl); });
      rows.forEach((r) => { if (r.photo_path) r.url = map.get(r.photo_path); });
    }
    setEntries(rows);
  }, [event]);

  useEffect(() => { void load(); }, [load]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ name, message });
    if (!parsed.success) return setErr(g.nameReq);
    if (file && (file.size > MAX || !file.type.startsWith("image/"))) return setErr(g.tooBig);
    setErr(""); setStatus("sending");
    let photo_path: string | null = null;
    if (file) {
      const ext = (file.name.split(".").pop() ?? "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "jpg";
      photo_path = `${event}/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from("guestbook-photos").upload(photo_path, file, { contentType: file.type });
      if (up.error) { setStatus("idle"); return setErr(g.failed); }
    }
    const { error } = await db.from("guestbook_entries").insert({ event_slug: event, author_name: parsed.data.name, message: parsed.data.message, photo_path });
    if (error) { setStatus("idle"); return setErr(g.failed); }
    setName(""); setMessage(""); setFile(null); setStatus("done");
    void load();
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-6 py-16">
        <div className="text-center">
          <p className="eyebrow">{g.eyebrow}</p>
          <h1 className="mt-3 font-display text-5xl text-foreground">{g.title}</h1>
          <p className="mt-4 text-muted-foreground">{g.subtitle}</p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-[1fr_auto]">
          <form onSubmit={submit} className="card-elegant space-y-4 p-6">
            <label className="block"><span className="text-sm text-foreground">{g.name}</span>
              <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} className="input-elegant mt-1" /></label>
            <label className="block"><span className="text-sm text-foreground">{g.message}</span>
              <textarea value={message} maxLength={1000} rows={4} onChange={(e) => setMessage(e.target.value)} className="input-elegant mt-1" /></label>
            <label className="block"><span className="text-sm text-foreground">{g.photo}</span>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm text-muted-foreground" /></label>
            {err && <p className="text-sm text-destructive">{err}</p>}
            {status === "done" && <p className="text-sm text-gold">{g.thanks}</p>}
            <button type="submit" disabled={status === "sending"} className="btn-gold w-full py-3">{status === "sending" ? g.sending : g.send}</button>
            <p className="text-xs text-muted-foreground">{g.note}</p>
          </form>

          <div className="card-elegant flex flex-col items-center p-6 text-center print:shadow-none">
            <h2 className="font-display text-xl text-foreground">{g.qr}</h2>
            <div className="mt-4 rounded-md bg-card p-3">{url && <QRCodeSVG value={url} size={160} />}</div>
            <p className="mt-3 max-w-[12rem] text-xs text-muted-foreground">{g.qrHint}</p>
            <button type="button" onClick={() => window.print()} className="btn-outline-navy mt-4 px-5 py-2 text-sm print:hidden">{g.print}</button>
          </div>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {entries.length === 0 && <p className="col-span-full text-center text-muted-foreground">{g.empty}</p>}
          {entries.map((en) => (
            <article key={en.id} className="card-elegant overflow-hidden">
              {en.url && <img src={en.url} alt={`${en.author_name} — ${g.title}`} loading="lazy" className="h-56 w-full object-cover" />}
              <div className="p-5">
                <p className="text-foreground">“{en.message}”</p>
                <p className="mt-3 font-display text-gold">— {en.author_name}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
