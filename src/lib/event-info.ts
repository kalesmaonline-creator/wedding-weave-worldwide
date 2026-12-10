import type { Lang } from '@/lib/i18n';

/** Sample event: Saturday 12 September 2026, 18:30 Athens time (UTC+3). */
export const EVENT_START = new Date('2026-09-12T15:30:00Z');
export const EVENT_END = new Date('2026-09-13T00:30:00Z');

const pad = (n: number) => String(n).padStart(2, '0');
const icsDate = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

export function googleCalendarUrl(title: string, location: string, details: string, start: Date = EVENT_START, end: Date = EVENT_END) {
  const p = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${icsDate(start)}/${icsDate(end)}`, location, details });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

const esc = (s: string) => s.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');

/** iCalendar file with reminders 1 day and 2 hours before. */
export function buildIcs(title: string, location: string, details: string, start: Date = EVENT_START, end: Date = EVENT_END) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kalesma//EN', 'BEGIN:VEVENT',
    `UID:${icsDate(start)}-${encodeURIComponent(title)}@kalesma`, `DTSTAMP:${icsDate(start)}`,
    `DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`,
    `SUMMARY:${esc(title)}`, `LOCATION:${esc(location)}`, `DESCRIPTION:${esc(details)}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM',
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
}

export function countdownParts(now: Date, start: Date = EVENT_START) {
  const ms = Math.max(0, start.getTime() - now.getTime());
  const s = Math.floor(ms / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

export const mapLinks = (q: string) => ({
  google: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  apple: `https://maps.apple.com/?q=${encodeURIComponent(q)}`,
  waze: `https://waze.com/ul?q=${encodeURIComponent(q)}&navigate=yes`,
});

type Copy = {
  countdown: string; days: string; hours: string; minutes: string; seconds: string; started: string;
  calendar: string; google: string; ics: string; calNote: string;
  dressTitle: string; dressCode: string; dressText: string;
  travelTitle: string; travelText: string; hotels: string[]; shuttle: string;
  faqTitle: string; faq: { q: string; a: string }[]; sampleNote: string;
};

export const eventCopy: Record<Lang, Copy> = {
  el: {
    countdown: 'Αντίστροφη μέτρηση', days: 'Ημέρες', hours: 'Ώρες', minutes: 'Λεπτά', seconds: 'Δευτ.', started: 'Η μεγάλη μέρα έφτασε!',
    calendar: 'Προσθήκη στο ημερολόγιο', google: 'Google Calendar', ics: 'Apple / Outlook (.ics)', calNote: 'Με υπενθύμιση 1 ημέρα και 2 ώρες πριν.',
    dressTitle: 'Dress code', dressCode: 'Elegant Cocktail', dressText: 'Ανοιχτοί γήινοι τόνοι, ελιά και χρυσό. Η δεξίωση είναι σε γρασίδι — προτιμήστε φαρδύ τακούνι.',
    travelTitle: 'Διαμονή & μεταφορά', travelText: 'Για καλεσμένους εκτός Αθήνας:', hotels: ['Ξενοδοχείο Βάρκιζα — κωδικός MN2026 (−10%)', 'Ξενοδοχείο Βούλα — κοντά στο λεωφορείο'],
    shuttle: 'Λεωφορείο: 17:30 από πλ. Βούλας προς εκκλησία, επιστροφή 00:30 & 02:00 από το κτήμα.',
    faqTitle: 'Συχνές ερωτήσεις',
    faq: [
      { q: 'Επιτρέπονται τα παιδιά;', a: 'Ναι, τα παιδιά είναι ευπρόσδεκτα. Δηλώστε τα στον αριθμό καλεσμένων.' },
      { q: 'Υπάρχει στάθμευση;', a: 'Ναι, δωρεάν στάθμευση με valet στο κτήμα.' },
      { q: 'Τι ώρα να έρθω;', a: 'Προτείνουμε να βρίσκεστε στην εκκλησία έως τις 18:15.' },
      { q: 'Υπάρχει πρόγραμμα την επόμενη μέρα;', a: 'Χαλαρό brunch την Κυριακή στις 12:00 — λεπτομέρειες σύντομα.' },
    ],
    sampleNote: 'Ενδεικτικά στοιχεία δείγματος.',
  },
  en: {
    countdown: 'Countdown', days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Sec.', started: 'The big day is here!',
    calendar: 'Add to calendar', google: 'Google Calendar', ics: 'Apple / Outlook (.ics)', calNote: 'With reminders 1 day and 2 hours before.',
    dressTitle: 'Dress code', dressCode: 'Elegant Cocktail', dressText: 'Soft earthy tones, olive and gold. The reception is on grass — block heels recommended.',
    travelTitle: 'Stay & travel', travelText: 'For guests travelling from afar:', hotels: ['Varkiza hotel — code MN2026 (−10%)', 'Voula hotel — next to the shuttle stop'],
    shuttle: 'Shuttle: 17:30 from Voula square to the church, returns 00:30 & 02:00 from the estate.',
    faqTitle: 'Frequently asked questions',
    faq: [
      { q: 'Are children welcome?', a: 'Yes, children are welcome. Please include them in your guest count.' },
      { q: 'Is there parking?', a: 'Yes, free valet parking at the estate.' },
      { q: 'What time should I arrive?', a: 'Please be at the church by 18:15.' },
      { q: 'Is anything planned the next day?', a: 'A relaxed Sunday brunch at 12:00 — details soon.' },
    ],
    sampleNote: 'Illustrative sample details.',
  },
  it: {
    countdown: 'Conto alla rovescia', days: 'Giorni', hours: 'Ore', minutes: 'Minuti', seconds: 'Sec.', started: 'Il grande giorno è arrivato!',
    calendar: 'Aggiungi al calendario', google: 'Google Calendar', ics: 'Apple / Outlook (.ics)', calNote: 'Con promemoria 1 giorno e 2 ore prima.',
    dressTitle: 'Dress code', dressCode: 'Elegant Cocktail', dressText: 'Toni terrosi tenui, oliva e oro. Il ricevimento è sul prato — consigliati tacchi larghi.',
    travelTitle: 'Alloggio e trasporti', travelText: 'Per gli ospiti che arrivano da lontano:', hotels: ['Hotel a Varkiza — codice MN2026 (−10%)', 'Hotel a Voula — vicino alla navetta'],
    shuttle: 'Navetta: 17:30 da piazza Voula alla chiesa, ritorno 00:30 e 02:00 dalla tenuta.',
    faqTitle: 'Domande frequenti',
    faq: [
      { q: 'I bambini sono benvenuti?', a: 'Sì, i bambini sono benvenuti. Includeteli nel numero di ospiti.' },
      { q: "C'è parcheggio?", a: 'Sì, parcheggio gratuito con valet presso la tenuta.' },
      { q: 'A che ora arrivare?', a: 'Vi chiediamo di essere in chiesa entro le 18:15.' },
      { q: 'È previsto qualcosa il giorno dopo?', a: 'Un brunch rilassato domenica alle 12:00 — dettagli a breve.' },
    ],
    sampleNote: 'Dati di esempio indicativi.',
  },
};
