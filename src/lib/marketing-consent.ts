import type { Lang } from "@/lib/i18n";

/** Optional opt-in for offers and news. Never pre-ticked, never required to use the service. */
export const MARKETING_LABEL: Record<Lang, string> = {
  el: "Θέλω να λαμβάνω προσφορές και ενημερώσεις από το Kalesma",
  en: "I want to receive offers and updates from Kalesma",
  it: "Desidero ricevere offerte e aggiornamenti da Kalesma",
};
export const MARKETING_HINT: Record<Lang, string> = {
  el: "Προαιρετικό. Μπορείτε να το ανακαλέσετε οποτεδήποτε από τον σύνδεσμο διαγραφής.",
  en: "Optional. You can withdraw it at any time via the unsubscribe link.",
  it: "Facoltativo. Puoi revocarlo in qualsiasi momento dal link di disiscrizione.",
};

/**
 * Sign-up metadata read by a database trigger, which records the choice with its date, time and source.
 * Only applies when the account is created; the checkbox is never ticked for the person.
 */
export function signupMeta(consent: boolean, source: "create" | "auth", eventType?: string): Record<string, string | boolean> {
  const meta: Record<string, string | boolean> = { marketing_consent: consent === true, marketing_source: source };
  if (eventType) meta["event_type"] = eventType.slice(0, 30);
  return meta;
}
