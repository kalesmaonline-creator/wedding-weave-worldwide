import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, X } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { quickFillInvitation } from "@/lib/quick-fill.functions";
import { QUICK_FILL_MAX, QUICK_FILL_MIN, type QuickFillResult } from "@/lib/quick-fill";

const COPY: Record<Lang, { title: string; hint: string; label: string; placeholder: string; go: string; busy: string; cancel: string; note: string; short: string; errors: Record<"rate_limit" | "no_credits" | "ai_error", string> }> = {
  el: {
    title: "AI Γρήγορη Συμπλήρωση", hint: "Γράψτε μία πρόταση για την εκδήλωσή σας και θα ετοιμάσουμε το κείμενο, τα στοιχεία και ένα ταιριαστό σχέδιο.",
    label: "Η εκδήλωσή σας σε μία πρόταση", placeholder: "π.χ. Γάμος του Νίκου και της Μαρίας στις 15 Ιουλίου στην Πάτρα",
    go: "Συμπλήρωση", busy: "Ετοιμάζεται…", cancel: "Άκυρο",
    note: "Τίποτα δεν αποθηκεύεται αυτόματα: βλέπετε το αποτέλεσμα στην προεπισκόπηση, το διορθώνετε ή το αναιρείτε.",
    short: `Γράψτε τουλάχιστον ${QUICK_FILL_MIN} χαρακτήρες.`,
    errors: { rate_limit: "Πολλά αιτήματα αυτή τη στιγμή. Δοκιμάστε ξανά σε λίγο.", no_credits: "Η υπηρεσία AI δεν είναι διαθέσιμη αυτή τη στιγμή.", ai_error: "Δεν τα καταφέραμε αυτή τη φορά. Δοκιμάστε ξανά." },
  },
  en: {
    title: "AI Quick Fill", hint: "Describe your event in one sentence and we will draft the text, the details and a matching design.",
    label: "Your event in one sentence", placeholder: "e.g. Wedding of Nikos and Maria on July 15 in Patras",
    go: "Fill in", busy: "Preparing…", cancel: "Cancel",
    note: "Nothing is saved automatically: you see the result in the preview and can edit or undo it.",
    short: `Please write at least ${QUICK_FILL_MIN} characters.`,
    errors: { rate_limit: "Too many requests right now. Please try again shortly.", no_credits: "The AI service is not available right now.", ai_error: "That did not work this time. Please try again." },
  },
  it: {
    title: "Compilazione rapida AI", hint: "Descrivi il tuo evento in una frase e prepariamo il testo, i dettagli e un design adatto.",
    label: "Il tuo evento in una frase", placeholder: "es. Matrimonio di Nikos e Maria il 15 luglio a Patrasso",
    go: "Compila", busy: "In preparazione…", cancel: "Annulla",
    note: "Nulla viene salvato automaticamente: vedi il risultato nell’anteprima e puoi modificarlo o annullarlo.",
    short: `Scrivi almeno ${QUICK_FILL_MIN} caratteri.`,
    errors: { rate_limit: "Troppe richieste in questo momento. Riprova tra poco.", no_credits: "Il servizio AI non è disponibile in questo momento.", ai_error: "Questa volta non ha funzionato. Riprova." },
  },
};

export function QuickFillModal({ open, lang, onClose, onFill }: { open: boolean; lang: Lang; onClose: () => void; onFill: (fill: QuickFillResult) => void }) {
  const c = COPY[lang];
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState("");
  const run = useServerFn(quickFillInvitation);
  const fill = useMutation({
    mutationFn: (text: string) => run({ data: { prompt: text, lang } }),
    onSuccess: (res) => {
      if (!res.ok) { setError(c.errors[res.error]); return; }
      onFill(res.fill);
      setPrompt("");
      onClose();
    },
    onError: () => setError(c.errors.ai_error),
  });
  if (!open) return null;
  const close = () => { if (!fill.isPending) onClose(); };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" onClick={(e) => e.target === e.currentTarget && close()}>
      <form
        role="dialog" aria-modal="true" aria-labelledby="quick-fill-title"
        className="w-full max-w-lg rounded-t-2xl bg-background p-5 shadow-2xl sm:rounded-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          const text = prompt.trim();
          if (text.length < QUICK_FILL_MIN) { setError(c.short); return; }
          setError("");
          fill.mutate(text);
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="quick-fill-title" className="flex items-center gap-2 font-display text-xl text-foreground"><Sparkles className="h-5 w-5 text-gold" />{c.title}</h2>
          <button type="button" onClick={close} aria-label={c.cancel} className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-5 w-5" /></button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{c.hint}</p>
        <label className="mt-4 block">
          <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-muted-foreground">{c.label}</span>
          <textarea
            autoFocus rows={3} maxLength={QUICK_FILL_MAX} value={prompt} placeholder={c.placeholder} disabled={fill.isPending}
            onChange={(e) => { setPrompt(e.target.value); setError(""); }}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50"
          />
        </label>
        <p className="mt-1 text-right text-xs text-muted-foreground">{prompt.length}/{QUICK_FILL_MAX}</p>
        {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
        <p className="mt-2 text-xs text-muted-foreground">{c.note}</p>
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={close} disabled={fill.isPending} className="min-h-11 flex-1 rounded-lg border border-input text-sm text-foreground hover:bg-secondary disabled:opacity-50">{c.cancel}</button>
          <button type="submit" disabled={fill.isPending} className="min-h-11 flex-1 rounded-lg bg-gold text-sm font-medium text-white hover:opacity-90 disabled:opacity-60">{fill.isPending ? c.busy : c.go}</button>
        </div>
      </form>
    </div>
  );
}
