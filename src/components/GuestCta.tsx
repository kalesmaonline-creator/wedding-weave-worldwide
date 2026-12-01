import { Link } from "@tanstack/react-router";
import { useI18n, type Lang } from "@/lib/i18n";

const COPY: Record<Lang, { text: string; cta: string }> = {
  el: { text: "Οργανώνετε κι εσείς εκδήλωση;", cta: "Φτιάξτε το δικό σας ψηφιακό προσκλητήριο δωρεάν" },
  en: { text: "Planning an event of your own?", cta: "Create your own digital invitation for free" },
  it: { text: "Organizzate anche voi un evento?", cta: "Crea la tua partecipazione digitale gratis" },
};

/** Quiet, low-pressure pointer for guests of a real invitation. Links to the public create page only; no guest or event data is passed. */
export function GuestCta() {
  const { lang } = useI18n();
  const c = COPY[lang] ?? COPY.el;
  return (
    <p className="mt-10 border-t border-border pt-5 text-center text-xs text-muted-foreground">
      {c.text}{" "}
      <Link to="/create" search={{ type: "wedding" }} className="underline underline-offset-2 hover:text-foreground">{c.cta}</Link>
    </p>
  );
}
