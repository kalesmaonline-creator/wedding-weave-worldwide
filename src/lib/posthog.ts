/**
 * PostHog product analytics, loaded only when (a) VITE_POSTHOG_KEY is set and (b) the visitor accepted in the
 * cookie banner (same "kalesma-ads-consent" choice as the Meta Pixel). Without both, every function here is a no-op.
 * Loaded from the PostHog host's /static/array.js snippet, so no npm package is needed.
 * Privacy: session replay masks all text and all element attributes; events carry plan, price and method only,
 * never names, emails, guest data or coupon-owner info.
 */
import { readConsent } from "@/lib/meta-pixel";

const KEY = (import.meta.env?.["VITE_POSTHOG_KEY"] as string | undefined)?.trim() ?? "";
const HOST = ((import.meta.env?.["VITE_POSTHOG_HOST"] as string | undefined)?.trim() || "https://eu.i.posthog.com").replace(/\/$/, "");

export const FUNNEL_EVENTS = [
  "funnel_view_demo", "funnel_start_create", "funnel_save_draft", "funnel_magic_link_sent", "funnel_paywall_shown",
  "funnel_coupon_applied", "funnel_plan_clicked", "funnel_checkout_started", "funnel_payment_confirmed",
] as const;
export type FunnelEvent = (typeof FUNNEL_EVENTS)[number];
export type FunnelProps = Record<string, string | number | boolean | null | undefined>;

type PH = { __loaded?: boolean; init?: (k: string, o: Record<string, unknown>) => void; capture?: (e: string, p?: Record<string, unknown>) => void; [k: string]: unknown };

export const posthogConfigured = (): boolean => KEY.length > 0;

/** Keeps only safe scalar props; drops anything that looks like an email. */
export function sanitizeProps(p?: FunnelProps): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(p ?? {})) {
    if (v === null || v === undefined) continue;
    if (typeof v === "string" && (v.includes("@") || v.length > 80)) continue;
    out[k] = v;
  }
  return out;
}

let loaded = false;

/** Loads PostHog once. No-op without a key, outside the browser, or without consent. */
export function loadPosthog(): void {
  if (loaded || !KEY || typeof window === "undefined" || readConsent() !== "granted") return;
  loaded = true;
  const w = window as unknown as { posthog?: PH & unknown[] };
  if (w.posthog?.__loaded) return;
  // Same queue-stub shape as PostHog's official snippet: array.js replays _i (init) and the queued calls on load.
  const stub = (w.posthog = (w.posthog ?? []) as PH & unknown[] & { _i?: unknown[][] });
  stub._i = [];
  stub.init = (k, o) => { stub._i?.push([k, o]); };
  for (const m of ["capture", "identify", "register", "reset"]) stub[m] = (...a: unknown[]) => { stub.push([m, ...a]); };
  const assets = HOST.replace("://eu.i.", "://eu-assets.i.").replace("://us.i.", "://us-assets.i.");
  const s = document.createElement("script");
  s.async = true;
  s.src = `${assets}/static/array.js`;
  document.head.appendChild(s);
  stub.init(KEY, {
    api_host: HOST,
    person_profiles: "identified_only",
    capture_pageview: "history_change",
    capture_pageleave: true,
    autocapture: false,
    capture_exceptions: true,
    session_recording: { maskAllInputs: true, maskTextSelector: "*" },
    mask_all_text: true,
    mask_all_element_attributes: true,
  });
}

/** Sends a funnel event to PostHog (when active) and mirrors it in dataLayer/sessionStorage. Never throws. */
export function trackFunnel(event: FunnelEvent, props?: FunnelProps): void {
  if (typeof window === "undefined") return;
  const clean = sanitizeProps(props);
  try {
    const w = window as unknown as { dataLayer?: unknown[]; posthog?: PH };
    (w.dataLayer ??= []).push({ event, ...clean, at: Date.now() });
    if (KEY && readConsent() === "granted") w.posthog?.capture?.(event, clean);
  } catch { /* analytics must never break the page */ }
}
