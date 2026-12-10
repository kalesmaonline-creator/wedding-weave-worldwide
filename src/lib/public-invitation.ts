import { normalizePhotoPosition, type PhotoPosition } from "@/lib/invitation-photo";
import { isThemeId, type ThemeId } from "@/lib/invitation-themes";
export const PUBLIC_INVITATION_FIELDS = "names,event_date,event_time,ceremony,reception,message,rsvp_deadline,theme,photo,photo_position";
export type PublicInvitation = { names: string; event_date: string | null; event_time: string | null; ceremony: string | null; reception: string | null; message: string | null; rsvp_deadline: string | null; theme: ThemeId; photo: string | null; photo_position: PhotoPosition };
/** Explicit allowlist: bank data, owner ids and internal reminders never travel to guests. */
export function publicInvitation(value: unknown): PublicInvitation | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v["names"] !== "string" || !v["names"].trim()) return null;
  const text = (k: string) => typeof v[k] === "string" ? v[k] as string : null;
  return { names: v["names"], event_date: text("event_date"), event_time: text("event_time"), ceremony: text("ceremony"), reception: text("reception"), message: text("message"), rsvp_deadline: text("rsvp_deadline"), theme: isThemeId(v["theme"]) ? v["theme"] : "navy", photo: text("photo"), photo_position: normalizePhotoPosition(v["photo_position"]) };
}
