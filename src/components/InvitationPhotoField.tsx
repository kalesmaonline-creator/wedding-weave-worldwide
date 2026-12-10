import { useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { normalizePhotoPosition, PHOTO_COPY, resizePhoto, type PhotoPosition } from "@/lib/invitation-photo";
export function InvitationPhotoField({ photo, position, onPhoto, onPosition }: { photo: string | null; position: PhotoPosition; onPhoto: (photo: string | null) => void; onPosition: (position: PhotoPosition) => void }) {
  const { lang } = useI18n(); const c = PHOTO_COPY[lang];
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const version = useRef(0);
  return <div className="mt-4 space-y-3">
    <label className="block text-sm text-muted-foreground">{c.upload}
      <input type="file" accept="image/jpeg,image/png,image/heic,image/heif,.heic,.heif" className="mt-2 block min-h-12 w-full max-w-full text-sm" onChange={async (e) => {
        const file = e.currentTarget.files?.[0]; e.currentTarget.value = ""; if (!file) return;
        const current = ++version.current; setBusy(true); setError("");
        try { const result = await resizePhoto(file); if (current === version.current) onPhoto(result); }
        catch (err) { if (current === version.current) setError(err instanceof Error && err.message === "size" ? c.size : c.error); }
        finally { if (current === version.current) setBusy(false); }
      }} />
    </label>
    {busy && <p role="status" className="text-sm">{c.busy}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {photo && <><label className="block text-sm">{c.position}<select value={position} onChange={e => onPosition(normalizePhotoPosition(e.target.value))} className="ml-2 min-h-12 rounded-md border bg-background px-3">{(["top", "center", "bottom"] as const).map(p => <option key={p} value={p}>{c[p]}</option>)}</select></label>
      <button type="button" className="min-h-12 text-sm text-destructive" onClick={() => { version.current++; setBusy(false); setError(""); onPhoto(null); }}>{c.remove}</button></>}
  </div>;
}
