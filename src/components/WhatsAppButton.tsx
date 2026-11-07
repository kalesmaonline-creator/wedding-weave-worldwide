import { MessageCircle } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { waLink } from "@/lib/concierge";
import { OFFERS_COPY } from "@/lib/home-offers-copy";

/** Floating WhatsApp button. Hidden on guest-facing pages (RSVP, guestbook). */
export function WhatsAppButton() {
  const { lang } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname.startsWith("/rsvp") || pathname.startsWith("/guestbook")) return null;
  const c = OFFERS_COPY[lang].wa;
  return (
    <a
      href={waLink(c.msg)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={c.label}
      className="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C7E]"
    >
      <MessageCircle aria-hidden="true" className="h-7 w-7" />
    </a>
  );
}
