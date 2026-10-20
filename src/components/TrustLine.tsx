import { BadgeCheck, CreditCard, Link2, RotateCcw, Trash2 } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useI18n } from '@/lib/i18n';
import { launchCopy } from '@/lib/launch-copy';

const icons = [CreditCard, Trash2, Link2, BadgeCheck, RotateCcw];
export function TrustLine() {
  const { lang } = useI18n();
  return <ul className="mx-auto mt-8 flex max-w-6xl flex-wrap justify-center gap-x-6 gap-y-4 border-t pt-6 text-xs text-muted-foreground">
    {launchCopy[lang].trust.map((label, i) => {
      const Icon = icons[i] ?? BadgeCheck;
      return <li key={i} className="flex max-w-64 items-start gap-2"><Icon className="h-4 w-4 shrink-0 text-gold" />{i === 4 ? <Link to="/refund" className="underline underline-offset-4 hover:text-foreground">{label}</Link> : <span>{label}</span>}</li>;
    })}
  </ul>;
}