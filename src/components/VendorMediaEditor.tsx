import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type ChangeEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { MAX_VENDOR_PHOTOS, saveVendorMedia } from "@/lib/vendor-media.functions";

const COPY = {
  el: { title: "Λογότυπο & φωτογραφίες", logo: "Λογότυπο", photos: `Φωτογραφίες (έως ${MAX_VENDOR_PHOTOS})`, add: "Ανέβασμα", remove: "Αφαίρεση", pending: "Σε έλεγχο από την ομάδα Kalesma — θα εμφανιστούν στο προφίλ σας μετά την έγκριση.", live: "Εγκρίθηκαν και εμφανίζονται στο δημόσιο προφίλ σας.", tooBig: "Μόνο εικόνες έως 8MB.", failed: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.", uploading: "Ανέβασμα…" },
  en: { title: "Logo & photos", logo: "Logo", photos: `Photos (up to ${MAX_VENDOR_PHOTOS})`, add: "Upload", remove: "Remove", pending: "Under review by the Kalesma team — they appear on your profile once approved.", live: "Approved and visible on your public profile.", tooBig: "Images only, up to 8MB.", failed: "Something went wrong. Please try again.", uploading: "Uploading…" },
  it: { title: "Logo e foto", logo: "Logo", photos: `Foto (fino a ${MAX_VENDOR_PHOTOS})`, add: "Carica", remove: "Rimuovi", pending: "In revisione dal team Kalesma — appariranno sul profilo dopo l'approvazione.", live: "Approvate e visibili sul tuo profilo pubblico.", tooBig: "Solo immagini fino a 8MB.", failed: "Qualcosa è andato storto. Riprova.", uploading: "Caricamento…" },
};

type Props = { userId: string; logoPath: string | null; photoPaths: string[]; approved: boolean; onSaved: () => void };

export function VendorMediaEditor({ userId, logoPath, photoPaths, approved, onSaved }: Props) {
  const { lang } = useI18n();
  const c = COPY[lang];
  const saveFn = useServerFn(saveVendorMedia);
  const [logo, setLogo] = useState(logoPath);
  const [photos, setPhotos] = useState(photoPaths);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => { setLogo(logoPath); setPhotos(photoPaths); }, [logoPath, photoPaths]);
  useEffect(() => {
    const all = [logo, ...photos].filter(Boolean) as string[];
    const missing = all.filter((p) => !urls[p]);
    if (!missing.length) return;
    supabase.storage.from("vendor-media").createSignedUrls(missing, 3600).then(({ data }) => {
      const next: Record<string, string> = {};
      (data ?? []).forEach((d) => { if (d.path && d.signedUrl) next[d.path] = d.signedUrl; });
      setUrls((u) => ({ ...u, ...next }));
    });
  }, [logo, photos, urls]);

  const persist = async (l: string | null, ps: string[]) => {
    await saveFn({ data: { logoPath: l, photoPaths: ps } });
    setLogo(l); setPhotos(ps); onSaved();
  };

  const upload = async (file: File) => {
    if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) throw new Error(c.tooBig);
    const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z]/g, "") || "jpg";
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("vendor-media").upload(path, file, { contentType: file.type });
    if (error) throw new Error(c.failed);
    return path;
  };

  const run = async (fn: () => Promise<void>) => {
    setErr(""); setBusy(true);
    try { await fn(); } catch (e) { setErr(e instanceof Error && e.message === c.tooBig ? c.tooBig : c.failed); }
    finally { setBusy(false); }
  };

  const onLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (f) void run(async () => persist(await upload(f), photos));
  };
  const onPhotos = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, MAX_VENDOR_PHOTOS - photos.length); e.target.value = "";
    if (files.length) void run(async () => {
      const added: string[] = [];
      for (const f of files) added.push(await upload(f));
      await persist(logo, [...photos, ...added]);
    });
  };

  const has = Boolean(logo || photos.length);
  const btn = "inline-block cursor-pointer rounded-full border border-[var(--border)] px-4 py-1.5 text-sm text-[var(--navy)] hover:bg-[var(--muted)]";

  return (
    <section className="mt-8 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-6">
      <h2 className="font-serif text-2xl text-[var(--navy)]">{c.title}</h2>
      {has && <p className={`mt-2 text-sm ${approved ? "text-[var(--gold)]" : "text-[var(--muted-foreground)]"}`}>{approved ? c.live : c.pending}</p>}

      <p className="mt-5 text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.logo}</p>
      <div className="mt-2 flex items-center gap-4">
        {logo && urls[logo] && <img src={urls[logo]} alt={c.logo} className="h-20 w-20 rounded-md border border-[var(--border)] object-contain" />}
        <label className={btn}>{busy ? c.uploading : c.add}<input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={onLogo} /></label>
        {logo && <button type="button" disabled={busy} onClick={() => void run(() => persist(null, photos))} className="text-sm text-destructive hover:underline">{c.remove}</button>}
      </div>

      <p className="mt-6 text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.photos}</p>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p) => (
          <div key={p} className="relative">
            {urls[p] ? <img src={urls[p]} alt="" className="aspect-[4/3] w-full rounded-md object-cover" /> : <div className="aspect-[4/3] w-full rounded-md bg-[var(--muted)]" />}
            <button type="button" disabled={busy} onClick={() => void run(() => persist(logo, photos.filter((x) => x !== p)))} className="mt-1 text-xs text-destructive hover:underline">{c.remove}</button>
          </div>
        ))}
      </div>
      {photos.length < MAX_VENDOR_PHOTOS && (
        <label className={`${btn} mt-3`}>{busy ? c.uploading : c.add}<input type="file" accept="image/*" multiple className="sr-only" disabled={busy} onChange={onPhotos} /></label>
      )}
      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
    </section>
  );
}
