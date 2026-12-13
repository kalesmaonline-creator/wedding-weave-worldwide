import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
const COPY = { el: { title: 'Διαγραφή από ενημερώσεις Kalesma', button: 'Διαγραφή από ενημερώσεις', bad: 'Ο σύνδεσμος δεν είναι έγκυρος.', done: 'Δεν θα λαμβάνετε πλέον ενημερώσεις προώθησης. Οι ειδοποιήσεις παραγγελιών συνεχίζονται.' }, en: { title: 'Unsubscribe from Kalesma updates', button: 'Unsubscribe', bad: 'This link is invalid.', done: 'You will no longer receive marketing updates. Order notifications continue.' }, it: { title: 'Annulla iscrizione agli aggiornamenti Kalesma', button: 'Annulla iscrizione', bad: 'Il link non è valido.', done: 'Non riceverai più aggiornamenti promozionali. Le notifiche degli ordini continuano.' } };
function language(request: Request) { return z.enum(['el','en','it']).catch('el').parse(new URL(request.url).searchParams.get('lang')); }
function page(text: string, form = '', status = 200, lang = 'el') {
  return new Response(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kalesma</title></head><body><h1>${text}</h1>${form}</body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' } });
}
export const Route = createFileRoute('/api/public/professional-email')({ server: { handlers: {
  GET: async ({ request }) => {
    const lang = language(request); const c = COPY[lang];
    if (!z.string().regex(/^[0-9a-f]{32}$/).safeParse(new URL(request.url).searchParams.get('token')).success) return page(c.bad, '', 400, lang);
    return page(c.title, `<form method="post"><button type="submit">${c.button}</button></form>`, 200, lang);
  },
  POST: async ({ request }) => {
    const lang = language(request); const c = COPY[lang];
    const parsed = z.string().regex(/^[0-9a-f]{32}$/).safeParse(new URL(request.url).searchParams.get('token'));
    if (!parsed.success) return page(c.bad, '', 400, lang);
    const { unsubscribeByToken } = await import('@/lib/referral.server');
    const ok = await unsubscribeByToken(parsed.data);
    return page(ok ? c.done : c.bad, '', ok ? 200 : 400, lang);
  },
} } });