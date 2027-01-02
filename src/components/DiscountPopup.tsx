import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Check, Copy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n, type Lang } from "@/lib/i18n";
import { submitLead } from "@/lib/leads";

const FLAG  = "kalesma-discount-popup-v1";
const CODE  = "KALESMA20";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const COPY: Record<Lang, {
  close: string; title: string; bodyLead: string; bodyStrong: string; bodyTail: string;
  placeholder: string; invalid: string; busy: string; submit: string; demo: string;
  ready: string; copied: string; copy: string; apply: string;
}> = {
  el: {
    close: "Κλείσιμο",
    title: "Σχεδιάζεις τον Γάμο ή τη Βάπτισή σου;",
    bodyLead: "Κλείδωσε ",
    bodyStrong: "20% Έκπτωση",
    bodyTail: " στο Premium Πακέτο (95,20€ αντί 119€) & φτιάξε το προσκλητήριό σου δωρεάν!",
    placeholder: "Το email σας",
    invalid: "Συμπληρώστε ένα έγκυρο email.",
    busy: "Αποστολή…",
    submit: `Αποκτήστε τον Κωδικό ${CODE}`,
    demo: "Δοκιμάστε το Δωρεάν Demo Τώρα",
    ready: "Ο κωδικός σας είναι έτοιμος!",
    copied: "Αντιγράφηκε",
    copy: "Αντιγραφή",
    apply: "Εφαρμογή στην πληρωμή →",
  },
  en: {
    close: "Close",
    title: "Planning your Wedding or Christening?",
    bodyLead: "Unlock ",
    bodyStrong: "20% off",
    bodyTail: " the Premium Plan (€95.20 instead of €119) & start your digital invitation for free!",
    placeholder: "Your email",
    invalid: "Please enter a valid email address.",
    busy: "Sending…",
    submit: `Get Code ${CODE}`,
    demo: "Try the Free Demo Now",
    ready: "Your code is ready!",
    copied: "Copied",
    copy: "Copy",
    apply: "Apply at checkout →",
  },
  it: {
    close: "Chiudi",
    title: "Stai organizzando il tuo Matrimonio o Battesimo?",
    bodyLead: "Sblocca il ",
    bodyStrong: "20% di sconto",
    bodyTail: " sul pacchetto Premium (95,20€ invece di 119€) e crea la tua partecipazione gratis!",
    placeholder: "La tua email",
    invalid: "Inserisci un indirizzo email valido.",
    busy: "Invio…",
    submit: `Ottieni il Codice ${CODE}`,
    demo: "Prova la Demo Gratuita Ora",
    ready: "Il tuo codice è pronto!",
    copied: "Copiato",
    copy: "Copia",
    apply: "Applica al pagamento →",
  },
};

const seen = () => { try { return !!localStorage.getItem(FLAG); } catch { return false; } };
const mark = () => { try { localStorage.setItem(FLAG, String(Date.now())); } catch { /* ignore */ } };

/**
 * Exit-intent / scroll-depth popup shown once per visitor on the homepage.
 * Mount once inside the root layout (inside the router context).
 */
export default function DiscountPopup() {
  const { lang } = useI18n();
  const c = COPY[lang];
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
    // Never cover a window the visitor opened (payment, Wedding Planning…); the next scroll or exit tries again.
    if (document.querySelector('[role="dialog"]')) return;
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
    if (!EMAIL.test(email)) { setErr(c.invalid); return; }
    setErr(""); setBusy(true);
    await submitLead({ source: "discount_popup", email, meta: { code: CODE, lang } });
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
        className="relative w-full max-w-md rounded-t-2xl border border-gold/40 bg-card p-6 text-foreground shadow-2xl sm:rounded-2xl sm:p-8"
      >
        <button
          onClick={close}
          aria-label={c.close}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted"
        >
          <X className="h-5 w-5" />
        </button>

        {!done ? (
          <>
            <h2 id="dp-title" className="pr-8 font-serif text-2xl leading-tight">
              {c.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed">
              {c.bodyLead}<strong>{c.bodyStrong}</strong>{c.bodyTail}
            </p>
            <form onSubmit={submit} className="mt-5 space-y-3" noValidate>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={c.placeholder}
                className="h-12 w-full rounded-lg border border-gold/50 bg-background px-4 outline-none focus:ring-2 focus:ring-gold"
              />
              {err && <p className="text-sm text-destructive">{err}</p>}
              <Button
                type="submit"
                disabled={busy}
                className="btn-gold h-12 w-full"
              >
                {busy ? c.busy : c.submit}
              </Button>
            </form>
            <Button
              type="button"
              variant="outline"
              onClick={demo}
              className="mt-3 h-auto min-h-12 w-full whitespace-normal border-gold bg-transparent py-2"
            >
              {c.demo}
            </Button>
          </>
        ) : (
          <div className="space-y-4 text-center">
            <h2 id="dp-title" className="font-serif text-2xl">
              {c.ready}
            </h2>
            <div className="flex items-center justify-between rounded-lg border-2 border-dashed border-gold bg-background px-4 py-3">
              <span className="font-mono text-xl font-bold tracking-wider">{CODE}</span>
              <Button size="sm" variant="ghost" onClick={copy}>
                {copied ? (
                  <><Check className="mr-1 h-4 w-4" />{c.copied}</>
                ) : (
                  <><Copy className="mr-1 h-4 w-4" />{c.copy}</>
                )}
              </Button>
            </div>
            <Button
              className="btn-gold h-12 w-full"
              onClick={() => { close(); void navigate({ to: "/auth", search: { plan: "premium", promo: CODE } as never }); }}
            >
              {c.apply}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
