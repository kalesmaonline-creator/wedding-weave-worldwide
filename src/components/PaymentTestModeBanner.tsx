import { getPaddleEnvironment } from "@/lib/paddle";
import { useI18n } from "@/lib/i18n";

const copy = {
  el: "Όλες οι πληρωμές στην προεπισκόπηση είναι δοκιμαστικές — δεν χρεώνεται καμία κάρτα.",
  en: "All payments in the preview are in test mode — no card is charged.",
  it: "Tutti i pagamenti nell'anteprima sono di prova — nessuna carta viene addebitata.",
} as const;

export function PaymentTestModeBanner() {
  const { lang } = useI18n();
  if (getPaddleEnvironment() !== "sandbox") return null;
  return (
    <div className="w-full border-b border-border bg-muted px-4 py-2 text-center text-xs text-foreground">
      {copy[lang]}
    </div>
  );
}
