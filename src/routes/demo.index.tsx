import { useEffect } from "react";
import { trackFunnel } from "@/lib/posthog";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { InviteFooter } from "@/components/InviteFooter";
import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { seoHead } from "@/lib/seo";
import { DEMO_INDEX_COPY, DEMO_INVITATIONS, DEMO_SLUGS, DEMO_UI } from "@/lib/demo-invitations";
import santoriniImg from "@/assets/demo-santorini.jpg";
import athensImg from "@/assets/demo-athens.jpg";

const IMG = { santorini: santoriniImg, athens: athensImg } as const;
const ALT = {
  santorini: "Αψίδα γάμου στη Σαντορίνη με θέα την καλντέρα",
  athens: "Τραπέζια δεξίωσης σε ταράτσα με θέα την Ακρόπολη",
} as const;

export const Route = createFileRoute("/demo/")({
  head: () => seoHead("/demo", {
    title: "Δείγματα ψηφιακών προσκλητηρίων γάμου με RSVP | Kalesma",
    description: "Δείτε δύο ολοκληρωμένα δείγματα προσκλητηρίου γάμου — στη Σαντορίνη και στην Αθήνα — με RSVP, χάρτες, πλάνο τραπεζιών και βιβλίο ευχών.",
  }),
  component: DemoIndex,
});

function DemoIndex() {
  useEffect(() => { trackFunnel("funnel_view_demo", { demo: "index" }); }, []);
  const { lang } = useI18n();
  const c = DEMO_INDEX_COPY[lang];
  const u = DEMO_UI[lang];
  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-5 py-16">
        <div className="text-center">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl text-foreground md:text-5xl">{c.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">{c.subtitle}</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {DEMO_SLUGS.map((s) => {
            const d = DEMO_INVITATIONS[s];
            return (
              <Link key={s} to="/demo/$slug" params={{ slug: s }} className="card-elegant group block overflow-hidden">
                <img src={IMG[s]} alt={ALT[s]} width={1600} height={1008} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                <div className="p-6">
                  <p className="eyebrow">{d.eyebrow[lang]}</p>
                  <h2 className="mt-1 font-display text-3xl text-foreground">{d.couple[lang]}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{d.dateLabel[lang]}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4 text-gold" />{d.placeLabel[lang]}</p>
                  <span className="btn-gold mt-5 block px-5 py-3 text-center">{c.open}</span>
                </div>
              </Link>
            );
          })}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-center">
          <Link to="/create" search={{ type: "wedding" }} className="btn-outline-navy px-6 py-3">{u.createFree}</Link>
          <Link to="/rsvp/$token" params={{ token: "demo-token" }} className="text-sm text-gold hover:underline">{c.classic}: {c.classicText}</Link>
        </div>
      </div>
      <InviteFooter />
    </PageShell>
  );
}
