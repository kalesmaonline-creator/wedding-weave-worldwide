import { describe, expect, it } from "vitest";
import { MARKETING_POSTS } from "@/lib/marketing-calendar";
import { dictionaries } from "@/lib/i18n";

describe("two-week content calendar", () => {
  it("covers exactly 14 consecutive days, one post per day", () => {
    expect(MARKETING_POSTS).toHaveLength(14);
    expect(MARKETING_POSTS.map((p) => p.day)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
  });

  it("gives every post Greek and English hook, caption, hashtags and shot list", () => {
    for (const p of MARKETING_POSTS) {
      for (const l of ["el", "en"] as const) {
        expect(p[l].hook.length).toBeGreaterThan(10);
        expect(p[l].caption.length).toBeGreaterThan(30);
        expect(p[l].hashtags.length).toBeGreaterThanOrEqual(3);
        expect(p[l].hashtags.every((h) => h.startsWith("#"))).toBe(true);
      }
      expect(p.film.el.length).toBeGreaterThan(10);
      expect(p.film.en.length).toBeGreaterThan(10);
      expect(p.topic.el.length).toBeGreaterThan(2);
      expect(p.topic.en.length).toBeGreaterThan(2);
    }
  });

  it("only promises platforms the owner can post on by hand", () => {
    for (const p of MARKETING_POSTS) {
      expect(["TikTok", "Instagram", "TikTok + Instagram"]).toContain(p.platform);
    }
  });

  it("names the section in all three site languages", () => {
    for (const lang of ["en", "el", "it"] as const) {
      const a = dictionaries[lang].admin;
      expect(a.marketingTitle.length).toBeGreaterThan(5);
      expect(a.marketingCopy.length).toBeGreaterThan(2);
      expect(a.marketingNote.length).toBeGreaterThan(10);
      expect(a.marketingDay).toContain("{n}");
    }
  });
});
