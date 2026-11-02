import { MessageCircle, Phone } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { CONTACT } from "@/lib/contact";

const LABEL: Record<Lang, { call: string; wa: string }> = {
  el: { call: "Κλήση", wa: "WhatsApp" },
  en: { call: "Call", wa: "WhatsApp" },
  it: { call: "Chiama", wa: "WhatsApp" },
};

/** Phone and WhatsApp links. Opens WhatsApp in a new tab. */
export function ContactLinks({ lang, className = "", linkClass = "" }: { lang: Lang; className?: string; linkClass?: string }) {
  const l = LABEL[lang];
  return (
    <ul className={className}>
      <li>
        <a href={CONTACT.phoneHref} className={`inline-flex items-center gap-2 ${linkClass}`}>
          <Phone aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{l.call}: {CONTACT.phoneDisplay}</span>
        </a>
      </li>
      <li>
        <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 ${linkClass}`}>
          <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{l.wa}: {CONTACT.phoneDisplay}</span>
        </a>
      </li>
    </ul>
  );
}
