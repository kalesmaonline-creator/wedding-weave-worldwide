import { normalizePhotoPosition, PHOTO_LIMIT, type PhotoPosition } from "@/lib/invitation-photo";
import { isThemeId } from "@/lib/invitation-themes";
import { trackMeta } from "@/lib/meta-pixel";

/** Guest-made invitation draft kept on the device until the couple signs in. Browser-only helpers: call from effects/handlers. */
export type Draft = { names: string; event_date: string; event_time: string; ceremony: string; reception: string; message: string; photo: string | null; photo_position: PhotoPosition };
export const EMPTY_DRAFT: Draft = { names: "", event_date: "", event_time: "", ceremony: "", reception: "", message: "", photo: null, photo_position: "center" };
const KEY = "kalesma-draft";
// Accessed only from browser effects/handlers; never populated by server rendering.
let pageDraft: Draft | null = null;
let pageTheme: string | null = null;

export function loadDraft(): Draft | null {
  if (pageDraft) return { ...pageDraft };
  // A tab fallback is newer than a previously saved device draft.
  for (const read of [() => sessionStorage.getItem(KEY), () => localStorage.getItem(KEY)]) {
    try { const v = read(); if (v) return normalizeDraft(JSON.parse(v)); } catch { /* try the other store */ }
  }
  return null;
}
export function saveDraft(d: Draft): boolean {
  pageDraft = { ...d };
  const serialized = JSON.stringify(d);
  try {
    localStorage.setItem(KEY, serialized);
    try { sessionStorage.removeItem(KEY); } catch { /* device save succeeded */ }
    return true;
  } catch { /* retain the preview and try storage for this tab */ }
  try { sessionStorage.setItem(KEY, serialized); return true; } catch { return false; }
}
export function clearDraft() {
  pageDraft = null; pageTheme = null;
  for (const remove of [() => { localStorage.removeItem(KEY); localStorage.removeItem(THEME_KEY); }, () => { sessionStorage.removeItem(KEY); sessionStorage.removeItem(THEME_KEY); }]) {
    try { remove(); } catch { /* storage may be disabled */ }
  }
}

/** The invitation look chosen on /create, kept next to the draft until the couple signs in. */
const THEME_KEY = "kalesma-draft-theme";
export function loadDraftTheme(): string | null {
  if (pageTheme) return pageTheme;
  for (const read of [() => sessionStorage.getItem(THEME_KEY), () => localStorage.getItem(THEME_KEY)]) {
    try { const v = read(); if (v) return v; } catch { /* try the other store */ }
  }
  return null;
}
export function saveDraftTheme(id: string) {
  pageTheme = id;
  try {
    localStorage.setItem(THEME_KEY, id);
    try { sessionStorage.removeItem(THEME_KEY); } catch { /* device save succeeded */ }
  } catch { try { sessionStorage.setItem(THEME_KEY, id); } catch { /* keep the in-page selection */ } }
}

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
