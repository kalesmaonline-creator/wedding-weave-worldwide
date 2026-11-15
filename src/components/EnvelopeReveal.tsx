import { useState, type ReactNode } from "react";
import { WaxSeal } from "@/components/invitation-designs";

/** Guest "unboxing": a closed envelope with a wax seal that opens on tap and reveals the invitation. */
export function EnvelopeReveal({ mono, label, children }: { mono: string[]; label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative mx-auto w-full" style={{ aspectRatio: "148 / 210" }}>
      <div
        className="absolute inset-0 transition-all duration-[1100ms] ease-out"
        style={{ transform: open ? "translateY(0) scale(1)" : "translateY(18%) scale(.9)", opacity: open ? 1 : 0, zIndex: open ? 3 : 1 }}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label={label}
        onClick={() => setOpen(true)}
        className="absolute inset-0 min-h-12 transition-opacity duration-700"
        style={{ opacity: open ? 0 : 1, pointerEvents: open ? "none" : "auto", zIndex: 2, perspective: "1200px" }}
      >
        <svg viewBox="0 0 500 710" className="h-full w-full drop-shadow-xl" aria-hidden="true">
          <defs>
            <linearGradient id="env-paper" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f7f6f9" />
              <stop offset="1" stopColor="#e4e2ea" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="500" height="710" rx="10" fill="url(#env-paper)" />
          <path d="M0 710 L250 400 L500 710Z" fill="#ecebf0" />
          <path d="M0 0 L0 710 L230 380Z" fill="#efeef3" />
          <path d="M500 0 L500 710 L270 380Z" fill="#e9e8ee" />
          <path d="M0 0 L500 0 L250 395Z" fill="#f4f3f7" stroke="#d8d6df" strokeWidth="1" />
          <WaxSeal cx={250} cy={392} r={52} mono={mono} uid="env" />
        </svg>
        <span className="absolute inset-x-0 bottom-[8%] text-center text-xs uppercase tracking-[0.3em] text-muted-foreground animate-pulse">{label}</span>
      </button>
    </div>
  );
}
