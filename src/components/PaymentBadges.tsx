/** Plain text badges (no brand logos): the accepted ways to pay, shown next to the pay buttons. */
const BADGES = ["Visa", "Mastercard", "IRIS"] as const;

export function PaymentBadges({ label, className = "" }: { label: string; className?: string }) {
  return (
    <ul className={`flex flex-wrap items-center justify-center gap-2 ${className}`} aria-label={label}>
      {BADGES.map((b) => (
        <li key={b} className="rounded-md border border-[var(--border)] bg-background px-2.5 py-1 text-xs font-semibold tracking-wide text-[var(--navy)]">{b}</li>
      ))}
    </ul>
  );
}
