import { OFFERS_COPY } from './home-offers-copy';
import type { Lang } from './i18n';

export function customerCampaign(ageDays: number, sent: ReadonlySet<string>): string | null {
  for (const [day, key] of [[1, 'welcome'], [3, 'photos'], [7, 'coupon']] as const) {
    if (ageDays >= day && !sent.has(key)) return key;
  }
  if (ageDays < 14) return null;
  const key = `weekly-${Math.floor((ageDays - 14) / 7)}`;
  return sent.has(key) ? null : key;
}
export function canSendCustomerEmail(input: { consent: boolean; confirmed: boolean; privileged: boolean; accountExists: boolean; lastSentAt: string | null; now: number }): boolean {
  return input.consent && input.confirmed && !input.privileged && input.accountExists && (!input.lastSentAt || input.now - Date.parse(input.lastSentAt) >= 24 * 3600_000);
}
export function draftReminderEligible(input: { consent: boolean; paidLive: boolean; reminderSent: boolean; updatedAt: string; now: number }): boolean {
  return input.consent && !input.paidLive && !input.reminderSent && input.now - Date.parse(input.updatedAt) >= 72 * 3600_000;
}
const M = {
  el: { welcome: ['Καλώς ήρθατε στο Kalesma', 'Ξεκινήστε με τρία απλά βήματα: ελέγξτε ημερομηνία και χώρο, συμπληρώστε το προσκλητήριο και συγκεντρώστε τη λίστα καλεσμένων.'], photos: ['Οι φωτογραφίες της εκδήλωσής σας σε ένα σημείο', 'Με το ψηφιακό άλμπουμ φωτογραφιών, οι καλεσμένοι μπορούν να μοιράζονται φωτογραφίες μέσω του συνδέσμου ή του QR της εκδήλωσης. Δείτε τις διαθέσιμες επιλογές και τι περιλαμβάνει το πακέτο σας πριν αγοράσετε.'], coupon: ['Το κουπόνι σας για το Premium', 'Για το Premium μπορείτε να χρησιμοποιήσετε το KALESMA15 για έκπτωση 15%. Δεν πρόκειται για νέα προσφορά και δεν υπάρχει νέο χρονικό όριο.'], reminder: ['Χρειάζεστε βοήθεια με το προσκλητήριό σας;', 'Ξεκινήσατε το προσκλητήριό σας στο Kalesma. Αν κάποιο βήμα σας δυσκόλεψε, είμαι εδώ για να σας βοηθήσω. Αν έχετε ήδη ολοκληρώσει την προετοιμασία σας, δεν χρειάζεται να κάνετε κάτι.'], weekly: ['Μία μικρή συμβουλή για την εκδήλωσή σας', ['Ελέγξτε για διπλοεγγραφές στη λίστα καλεσμένων πριν στείλετε τις προσκλήσεις.', 'Προσθέστε σαφή ώρα και διεύθυνση για την τελετή και τη δεξίωση.', 'Συγκεντρώστε τις απαντήσεις συμμετοχής πριν οργανώσετε τα τραπέζια.', 'Επιβεβαιώστε το πρόγραμμα της ημέρας με τους επαγγελματίες που έχετε επιλέξει.']], signature: 'Αγγελική Καρβέλα', unsubscribe: 'Διαγραφή από τις ενημερώσεις', confirm: 'Επιβεβαιώστε τις ενημερώσεις του Kalesma', confirmBody: 'Ζητήσατε ενημερώσεις από το Kalesma. Επιβεβαιώστε τη διεύθυνσή σας για να ξεκινήσουν. Αν δεν το ζητήσατε, αγνοήστε αυτό το μήνυμα.' },
  en: { welcome: ['Welcome to Kalesma', 'Start with three simple steps: check the date and venue, complete your invitation and bring your guest list together.'], photos: ['Your celebration photos in one place', 'With the digital photo album, guests can share photos using your event link or QR code. Check the available options and what your plan includes before purchasing.'], coupon: ['Your Premium coupon', 'Use KALESMA15 for 15% off Premium. This is an existing offer, with no new deadline.'], reminder: ['Would you like help with your invitation?', 'You started your invitation on Kalesma. If a step was difficult, I am here to help. If you have already finished your preparations, no action is needed.'], weekly: ['A small tip for your celebration', ['Check your guest list for duplicate entries before sending invitations.', 'Add a clear time and address for your ceremony and reception.', 'Collect attendance replies before arranging tables.', 'Confirm the day’s schedule with your selected professionals.']], signature: 'Angeliki Karvela', unsubscribe: 'Unsubscribe from updates', confirm: 'Confirm your Kalesma updates', confirmBody: 'You requested updates from Kalesma. Confirm your email to start receiving them. If this was not you, ignore this message.' },
  it: { welcome: ['Benvenuti su Kalesma', 'Iniziate con tre semplici passi: controllate data e luogo, completate l’invito e riunite la lista degli ospiti.'], photos: ['Le foto del vostro evento in un unico posto', 'Con l’album fotografico digitale, gli ospiti possono condividere foto tramite il link o il QR dell’evento. Controllate le opzioni e cosa include il vostro pacchetto prima dell’acquisto.'], coupon: ['Il vostro codice per Premium', 'Usate KALESMA15 per il 15% di sconto su Premium. È un’offerta esistente, senza una nuova scadenza.'], reminder: ['Avete bisogno di aiuto con il vostro invito?', 'Avete iniziato il vostro invito su Kalesma. Se un passaggio è stato difficile, sono qui per aiutarvi. Se avete già completato i preparativi, non serve fare nulla.'], weekly: ['Un piccolo consiglio per il vostro evento', ['Controllate le voci duplicate nella lista ospiti prima di inviare gli inviti.', 'Aggiungete un orario e un indirizzo chiari per cerimonia e ricevimento.', 'Raccogliete le risposte prima di organizzare i tavoli.', 'Confermate il programma della giornata con i professionisti scelti.']], signature: 'Angeliki Karvela', unsubscribe: 'Annulla iscrizione', confirm: 'Confermate gli aggiornamenti Kalesma', confirmBody: 'Avete richiesto aggiornamenti da Kalesma. Confermate l’indirizzo per iniziare a riceverli. Se non siete stati voi, ignorate questo messaggio.' },
} as const;
export function customerEmailCopy(campaign: string, lang: Lang) {
  const c = M[lang];
  if (campaign === 'confirmation') return { subject: c.confirm, body: c.confirmBody, signature: c.signature, unsubscribe: c.unsubscribe };
  const key = campaign === 'reminder' || campaign === 'photos' || campaign === 'coupon' || campaign === 'welcome' ? campaign : 'weekly';
  if (key === 'weekly') return { subject: c.weekly[0], body: c.weekly[1][Math.abs(Number(campaign.split('-')[1]) || 0) % 4] ?? c.weekly[1][0], signature: c.signature, unsubscribe: c.unsubscribe };
  const [subject, body] = c[key];
  const checklist = campaign === 'welcome' ? '\n\n' + OFFERS_COPY[lang].lead.months.map(([when, what]) => `${when}: ${what}`).join('\n') : '';
  return { subject, body: body + checklist, signature: c.signature, unsubscribe: c.unsubscribe };
}
