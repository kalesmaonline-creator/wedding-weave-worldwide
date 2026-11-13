export type SiteLang = 'el' | 'en' | 'it';

/** Search-engine and link-preview crawlers keep the server-rendered Greek pages. */
export function isCrawler(userAgent: string): boolean {
  return /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|embedly|preview/i.test(userAgent);
}

/**
 * Picks the site language.
 * 1. A language the visitor chose (saved) always wins — including Italian.
 * 2. Otherwise a Greek browser (any listed language starting with "el") gets Greek.
 * 3. Every other browser language gets English.
 */
export function preferredLanguage(saved: string | null, browser: string | readonly string[]): SiteLang {
  if (saved === 'el' || saved === 'en' || saved === 'it') return saved;
  const list = (typeof browser === 'string' ? [browser] : browser).map((l) => l.toLowerCase());
  return list.some((l) => l.startsWith('el')) ? 'el' : 'en';
}
