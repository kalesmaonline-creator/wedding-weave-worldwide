import { normalizePhotoPosition, PHOTO_LIMIT, type PhotoPosition } from "@/lib/invitation-photo";
import { isThemeId } from "@/lib/invitation-themes";
import { trackMeta } from "@/lib/meta-pixel";

/** Guest-made invitation draft kept on the device until the couple signs in. Browser-only helpers: call from effects/handlers. */
export type Draft = { names: string; event_date: string; event_time: string; ceremony: string; reception: string; message: string; photo: string | null; photo_position: PhotoPosition };
export const EMPTY_DRAFT: Draft = { names: "", event_date: "", event_time: "", ceremony: "", reception: "", message: "", photo: null, photo_position: "center" };
const KEY = "kalesma-draft";

export function loadDraft(): Draft | null {
  try { const v = localStorage.getItem(KEY); return v ? normalizeDraft(JSON.parse(v)) : null; } catch { return null; }
}
export function saveDraft(d: Draft): boolean { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; } }
export function clearDraft() { try { localStorage.removeItem(KEY); localStorage.removeItem(THEME_KEY); } catch { /* ignore */ } }

/** The invitation look chosen on /create, kept next to the draft until the couple signs in. */
const THEME_KEY = "kalesma-draft-theme";
export function loadDraftTheme(): string | null { try { return localStorage.getItem(THEME_KEY); } catch { return null; } }
export function saveDraftTheme(id: string) { try { localStorage.setItem(THEME_KEY, id); } catch { /* storage blocked */ } }

/** Funnel events: typed_names → saw_preview → clicked_send → gave_email → opened_space. */
// Funnel step -> Meta standard event (no-op until the Pixel is active and consented). No personal data is sent.
const META_EVENT: Record<string, string> = { saw_preview: "ViewContent", clicked_send: "CustomizeProduct", gave_email: "Lead" };

export function track(event: string) {
  const m = META_EVENT[event];
  if (m) trackMeta(m);
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer ??= []).push({ event, at: Date.now() });
    const seen = JSON.parse(sessionStorage.getItem("kalesma-funnel") ?? "[]") as string[];
    if (!seen.includes(event)) sessionStorage.setItem("kalesma-funnel", JSON.stringify([...seen, event]));
  } catch { /* ignore */ }
}

export function normalizeDraft(value: unknown): Draft {
  const d = { ...EMPTY_DRAFT }; if (!value || typeof value !== "object") return d;
  const raw = value as Record<string, unknown>;
  for (const k of ["names", "event_date", "event_time", "ceremony", "reception", "message"] as const) if (typeof raw[k] === "string") d[k] = raw[k];
  const photo = raw["photo"]; d.photo = typeof photo === "string" && /^data:image\/(jpeg|png);base64,/.test(photo) && photo.length <= PHOTO_LIMIT ? photo : null;
  d.photo_position = normalizePhotoPosition(raw["photo_position"]); return d;
}
/** One explicit contract for device-to-account transfer; never include owner/private fields. */
export function draftToInvitation(d: Draft, theme: unknown) {
  return { names: d.names.slice(0, 120), event_date: d.event_date || null, event_time: d.event_time || null, ceremony: d.ceremony || null,
    reception: d.reception || null, message: d.message || null, photo: d.photo, photo_position: normalizePhotoPosition(d.photo_position), theme: isThemeId(theme) ? theme : "photo-santorini" };
}
