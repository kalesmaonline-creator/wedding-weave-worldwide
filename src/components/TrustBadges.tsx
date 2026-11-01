import { BadgeCheck, Lock, ShieldCheck } from "lucide-react";
import { useI18n, type Lang } from "@/lib/i18n";

/**
 * Set to true ONLY once Paddle checkout is actually live in this app.
 * Today payments are IRIS / bank transfer, confirmed manually by the Kalesma team,
 * so claiming "Verified payments via Paddle" would be false and misleading.
 */
export const PADDLE_CHECKOUT_LIVE = false;

type Badge = { icon: typeof Lock; title: string; sub: string };

const COPY: Record<Lang, { label: string; ssl: Badge; secure: Badge; verified: Badge; paddle: Badge }> = {
  el: {
    label: "Ασφάλεια και εμπιστοσύνη",
    ssl: { icon: Lock, title: "Κρυπτογράφηση SSL", sub: "Ασφαλής σύνδεση HTTPS" },
    secure: { icon: ShieldCheck, title: "Ασφαλής πληρωμή", sub: "IRIS ή κατάθεση, χωρίς στοιχεία κάρτας" },
    verified: { icon: BadgeCheck, title: "Επαληθευμένες πληρωμές", sub: "Επιβεβαίωση από την ομάδα Kalesma" },
    paddle: { icon: BadgeCheck, title: "Επαληθευμένες πληρωμές", sub: "Μέσω Paddle" },
  },
  en: {
    label: "Security and trust",
    ssl: { icon: Lock, title: "SSL encrypted", sub: "Secure HTTPS connection" },
    secure: { icon: ShieldCheck, title: "Secure checkout", sub: "IRIS or bank transfer, no card details" },
    verified: { icon: BadgeCheck, title: "Verified payments", sub: "Confirmed by the Kalesma team" },
    paddle: { icon: BadgeCheck, title: "Verified payments", sub: "Via Paddle" },
  },
  it: {
    label: "Sicurezza e fiducia",
    ssl: { icon: Lock, title: "Crittografia SSL", sub: "Connessione HTTPS sicura" },
    secure: { icon: ShieldCheck, title: "Pagamento sicuro", sub: "IRIS o bonifico, nessun dato di carta" },
    verified: { icon: BadgeCheck, title: "Pagamenti verificati", sub: "Confermati dal team Kalesma" },
    paddle: { icon: BadgeCheck, title: "Pagamenti verificati", sub: "Tramite Paddle" },
  },
};

/**
 * Discreet trust badges for pricing, checkout and the footer.
 * variant "dark" is for the navy footer; "light" for normal backgrounds.
 */
export function TrustBadges({
  variant = "light",
  compact = false,
  className = "",
}: {
  variant?: "light" | "dark";
  compact?: boolean;
  className?: string;
}) {
  const { lang } = useI18n();
  const c = COPY[lang];
  const badges = [c.ssl, c.secure, PADDLE_CHECKOUT_LIVE ? c.paddle : c.verified];
  const text = variant === "dark" ? "text-navy-foreground/70" : "text-muted-foreground";
  const strong = variant === "dark" ? "text-navy-foreground/90" : "text-foreground/80";

  return (
    <ul
      aria-label={c.label}
      className={`flex flex-wrap items-start justify-center gap-x-6 gap-y-3 text-xs ${text} ${className}`}
    >
      {badges.map(({ icon: Icon, title, sub }) => (
        <li key={title + sub} className="flex items-center gap-2">
          <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-gold" />
          <span className="leading-tight">
            <span className={`block font-medium ${strong}`}>{title}</span>
            {!compact && <span className="block">{sub}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
