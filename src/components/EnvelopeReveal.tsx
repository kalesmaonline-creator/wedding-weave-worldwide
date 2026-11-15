import { useState, type ReactNode } from "react";
import { DriedBouquet, WaxSeal } from "@/components/invitation-designs";

const PAPER = {
  ivory: { a: "#f7f6f9", b: "#e4e2ea", bottom: "#ecebf0", left: "#efeef3", right: "#e9e8ee", top: "#f4f3f7", line: "#d8d6df", quote: "#6d6a75" },
  champagne: { a: "#f3ebde", b: "#ddcfb8", bottom: "#e8dcc8", left: "#ece2d2", right: "#e4d8c3", top: "#f1e8da", line: "#cdbb9b", quote: "#5a4a2e" },
} as const;

/** Guest "unboxing": a closed envelope with a wax seal that opens on tap and reveals the invitation. */
export function EnvelopeReveal({ mono, label, children, variant = "ivory", quote }: { mono: string[]; label: string; children: ReactNode; variant?: keyof typeof PAPER; quote?: string | undefined }) {
  const [open, setOpen] = useState(false);
  const P = PAPER[variant];
  const gold = variant === "champagne";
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
            <linearGradient id={`env-paper-${variant}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={P.a} />
              <stop offset="1" stopColor={P.b} />
            </linearGradient>
            <pattern id={`env-grain-${variant}`} width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r=".5" fill="#ffffff" fillOpacity={gold ? 0.6 : 0.3} />
              <circle cx="6" cy="6" r=".4" fill="#9c8a66" fillOpacity={gold ? 0.22 : 0.08} />
            </pattern>
          </defs>
          <rect x="0" y="0" width="500" height="710" rx="10" fill={`url(#env-paper-${variant})`} />
          <path d="M0 710 L250 400 L500 710Z" fill={P.bottom} />
          <path d="M0 0 L0 710 L230 380Z" fill={P.left} />
          <path d="M500 0 L500 710 L270 380Z" fill={P.right} />
          <path d="M0 0 L500 0 L250 395Z" fill={P.top} stroke={P.line} strokeWidth="1" />
          <rect x="0" y="0" width="500" height="710" rx="10" fill={`url(#env-grain-${variant})`} />
          {quote && (
            <text x="250" y="150" textAnchor="middle" fill={P.quote} style={{ fontFamily: "'EB Garamond', 'GFS Didot', Georgia, serif", fontStyle: "italic", fontSize: 19, letterSpacing: 0.5 }}>
              «{quote}»
            </text>
          )}
          {gold && <DriedBouquet x={250} y={396} s={1.5} />}
          <WaxSeal cx={250} cy={392} r={52} mono={mono} uid={`env${variant}`} tone={gold ? "gold" : "ivory"} />
        </svg>
        <span className="absolute inset-x-0 bottom-[8%] text-center text-xs uppercase tracking-[0.3em] text-muted-foreground animate-pulse">{label}</span>
      </button>
    </div>
  );
}
