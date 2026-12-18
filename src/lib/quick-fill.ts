import { DEFAULT_THEME, THEMES_BY_KIND, type EventKind, type ThemeId } from "@/lib/invitation-themes";

/** AI Quick Fill: browser-safe limits and output checks shared by the editor and the server function. */
export const QUICK_FILL_MIN = 10;
export const QUICK_FILL_MAX = 300;
export const QUICK_FILL_KINDS: EventKind[] = ["wedding", "christening", "kids-party", "celebration"];
export const QUICK_FILL_LANGS = ["el", "en", "it"] as const;
export type QuickFillLang = (typeof QUICK_FILL_LANGS)[number];

export type QuickFillResult = {
  kind: EventKind; names: string; event_date: string; event_time: string;
  ceremony: string; reception: string; message: string; theme: ThemeId;
};

/** One short sentence: control characters removed, whitespace collapsed, length enforced. */
export function cleanQuickFillPrompt(v: unknown): string {
  if (typeof v !== "string") throw new Error("QUICK_FILL_INVALID");
  const s = v.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  if (s.length < QUICK_FILL_MIN) throw new Error("QUICK_FILL_TOO_SHORT");
  if (s.length > QUICK_FILL_MAX) throw new Error("QUICK_FILL_TOO_LONG");
  return s;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max) : "");

function isoDate(v: unknown): string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return "";
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v ? v : "";
}

/** Keeps only the fields the editor has, within its own length limits; the look must be one the editor offers for that event type. */
export function sanitizeQuickFill(raw: unknown): QuickFillResult {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const kind = QUICK_FILL_KINDS.find((k) => k === r["kind"]) ?? "wedding";
  const theme = THEMES_BY_KIND[kind].find((id) => id === r["theme"]) ?? DEFAULT_THEME[kind];
  const time = typeof r["event_time"] === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(r["event_time"]) ? r["event_time"] : "";
  return {
    kind, theme, names: text(r["names"], 120), event_date: isoDate(r["event_date"]), event_time: time,
    ceremony: text(r["ceremony"], 200), reception: text(r["reception"], 200), message: text(r["message"], 800),
  };
}
