import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { waLink } from "@/lib/concierge";
import { useI18n } from "@/lib/i18n";

/** Starting prices of the two planning packages (EUR). */
export const PLANNING_FROM = { dayOf: 490, full: 1200 } as const;

const COPY = {
  el: {
    ask: "Χρειάζεστε πλήρη οργάνωση ή συντονισμό την ημέρα του γάμου;", open: "Δείτε τα πακέτα Wedding Planning →",
    title: "Πακέτα Wedding Planning", sub: "Για ζευγάρια που θέλουν άνθρωπο δίπλα τους, πριν και την ημέρα του γάμου.",
    dayOf: "VIP + Συντονισμός Ημέρας Γάμου", dayOfText: "Περιλαμβάνει όλο το VIP πακέτο + παρουσία & συντονισμό προμηθευτών την ημέρα της εκδήλωσης.",
    full: "Full Wedding Planning", fullText: "Πλήρης οργάνωση από το μηδέν, εύρεση χώρου & προμηθευτών, budget και συντονισμός.",
    from: "από", cta: "Ζητήστε Δωρεάν Γνωριμία στο WhatsApp",
    wa: "Γεια σας! Θα ήθελα μια δωρεάν γνωριμία για τα πακέτα Wedding Planning του Kalesma.",
  },
  en: {
    ask: "Need full planning or coordination on your wedding day?", open: "See the Wedding Planning packages →",
    title: "Wedding Planning packages", sub: "For couples who want someone by their side, before and on the wedding day.",
    dayOf: "VIP + Wedding Day Coordination", dayOfText: "Includes the whole VIP package + on-site presence and vendor coordination on the day of the event.",
    full: "Full Wedding Planning", fullText: "Complete planning from scratch: finding the venue and vendors, budget and coordination.",
    from: "from", cta: "Ask for a free intro call on WhatsApp",
    wa: "Hello! I would like a free intro call about Kalesma's Wedding Planning packages.",
  },
  it: {
    ask: "Vi serve un'organizzazione completa o il coordinamento nel giorno del matrimonio?", open: "Scoprite i pacchetti Wedding Planning →",
    title: "Pacchetti Wedding Planning", sub: "Per le coppie che desiderano una persona al loro fianco, prima e durante il giorno del matrimonio.",
    dayOf: "VIP + Coordinamento del giorno del matrimonio", dayOfText: "Include tutto il pacchetto VIP + presenza e coordinamento dei fornitori il giorno dell'evento.",
    full: "Full Wedding Planning", fullText: "Organizzazione completa da zero: ricerca di location e fornitori, budget e coordinamento.",
    from: "da", cta: "Richiedete un primo incontro gratuito su WhatsApp",
    wa: "Buongiorno! Vorrei un primo incontro gratuito per i pacchetti Wedding Planning di Kalesma.",
  },
} as const;

/** Wedding Planning upsell under the VIP Concierge card. Contact happens over WhatsApp. */
export function PlanningUpsell() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const price = (n: number) => `(${c.from} ${n.toLocaleString("el-GR")}€)`;
  return (
    <Dialog>
      <p className="mt-5 text-sm text-muted-foreground">
        {c.ask}{" "}
        <DialogTrigger asChild><button type="button" className="font-medium text-gold underline-offset-4 hover:underline">{c.open}</button></DialogTrigger>
      </p>
      <DialogContent>
        <DialogHeader><DialogTitle>{c.title}</DialogTitle><DialogDescription>{c.sub}</DialogDescription></DialogHeader>
        <div className="space-y-4 text-left">
          <div className="rounded-lg border p-4">
            <p className="font-display text-xl">{c.dayOf} <span className="text-gold">{price(PLANNING_FROM.dayOf)}</span></p>
            <p className="mt-1 text-sm text-muted-foreground">{c.dayOfText}</p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="font-display text-xl">{c.full} <span className="text-gold">{price(PLANNING_FROM.full)}</span></p>
            <p className="mt-1 text-sm text-muted-foreground">{c.fullText}</p>
          </div>
          <Button asChild className="btn-gold min-h-12 w-full whitespace-normal">
            <a href={waLink(c.wa)} target="_blank" rel="noopener noreferrer">{c.cta}</a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
