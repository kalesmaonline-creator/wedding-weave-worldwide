import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { waLink } from "@/lib/concierge";

const WA_MSG = "Γεια σας! Θα ήθελα μια δωρεάν γνωριμία για τα πακέτα Wedding Planning του Kalesma.";

/** Wedding Planning upsell under the VIP Concierge card (Greek copy). Contact happens over WhatsApp. */
export function PlanningUpsell() {
  return (
    <Dialog>
      <p className="mt-5 text-sm text-muted-foreground">
        Χρειάζεστε πλήρη οργάνωση ή συντονισμό την ημέρα του γάμου;{" "}
        <DialogTrigger asChild><button type="button" className="font-medium text-gold underline-offset-4 hover:underline">Δείτε τα πακέτα Wedding Planning →</button></DialogTrigger>
      </p>
      <DialogContent>
        <DialogHeader><DialogTitle>Πακέτα Wedding Planning</DialogTitle><DialogDescription>Για ζευγάρια που θέλουν άνθρωπο δίπλα τους, πριν και την ημέρα του γάμου.</DialogDescription></DialogHeader>
        <div className="space-y-4 text-left">
          <div className="rounded-lg border p-4">
            <p className="font-display text-xl">VIP + Συντονισμός Ημέρας Γάμου <span className="text-gold">(από 490€)</span></p>
            <p className="mt-1 text-sm text-muted-foreground">Περιλαμβάνει όλο το VIP πακέτο + παρουσία &amp; συντονισμό προμηθευτών την ημέρα της εκδήλωσης.</p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="font-display text-xl">Full Wedding Planning <span className="text-gold">(από 1.200€)</span></p>
            <p className="mt-1 text-sm text-muted-foreground">Πλήρης οργάνωση από το μηδέν, εύρεση χώρου &amp; προμηθευτών, budget και συντονισμός.</p>
          </div>
          <Button asChild className="btn-gold min-h-12 w-full whitespace-normal">
            <a href={waLink(WA_MSG)} target="_blank" rel="noopener noreferrer">Ζητήστε Δωρεάν Γνωριμία στο WhatsApp</a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
