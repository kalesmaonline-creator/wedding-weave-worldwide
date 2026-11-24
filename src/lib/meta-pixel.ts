/**
 * Meta (Facebook) Pixel, loaded only after the visitor accepts in the cookie banner.
 * Set META_PIXEL_ID (Meta Business > Events Manager) to switch it on; while it is empty nothing loads
 * and no banner is shown. The pixel only gets event names and the order value, never names or emails.
 */
export const META_PIXEL_ID = "2022683695036940";

export const CONSENT_KEY = "kalesma-ads-consent";
export type Consent = "granted" | "denied" | null;

export function readConsent(): Consent {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function saveConsent(v: "granted" | "denied"): void {
  try { window.localStorage.setItem(CONSENT_KEY, v); } catch { /* private mode: ask again next visit */ }
}

type Fbq = ((...a: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };

/** Loads the pixel once. No-op without an ID or without consent. */
export function loadMetaPixel(): void {
  if (!META_PIXEL_ID || typeof window === "undefined" || readConsent() !== "granted") return;
  const w = window as unknown as { fbq?: Fbq; _fbq?: Fbq };
  if (w.fbq) return;
  const f: Fbq = function (...a: unknown[]) { if (f.callMethod) f.callMethod(...a); else (f.queue as unknown[]).push(a); } as Fbq;
  f.queue = []; f.loaded = true; f.version = "2.0"; f.push = f;
  w.fbq = f; w._fbq = f;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  f("init", META_PIXEL_ID);
  f("track", "PageView");
}

/** Sends a standard event (e.g. InitiateCheckout) when the pixel is active; otherwise does nothing. */
export function trackMeta(event: string, params?: Record<string, string | number>): void {
  const w = typeof window === "undefined" ? undefined : (window as unknown as { fbq?: Fbq });
  if (w?.fbq) w.fbq("track", event, params);
}
