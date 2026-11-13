import { describe, expect, it } from "vitest";
import { isCrawler, preferredLanguage } from "@/lib/language";

describe("preferredLanguage", () => {
  it("always honours a language the visitor chose", () => {
    expect(preferredLanguage("el", ["en-US"])).toBe("el");
    expect(preferredLanguage("it", "de-DE")).toBe("it");
    expect(preferredLanguage("en", ["el-GR"])).toBe("en");
  });

  it("gives Greek browsers Greek and English browsers English", () => {
    expect(preferredLanguage(null, ["el-GR", "en"])).toBe("el");
    expect(preferredLanguage(null, ["en-GB"])).toBe("en");
  });

  it("defaults an Italian browser to English unless Italian was chosen", () => {
    expect(preferredLanguage(null, ["it-IT"])).toBe("en");
    expect(preferredLanguage("it", ["it-IT"])).toBe("it");
  });

  it("falls back to English for every other browser language", () => {
    expect(preferredLanguage(null, ["de-DE"])).toBe("en");
    expect(preferredLanguage(null, ["fr", "es"])).toBe("en");
    expect(preferredLanguage(null, [])).toBe("en");
  });

  it("picks Greek when any listed browser language is Greek", () => {
    expect(preferredLanguage(null, ["de-DE", "el"])).toBe("el");
  });

  it("ignores an unknown saved value", () => {
    expect(preferredLanguage("xx", ["it"])).toBe("en");
  });
});

describe("isCrawler", () => {
  it("recognises search and preview bots", () => {
    expect(isCrawler("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(true);
    expect(isCrawler("facebookexternalhit/1.1")).toBe(true);
  });

  it("does not flag ordinary browsers", () => {
    expect(isCrawler("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1")).toBe(false);
  });
});
