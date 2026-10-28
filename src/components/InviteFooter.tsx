import { useI18n } from "@/lib/i18n";

const COPY = {
  el: "Φτιάξε κι εσύ τη δική σου ψηφιακή πρόσκληση με το Kalesma",
  en: "Create your own digital invitation with Kalesma",
  it: "Crea anche tu il tuo invito digitale con Kalesma",
} as const;

/** Discreet referral footer on guest-facing invitation pages. */
export function InviteFooter() {
  const { lang } = useI18n();
  return (
    <p className="mx-auto max-w-xl px-6 pb-8 pt-4 text-center text-xs text-muted-foreground">
      <a href="/?utm_source=invitation" className="underline-offset-4 hover:text-gold hover:underline">{COPY[lang]}</a>
    </p>
  );
}
