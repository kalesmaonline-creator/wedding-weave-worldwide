import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Heart, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/site";
import { getRegistry } from "@/lib/guests.functions";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/invitation")({
  head: () => ({ meta: [{ title: "Invitation — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: InvitationPage,
});

const PRINT_CSS = `
@media print {
  body * { visibility: hidden; }
  #invitation-print, #invitation-print * { visibility: visible; }
  #invitation-print { position: absolute; inset: 0; margin: 0; }
  .inv-side { break-after: page; page-break-after: always; box-shadow: none !important; }
  .inv-side:last-child { break-after: auto; page-break-after: auto; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;

function InvitationPage() {
  const { t } = useI18n();
  const inv = t.invitation;
  const getRegFn = useServerFn(getRegistry);
  const [qr, setQr] = useState("");
  const [registry, setRegistry] = useState<{ iban: string | null; iris: string | null; note: string | null } | null>(null);

  useEffect(() => {
    import("qrcode").then(async (mod) => {
      const url = `${window.location.origin}/rsvp/demo`;
      const dataUrl = await mod.default.toDataURL(url, { width: 320, margin: 1, color: { dark: "#1a2332", light: "#f7f3ea" } });
      setQr(dataUrl);
    }).catch(() => {});
    getRegFn().then(setRegistry).catch(() => {});
  }, [getRegFn]);

  return (
    <PageShell>
      <style>{PRINT_CSS}</style>
      <section className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="font-display text-4xl text-foreground">{inv.title}</h1>
        <p className="mt-2 text-muted-foreground">{inv.sub}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => window.print()} className="btn-gold inline-flex items-center gap-2 px-6 py-2.5 text-sm">
            <Printer className="h-4 w-4" /> {inv.print}
          </button>
          <a href={`viber://forward?text=${encodeURIComponent(qr ? window.location.origin + "/rsvp/demo" : "")}`} className="btn-outline-navy px-6 py-2.5 text-sm">Viber</a>
          <a href={`https://wa.me/?text=${encodeURIComponent(qr ? window.location.origin + "/rsvp/demo" : "")}`} target="_blank" rel="noopener noreferrer" className="btn-outline-navy px-6 py-2.5 text-sm">WhatsApp</a>
          <p className="text-xs text-muted-foreground">{inv.qrHint}</p>
        </div>

        <div id="invitation-print" className="mt-8 space-y-8">
          {/* Front side */}
          <div className="inv-side card-elegant overflow-hidden bg-navy p-10 text-center shadow-elegant" style={{ backgroundColor: "#101b2d" }}>
            <div className="mx-auto max-w-md rounded-lg border border-gold/40 px-8 py-12">
              <Heart className="mx-auto h-8 w-8 fill-gold text-gold" />
              <p className="eyebrow mt-6 text-gold">{t.brand.tagline}</p>
              <h2 className="mt-4 font-display text-4xl text-hero-foreground">Μαρία &amp; Νίκος</h2>
              <div className="mx-auto mt-6 h-px w-24 bg-gold/50" />
              <p className="mt-6 text-sm text-hero-foreground/90">{t.rsvp.date}</p>
              <p className="mt-2 text-sm text-hero-foreground/70">{t.rsvp.ceremonyPlace}</p>
              <p className="mt-1 text-sm text-hero-foreground/70">{t.rsvp.receptionPlace}</p>
              <p className="mt-8 text-xs text-hero-foreground/60">{inv.sideFront} · Kalesma</p>
            </div>
          </div>

          {/* Back side with QR */}
          <div className="inv-side card-elegant overflow-hidden bg-navy p-10 text-center shadow-elegant" style={{ backgroundColor: "#101b2d" }}>
            <div className="mx-auto max-w-md rounded-lg border border-gold/40 px-8 py-10">
              <p className="eyebrow text-gold">RSVP</p>
              <h2 className="mt-3 font-display text-2xl text-hero-foreground">{t.rsvp.question}</h2>
              <p className="mt-3 text-sm text-hero-foreground/80">{inv.qrHint}</p>
              {qr
                ? <img src={qr} alt="RSVP QR" className="mx-auto mt-6 h-48 w-48 rounded-lg" />
                : <div className="mx-auto mt-6 h-48 w-48 animate-pulse rounded-lg bg-hero-foreground/10" />}
              <p className="mt-6 font-display text-lg text-gold">{t.rsvp.deadline}</p>
              {registry?.iban && <p className="mt-4 text-xs text-hero-foreground/70">{t.registry.iban}: {registry.iban}</p>}
              {registry?.iris && <p className="text-xs text-hero-foreground/70">{t.registry.iris}: {registry.iris}</p>}
              <p className="mt-8 text-xs text-hero-foreground/60">{inv.sideBack} · Kalesma</p>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
