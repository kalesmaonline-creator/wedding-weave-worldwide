import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Check, Copy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitLead } from "@/lib/leads";

const FLAG  = "kalesma-discount-popup-v1";
const CODE  = "KALESMA20";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const seen = () => { try { return !!localStorage.getItem(FLAG); } catch { return false; } };
const mark = () => { try { localStorage.setItem(FLAG, String(Date.now())); } catch { /* ignore */ } };

/**
 * Exit-intent / scroll-depth popup shown once per visitor on the homepage.
 * Mount once inside the root layout (inside the router context).
 */
export default function DiscountPopup() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate  = useNavigate();

  const [open,   setOpen]   = useState(false);
  const [email,  setEmail]  = useState("");
  const [err,    setErr]    = useState("");
  const [busy,   setBusy]   = useState(false);
  const [done,   setDone]   = useState(false);
  const [copied, setCopied] = useState(false);
  const armed = useRef(false);

  const show = useCallback(() => {
    if (!armed.current && !seen()) { armed.current = true; setOpen(true); }
  }, []);

  const close = () => { mark(); setOpen(false); };

  /* Exit-intent (desktop) + scroll 60% (mobile/touch) — only on homepage */
  useEffect(() => {
    if (pathname !== "/" || seen()) return;
    const isTouch = window.matchMedia("(hover: none), (max-width: 768px)").matches;

    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0) show(); };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= 0.6) show();
    };

    if (isTouch) window.addEventListener("scroll", onScroll, { passive: true });
    else         document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [pathname, show]);

  /* Escape key */
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email)) { setErr("Συμπληρώστε ένα έγκυρο email."); return; }
    setErr(""); setBusy(true);
    await submitLead({ source: "discount_popup", email, meta: { code: CODE } });
    setBusy(false); setDone(true); mark();
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(CODE); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const demo = () => { close(); void navigate({ to: "/rsvp/$token", params: { token: "demo" } }); };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dp-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-t-2xl border border-[#D4AF37]/40 bg-[#FFFBF2] p-6 text-[#2B2118] shadow-2xl sm:rounded-2xl sm:p-8"
      >
        <button
          onClick={close}
          aria-label="Κλείσιμο"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-black/5"
        >
          <X className="h-5 w-5" />
        </button>

        {!done ? (
          <>
            <h2 id="dp-title" className="pr-8 font-serif text-2xl leading-tight">
              Σχεδιάζεις τον Γάμο ή τη Βάπτισή σου;
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed">
              Κλείδωσε <strong>20% Έκπτωση</strong> στο Premium Πακέτο &amp; Φτιάξε το
              Προσκλητήριό σου Δωρεάν σε 30 δευτερόλεπτα!
            </p>
            <p className="mt-3 rounded-lg border border-[#D4AF37]/50 bg-white px-3 py-2 text-sm">
              ★ Οι πρώτοι 30: δωρεάν Premium με τον κωδικό <strong>VIP30</strong> · Η γνώμη σας μετράει — αφήστε μας κριτική.
            </p>
            <form onSubmit={submit} className="mt-5 space-y-3" noValidate>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Το email σας"
                className="h-12 w-full rounded-lg border border-[#D4AF37]/50 bg-white px-4 outline-none focus:ring-2 focus:ring-[#D4AF37]"
              />
              {err && <p className="text-sm text-red-600">{err}</p>}
              <Button
                type="submit"
                disabled={busy}
                className="h-12 w-full bg-[#D4AF37] text-[#2B2118] hover:bg-[#c29f2f]"
              >
                {busy ? "Αποστολή…" : "Αποκτήστε τον Κωδικό KALESMA20"}
              </Button>
            </form>
            <Button
              type="button"
              variant="outline"
              onClick={demo}
              className="mt-3 h-auto min-h-12 w-full whitespace-normal border-[#D4AF37] bg-transparent py-2"
            >
              Δοκιμάστε το Δωρεάν Demo Τώρα (Χωρίς Εγγραφή)
            </Button>
          </>
        ) : (
          <div className="space-y-4 text-center">
            <h2 id="dp-title" className="font-serif text-2xl">
              Ο κωδικός σας είναι έτοιμος!
            </h2>
            <div className="flex items-center justify-between rounded-lg border-2 border-dashed border-[#D4AF37] bg-white px-4 py-3">
              <span className="font-mono text-xl font-bold tracking-wider">{CODE}</span>
              <Button size="sm" variant="ghost" onClick={copy}>
                {copied ? (
                  <><Check className="mr-1 h-4 w-4" />Αντιγράφηκε</>
                ) : (
                  <><Copy className="mr-1 h-4 w-4" />Αντιγραφή</>
                )}
              </Button>
            </div>
            <Button
              className="h-12 w-full bg-[#D4AF37] text-[#2B2118] hover:bg-[#c29f2f]"
              onClick={() => { close(); void navigate({ to: "/auth", search: { plan: "premium", promo: CODE } as never }); }}
            >
              Εφαρμογή στο checkout →
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
