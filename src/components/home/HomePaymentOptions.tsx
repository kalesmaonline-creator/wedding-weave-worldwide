import { Link } from "@tanstack/react-router";
import { ArrowRight, Camera, Landmark } from "lucide-react";
import { PaymentBadges } from "@/components/PaymentBadges";
import { Button } from "@/components/ui/button";
import { ADDON_FALLBACK, LPS_SALES_ENABLED, PHOTO_STREAM_COPY } from "@/lib/addons";
import { useSession } from "@/lib/auth";
import { money } from "@/lib/commission";
import { HOME_PAYMENT_COPY } from "@/lib/home-payment-copy";
import type { Lang } from "@/lib/i18n";

/** Public presentation only; purchases stay in the existing signed-in flow. */
export function HomePaymentOptions({ lang }: { lang: Lang }) {
  const { session } = useSession();
  const c = HOME_PAYMENT_COPY[lang];
  const photos = PHOTO_STREAM_COPY[lang];

  return (
    <div className="mt-8">
      <div className="border-y py-4 text-center" aria-label={c.payments}>
        <Landmark className="mx-auto mb-2 h-5 w-5 text-gold" aria-hidden />
        <p className="text-sm font-semibold">{c.methods}</p>
        <PaymentBadges label={c.payments} className="mt-3" />
        <p className="mt-3 text-xs text-muted-foreground">{c.otherMethods} {c.confirmation}</p>
      </div>
      {LPS_SALES_ENABLED && (
        <article className="mt-6 rounded-lg border bg-background p-5 sm:p-6" aria-labelledby="home-photo-stream-title">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-gold"><Camera className="h-5 w-5 shrink-0" aria-hidden />{photos.name}</p>
              <h3 id="home-photo-stream-title" className="font-display text-2xl">{c.photos}</h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{photos.desc}</p>
              <p className="mt-3 text-sm">{c.basic.replace("{price}", money(ADDON_FALLBACK.bump))}</p>
              <p className="mt-1 text-sm font-semibold">{photos.inPremium}</p>
            </div>
            <div className="md:max-w-64 md:text-center">
              <p className="text-sm text-muted-foreground">{c.standalone}</p>
              <p className="my-2 font-display text-4xl">{money(ADDON_FALLBACK.standalone)}</p>
              <p className="mb-4 text-xs text-muted-foreground">{photos.addonNote}</p>
              <Button asChild className="btn-gold h-auto min-h-12 w-full whitespace-normal px-4 py-3">
                {session ? (
                  <Link to="/guests">{c.buy}<ArrowRight className="shrink-0" aria-hidden /></Link>
                ) : (
                  <Link to="/auth" search={{ next: "/guests" }}>{c.buy}<ArrowRight className="shrink-0" aria-hidden /></Link>
                )}
              </Button>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}