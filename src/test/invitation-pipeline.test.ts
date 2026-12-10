import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { THEME_IDS } from "@/lib/invitation-themes";
import { EMPTY_DRAFT, normalizeDraft, draftToInvitation, saveDraft, loadDraft } from "@/lib/draft";
import { normalizePhotoPosition, validatePhotoFile, PHOTO_LIMIT } from "@/lib/invitation-photo";
import { publicInvitation, PUBLIC_INVITATION_FIELDS } from "@/lib/public-invitation";
import { countdownParts, googleCalendarUrl, buildIcs } from "@/lib/event-info";
afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
describe("invitation pipeline", () => {
  it("accepts every current theme without removing legacy themes", () => {
    const sql = readFileSync("drizzle/migrations/0032_invitation_photo_and_all_themes.sql", "utf8");
    const themes = sql.split("CHECK (theme IN (")[1]?.split("));")[0]?.match(/'([^']+)'/g)?.map(s => s.slice(1, -1));
    expect(themes?.sort()).toEqual([...THEME_IDS].sort());
  });
  it("loads old drafts with safe photo defaults", () => {
    expect(normalizeDraft({ names: "Anna" })).toEqual({ ...EMPTY_DRAFT, names: "Anna" });
    expect(normalizeDraft({ photo_position: "unsafe", names: 42, photo: "javascript:bad" })).toEqual(EMPTY_DRAFT);
    expect(normalizeDraft({ photo: "data:image/jpeg;base64," + "a".repeat(PHOTO_LIMIT) }).photo).toBeNull();
  });
  it("transfers all editable draft fields including photo and position", () => {
    const d = { ...EMPTY_DRAFT, names: "Anna & Mario", photo: "data:image/jpeg;base64,YQ==", photo_position: "top" as const };
    expect(draftToInvitation(d, "scene-sunset")).toMatchObject({ names: d.names, photo: d.photo, photo_position: "top", theme: "scene-sunset", event_date: null });
    expect(draftToInvitation(d, "unknown").theme).toBe("photo-santorini");
    expect(saveDraft(d)).toBe(true); expect(loadDraft()).toEqual(d);
  });
  it("reports quota failure without destroying an existing draft", () => {
    saveDraft({ ...EMPTY_DRAFT, names: "Previous" });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota"); });
    expect(saveDraft(EMPTY_DRAFT)).toBe(false); expect(loadDraft()?.names).toBe("Previous");
  });
  it("supports JPG PNG and HEIC and rejects excessive files", () => {
    for (const name of ["a.jpg", "a.png", "a.HEIC", "a.heif"]) expect(() => validatePhotoFile({ name, type: "", size: 1 })).not.toThrow();
    expect(() => validatePhotoFile({ name: "a.jpg", type: "image/jpeg", size: 26 * 1024 * 1024 })).toThrow("size");
    expect(() => validatePhotoFile({ name: "a.pdf", type: "application/pdf", size: 1 })).toThrow("format");
    expect(normalizePhotoPosition("bottom")).toBe("bottom");
  });
  it("exposes only guest invitation fields, never bank or owner data", () => {
    const result = publicInvitation({ names: "Anna", photo: "photo", theme: "scene-arch", photo_position: "top", user_id: "private", iban: "private", iris: "private", reminder_sent_at: "private" });
    expect(result).toMatchObject({ names: "Anna", photo: "photo", theme: "scene-arch", photo_position: "top" });
    expect(Object.keys(result ?? {}).sort()).toEqual(PUBLIC_INVITATION_FIELDS.split(",").sort());
    expect(publicInvitation(null)).toBeNull(); expect(publicInvitation({ names: "" })).toBeNull();
  });
  it("real countdown and calendars use the saved event, not the demo", () => {
    const start = new Date("2027-08-21T15:00:00Z"), end = new Date("2027-08-21T21:00:00Z");
    expect(countdownParts(new Date("2027-08-20T15:00:00Z"), start).days).toBe(1);
    expect(new URL(googleCalendarUrl("Anna", "Venue", "", start, end)).searchParams.get("dates")).toBe("20270821T150000Z/20270821T210000Z");
    expect(buildIcs("Anna", "Venue", "", start, end)).toContain("DTSTART:20270821T150000Z");
  });
});
