import { Link } from "@tanstack/react-router";
import { useI18n, type Lang } from "@/lib/i18n";
import { useSession } from "@/lib/auth";

const COPY: Record<Lang, { title: string; text: string; cta: string; demo: string }> = {
  el: {
    title: "Ετοιμάζετε τον γάμο σας;",
    text: "Δοκιμάστε δωρεάν το ψηφιακό σας προσκλητήριο σε 1 λεπτό, χωρίς κωδικούς.",
    cta: "Φτιάξτε το Προσκλητήριό σας Δωρεάν →",
    demo: "▶ Δείτε ζωντανό demo Σαντορίνης",
  },
  en: {
    title: "Planning your wedding?",
    text: "Try your digital invitation for free in 1 minute — no password needed.",
    cta: "Create your invitation for free →",
    demo: "▶ View the live Santorini wedding demo",
  },
  it: {
    title: "State organizzando il vostro matrimonio?",
    text: "Provate gratis il vostro invito digitale in 1 minuto, senza password.",
    cta: "Create il vostro invito gratis →",
    demo: "▶ Guardate la demo dal vivo di Santorini",
  },
};

/** Bridge for couples who land on a public page signed out: create without signing up, or try the live demo. */
export function CoupleBridge({ className = "" }: { className?: string }) {
  const { lang } = useI18n();
  const { session, ready } = useSession();
  // Hidden until the session is known, so signed-in couples never see it flash.
  if (!ready || session) return null;
  const c = COPY[lang];
  return (
    <div className={`rounded-2xl border border-gold/30 bg-gold/5 p-5 text-center ${className}`}>
      <p className="font-display text-lg text-foreground">{c.title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{c.text}</p>
      <div className="mt-3 flex flex-col items-center justify-center gap-2 sm:flex-row">
        <Link
          to="/create"
          search={{ type: "wedding" }}
          className="btn-gold inline-flex min-h-11 items-center justify-center px-5 text-sm"
        >
          {c.cta}
        </Link>
        <Link
          to="/demo/$slug"
          params={{ slug: "santorini" }}
          className="btn-outline-gold inline-flex min-h-12 items-center justify-center px-6 text-sm"
        >
          {c.demo}
        </Link>
      </div>
    </div>
  );
}
