import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Mail, QrCode, Send, Users } from "lucide-react";
import { PageShell, SectionHead } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { INV_PAGE } from "@/lib/invitations-page";

export const Route = createFileRoute("/digital-invitations")({
  head: () => ({
    meta: [
      { title: INV_PAGE.metaTitle.el },
      { name: "description", content: INV_PAGE.metaDesc.el },
      { property: "og:title", content: INV_PAGE.metaTitle.el },
      { property: "og:description", content: INV_PAGE.metaDesc.el },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DigitalInvitationsPage,
});

const ICONS = [Send, Users, QrCode, Mail];

function DigitalInvitationsPage() {
  const { t, lang } = useI18n();
  return (
    <PageShell>
      <section className="px-6 py-20 md:px-12">
        <SectionHead as="h1" eyebrow={INV_PAGE.eyebrow[lang]} title={INV_PAGE.title[lang]} subtitle={INV_PAGE.subtitle[lang]} />
        <ul className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-2">
          {INV_PAGE.features.map((f, i) => {
            const Icon = ICONS[i % ICONS.length] ?? Send;
            return (
              <li key={i}>
                {i === 0 ? (
                <Link to="/auth" className="card-elegant block h-full p-5 transition hover:shadow-md">
                  <Icon className="h-6 w-6 text-gold" />
                  <h2 className="mt-3 font-display text-xl text-foreground">{f.title[lang]}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{f.text[lang]}</p>
                  <span className="mt-3 inline-block text-xs font-medium text-gold">{t.eventTypes.open} →</span>
                </Link>
                ) : (
                <Link to="/rsvp/$token" params={{ token: "demo-token" }} className="card-elegant block h-full p-5 transition hover:shadow-md">
                  <Icon className="h-6 w-6 text-gold" />
                  <h2 className="mt-3 font-display text-xl text-foreground">{f.title[lang]}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{f.text[lang]}</p>
                  <span className="mt-3 inline-block text-xs font-medium text-gold">{t.eventTypes.open} →</span>
                </Link>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="text-center font-display text-3xl text-foreground">{INV_PAGE.howTitle[lang]}</h2>
          <ol className="mt-8 space-y-4">
            {INV_PAGE.steps.map((s, i) => (
              <li key={i} className="card-elegant flex items-start gap-3 p-5 text-foreground">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-gold" /> {s[lang]}
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-12 flex justify-center gap-3">
          <Link to="/auth" className="btn-gold px-6 py-3 text-sm">{INV_PAGE.cta[lang]}</Link>
          <Link to="/" hash="pricing" className="rounded-md border px-6 py-3 text-sm text-foreground hover:bg-muted">{t.nav.pricing}</Link>
        </div>
      </section>
    </PageShell>
  );
}
