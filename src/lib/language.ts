export type SiteLang = 'el' | 'en' | 'it';

/** Search-engine and link-preview crawlers keep the server-rendered Greek pages. */
export function isCrawler(userAgent: string): boolean {
  return /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|embedly|preview/i.test(userAgent);
}

/**
 * Picks the site language.
 * 1. A language the visitor chose (saved) always wins.
 * 2. Otherwise the first browser language we support (Greek, Italian, English) wins.
 * 3. Any other browser language (German, French, Spanish, ...) gets English.
 */
export function preferredLanguage(saved: string | null, browser: string | readonly string[]): SiteLang {
  if (saved === 'el' || saved === 'en' || saved === 'it') return saved;
  const list = (typeof browser === 'string' ? [browser] : browser).map((l) => l.toLowerCase());
  for (const language of list) {
    if (language.startsWith('el')) return 'el';
    if (language.startsWith('it')) return 'it';
    if (language.startsWith('en')) return 'en';
  }
  return 'en';
}
