import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

const COPY = {
  el: { title: "Ξεκινήστε δωρεάν σε 2 λεπτά", text: "Έως 40 καλεσμένοι · Χωρίς πιστωτική κάρτα · RSVP με ένα κλικ", cta: "Δημιουργία πρόσκλησης" },
  en: { title: "Start free in 2 minutes", text: "Up to 40 guests · No credit card · One-tap RSVP", cta: "Create your invitation" },
  it: { title: "Inizia gratis in 2 minuti", text: "Fino a 40 invitati · Senza carta di credito · RSVP con un tocco", cta: "Crea il tuo invito" },
} as const;

export function FreeStartHighlight({ lang }: { lang: "el" | "en" | "it" }) {
  const c = COPY[lang] ?? COPY.el;
  return (
    <section aria-label={c.title} className="px-5 py-8">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 rounded-2xl border border-gold/50 bg-card px-6 py-6 text-center shadow-sm md:flex-row md:text-left">
        <Sparkles aria-hidden className="h-7 w-7 shrink-0 text-gold" />
        <div className="flex-1">
          <p className="font-display text-2xl">{c.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{c.text}</p>
        </div>
        <Link to="/create" className="btn-gold inline-flex min-h-12 items-center px-6 py-3">{c.cta}</Link>
      </div>
    </section>
  );
}
