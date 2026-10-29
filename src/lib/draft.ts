/** Guest-made invitation draft kept on the device until the couple signs in. Browser-only helpers: call from effects/handlers. */
export type Draft = { names: string; event_date: string; event_time: string; ceremony: string; reception: string; message: string };
export const EMPTY_DRAFT: Draft = { names: "", event_date: "", event_time: "", ceremony: "", reception: "", message: "" };
const KEY = "kalesma-draft";

export function loadDraft(): Draft | null {
  try { const v = localStorage.getItem(KEY); return v ? { ...EMPTY_DRAFT, ...JSON.parse(v) } : null; } catch { return null; }
}
export function saveDraft(d: Draft) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage blocked */ } }
export function clearDraft() { try { localStorage.removeItem(KEY); localStorage.removeItem(THEME_KEY); } catch { /* ignore */ } }

/** The invitation look chosen on /create, kept next to the draft until the couple signs in. */
const THEME_KEY = "kalesma-draft-theme";
export function loadDraftTheme(): string | null { try { return localStorage.getItem(THEME_KEY); } catch { return null; } }
export function saveDraftTheme(id: string) { try { localStorage.setItem(THEME_KEY, id); } catch { /* storage blocked */ } }

/** Funnel events: typed_names → saw_preview → clicked_send → gave_email → opened_space. */
export function track(event: string) {
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer ??= []).push({ event, at: Date.now() });
    const seen = JSON.parse(sessionStorage.getItem("kalesma-funnel") ?? "[]") as string[];
    if (!seen.includes(event)) sessionStorage.setItem("kalesma-funnel", JSON.stringify([...seen, event]));
  } catch { /* ignore */ }
}
