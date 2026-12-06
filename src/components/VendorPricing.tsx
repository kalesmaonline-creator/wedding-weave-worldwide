import { Check, Minus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { Lang } from "@/lib/i18n";
import { VENDOR_PRICING } from "@/lib/vendor-pricing";
import { waLink } from "@/lib/concierge";
import { Button } from "@/components/ui/button";

function Cell({ value, label }: { value: boolean | string; label: string }) {
  if (value === true) return <Check className="mx-auto h-4 w-4 text-gold" aria-label={label} />;
  if (value === false) return <Minus className="mx-auto h-4 w-4 text-muted-foreground" aria-label={label} />;
  return <span>{value}</span>;
}

/**
 * Professional pricing, shown as two side-by-side tiers plus a comparison table
 * so the terms are readable in one look: 0€ to join, 5% only on confirmed work.
 */
export function VendorPricing({ lang }: { lang: Lang }) {
  const c = VENDOR_PRICING[lang];
  const [free, pro] = c.tiers;
  return (
    <section id="vendor-pricing" className="scroll-mt-4 border-y bg-card px-5 py-12">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-medium uppercase tracking-widest text-gold">{c.eyebrow}</p>
        <h2 className="mt-2 text-center font-display text-3xl">{c.title}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">{c.subtitle}</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <article className="flex flex-col rounded-xl border bg-background p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-gold">{free.badge}</p>
            <h3 className="mt-1 font-display text-2xl">{free.name}</h3>
            <p className="mt-3 font-display text-4xl">{free.price}</p>
            <p className="text-xs text-muted-foreground">{free.period}</p>
            <p className="mt-3 flex-1 text-sm text-muted-foreground">{free.lead}</p>
            <Button asChild className="btn-gold mt-5 min-h-12 whitespace-normal">
              <Link to="/vendor-apply">{free.cta}</Link>
            </Button>
          </article>
          <article className="flex flex-col rounded-xl border border-gold/60 bg-background p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-gold">{pro.badge}</p>
            <h3 className="mt-1 font-display text-2xl">{pro.name}</h3>
            <p className="mt-3 font-display text-4xl">{pro.price}</p>
            <p className="text-xs text-muted-foreground">{pro.period}</p>
            <p className="mt-3 flex-1 text-sm text-muted-foreground">{pro.lead}</p>
            <Button asChild className="btn-gold mt-5 min-h-12 whitespace-normal">
              <a href={waLink(pro.msg ?? "")} target="_blank" rel="noopener noreferrer">{pro.cta}</a>
            </Button>
          </article>
        </div>

        <div className="mt-8 overflow-x-auto rounded-lg border bg-background">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40">
                <th scope="col" className="p-3 text-left">{c.feature}</th>
                <th scope="col" className="p-3 text-center font-display">{free.name}</th>
                <th scope="col" className="p-3 text-center font-display">{pro.name}</th>
              </tr>
            </thead>
            <tbody>
              {c.rows.map(([label, a, b]) => (
                <tr key={label} className="border-b last:border-0">
                  <th scope="row" className="p-3 text-left font-normal">{label}</th>
                  <td className="p-3 text-center"><Cell value={a} label={label} /></td>
                  <td className="p-3 text-center"><Cell value={b} label={label} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mx-auto mt-5 max-w-2xl text-center text-sm text-foreground">{c.commission}</p>
        <p className="mx-auto mt-1 max-w-2xl text-center text-xs text-muted-foreground">{c.note}</p>
        <p className="mx-auto mt-1 max-w-2xl text-center text-xs text-muted-foreground">{c.activation}</p>
      </div>
    </section>
  );
}
