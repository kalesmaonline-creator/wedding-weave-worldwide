import { Link } from "@tanstack/react-router";
import { Camera, QrCode } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/lib/i18n";

/** Indicative split of a total event budget (percentages sum to 100). */
export const BUDGET_SPLIT = [
  { key: "venue", pct: 45 },
  { key: "photo", pct: 15 },
  { key: "decor", pct: 10 },
  { key: "music", pct: 8 },
  { key: "attire", pct: 10 },
  { key: "invites", pct: 5 },
  { key: "other", pct: 7 },
] as const;

export function splitBudget(total: number) {
  return BUDGET_SPLIT.map((b) => ({ key: b.key, pct: b.pct, amount: Math.round((total * b.pct) / 100) }));
}

const COPY: Record<Lang, {
  bTitle: string; bSub: string; total: string; guests: string; perGuest: string; note: string; bCta: string;
  cats: Record<(typeof BUDGET_SPLIT)[number]["key"], string>;
  pTitle: string; pSub: string; pSteps: string[]; pCta: string; sticky: string;
}> = {
  el: {
    bTitle: "Έξυπνος Προϋπολογισμός", bSub: "Βάλτε το ποσό σας και δείτε μια ενδεικτική κατανομή.", total: "Συνολικό ποσό (€)", guests: "Καλεσμένοι", perGuest: "ανά καλεσμένο",
    note: "Ενδεικτικά ποσοστά — οι πραγματικές τιμές διαφέρουν ανά περιοχή και επαγγελματία.", bCta: "Φτιάξτε δωρεάν την πρόσκλησή σας",
    cats: { venue: "Χώρος & catering", photo: "Φωτογράφος / video", decor: "Στολισμός & λουλούδια", music: "Μουσική", attire: "Νυφικό, κοστούμι & ομορφιά", invites: "Προσκλητήρια & μπομπονιέρες", other: "Λοιπά" },
    pTitle: "Live Photo Stream με QR στο τραπέζι", pSub: "Οι καλεσμένοι σκανάρουν το QR, χωρίς εφαρμογή, και ανεβάζουν φωτογραφίες και ευχές στο άλμπουμ σας την ίδια νύχτα.",
    pSteps: ["Τυπώνετε το QR για κάθε τραπέζι", "Οι καλεσμένοι ανεβάζουν από το κινητό", "Βλέπετε όλες τις στιγμές σε ένα άλμπουμ"], pCta: "Ξεκινήστε δωρεάν", sticky: "Δημιουργία πρόσκλησης",
  },
  en: {
    bTitle: "Smart Budget", bSub: "Enter your amount and see an indicative breakdown.", total: "Total budget (€)", guests: "Guests", perGuest: "per guest",
    note: "Indicative percentages — real prices vary by region and professional.", bCta: "Create your invitation for free",
    cats: { venue: "Venue & catering", photo: "Photo / video", decor: "Decor & flowers", music: "Music", attire: "Dress, suit & beauty", invites: "Invitations & favors", other: "Other" },
    pTitle: "Live Photo Stream with table QR", pSub: "Guests scan the QR, no app needed, and upload photos and wishes to your album the same night.",
    pSteps: ["Print a QR for every table", "Guests upload from their phone", "See every moment in one album"], pCta: "Start for free", sticky: "Create invitation",
  },
  it: {
    bTitle: "Budget intelligente", bSub: "Inserite l'importo e vedete una ripartizione indicativa.", total: "Budget totale (€)", guests: "Invitati", perGuest: "per invitato",
    note: "Percentuali indicative — i prezzi reali variano per zona e professionista.", bCta: "Create gratis il vostro invito",
    cats: { venue: "Location & catering", photo: "Foto / video", decor: "Allestimenti & fiori", music: "Musica", attire: "Abito & bellezza", invites: "Inviti & bomboniere", other: "Altro" },
    pTitle: "Live Photo Stream con QR al tavolo", pSub: "Gli ospiti scansionano il QR, senza app, e caricano foto e auguri nel vostro album la sera stessa.",
    pSteps: ["Stampate un QR per ogni tavolo", "Gli ospiti caricano dal telefono", "Tutti i momenti in un album"], pCta: "Iniziate gratis", sticky: "Crea invito",
  },
};

const fmt = (n: number) => `${n.toLocaleString("el-GR")}€`;
const inputClass = "w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-base";

export function HomeExtras({ lang, budgetOnly = false }: { lang: Lang; budgetOnly?: boolean }) {
  const c = COPY[lang];
  const [total, setTotal] = useState(10000);
  const [guests, setGuests] = useState(150);
  const rows = splitBudget(Math.max(0, total));
  const budget = (
      <section id="budget" className="scroll-mt-4 px-5 py-12">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center font-display text-3xl">{c.bTitle}</h2>
          <p className="mt-3 text-center text-sm text-muted-foreground">{c.bSub}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">{c.total}<input type="number" min={0} inputMode="numeric" value={total} onChange={(e) => setTotal(Number(e.target.value) || 0)} className={`${inputClass} mt-1`} /></label>
            <label className="block text-sm">{c.guests}<input type="number" min={1} inputMode="numeric" value={guests} onChange={(e) => setGuests(Number(e.target.value) || 0)} className={`${inputClass} mt-1`} /></label>
          </div>
          <ul className="mt-6 space-y-2">
            {rows.map((r) => (
              <li key={r.key} className="rounded-lg border bg-card p-3">
                <div className="flex justify-between text-sm"><span>{c.cats[r.key]} · {r.pct}%</span><span className="font-medium">{fmt(r.amount)}</span></div>
                <div className="mt-2 h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-gold" style={{ width: `${r.pct * 2}%` }} /></div>
              </li>
            ))}
          </ul>
          {guests > 0 && <p className="mt-3 text-center text-sm text-gold">{fmt(Math.round(total / guests))} {c.perGuest}</p>}
          <p className="mt-2 text-center text-xs text-muted-foreground">{c.note}</p>
          <div className="mt-5 text-center"><Button asChild className="btn-gold min-h-12 whitespace-normal px-6"><Link to="/create">{c.bCta}</Link></Button></div>
        </div>
      </section>
  );
  if (budgetOnly) return budget;
  return (
    <>
      <section id="photo-stream" className="scroll-mt-4 border-y bg-card px-5 py-12">
        <div className="mx-auto max-w-4xl text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-background text-gold"><QrCode className="h-6 w-6" /></span>
          <h2 className="mt-3 font-display text-3xl">{c.pTitle}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">{c.pSub}</p>
          <ol className="mt-6 grid gap-3 sm:grid-cols-3">{c.pSteps.map((s, i) => <li key={s} className="rounded-lg border bg-background p-4 text-sm"><Camera className="mx-auto mb-2 h-5 w-5 text-gold" />{i + 1}. {s}</li>)}</ol>
          <Button asChild className="btn-gold mt-6 min-h-12 px-6"><Link to="/auth">{c.pCta}</Link></Button>
        </div>
      </section>
      <div className="h-20 sm:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-3 backdrop-blur sm:hidden">
        <Button asChild className="btn-gold min-h-12 w-full"><Link to="/create">{c.sticky}</Link></Button>
      </div>
    </>
  );
}
