// Browser-only helpers for the partner (referral) link. The partner is remembered ONLY after the visitor agrees,
// because remembering it on the device is not strictly necessary for the site to work.
const KEY = "kalesma-ref";
const CONSENT_KEY = "kalesma-ref-consent";
const CODE_RE = /^[A-Za-z0-9]{5,12}$/;

export type StoredReferral = { code: string; seenAt: string };
export type RefConsent = "yes" | "no" | null;

export function parseRefParam(search: string): string | null {
  try {
    const v = new URLSearchParams(search).get("ref");
    return v && CODE_RE.test(v.trim()) ? v.trim().toUpperCase() : null;
  } catch { return null; }
}
export function getRefConsent(): RefConsent {
  try { const v = localStorage.getItem(CONSENT_KEY); return v === "yes" || v === "no" ? v : null; } catch { return null; }
}
export function setRefConsent(v: "yes" | "no") {
  try { localStorage.setItem(CONSENT_KEY, v); if (v === "no") localStorage.removeItem(KEY); } catch { /* storage blocked */ }
}
/** The last valid referral wins: a newer link simply overwrites the stored one. */
export function storeReferral(code: string) {
  try { localStorage.setItem(KEY, JSON.stringify({ code, seenAt: new Date().toISOString() } satisfies StoredReferral)); } catch { /* ignore */ }
}
export function readStoredReferral(): StoredReferral | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<StoredReferral>;
    return typeof v.code === "string" && CODE_RE.test(v.code) && typeof v.seenAt === "string" ? { code: v.code, seenAt: v.seenAt } : null;
  } catch { return null; }
}
export function clearStoredReferral() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
