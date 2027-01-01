import { useI18n } from "@/lib/i18n";

const COPY = {
  el: "Φτιάξε κι εσύ τη δική σου ψηφιακή πρόσκληση με το Kalesma",
  en: "Create your own digital invitation with Kalesma",
  it: "Crea anche tu il tuo invito digitale con Kalesma",
} as const;

/** Discreet referral footer on guest-facing invitation pages. */
export function InviteFooter({ brand }: { brand?: { name: string | null } | null } = {}) {
  const { lang } = useI18n();
  // B2B white-label: a partner's invitation shows "Created by <brand>", or nothing when the name is empty.
  if (brand) {
    if (!brand.name) return null;
    return <p className="mx-auto max-w-xl px-6 pb-8 pt-4 text-center text-xs text-muted-foreground">Created by {brand.name}</p>;
  }
  return (
    <p className="mx-auto max-w-xl px-6 pb-8 pt-4 text-center text-xs text-muted-foreground">
      <a href="/?utm_source=invitation" className="underline-offset-4 hover:text-gold hover:underline">{COPY[lang]}</a>
    </p>
  );
}
