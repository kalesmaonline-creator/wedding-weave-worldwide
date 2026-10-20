export function preferredLanguage(saved: string | null, browser: string): 'el' | 'en' | 'it' {
  if (saved === 'el' || saved === 'en' || saved === 'it') return saved;
  const language = browser.toLowerCase();
  return language.startsWith('el') ? 'el' : language.startsWith('it') ? 'it' : 'en';
}