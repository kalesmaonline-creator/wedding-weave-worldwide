import { noindexHead } from "@/lib/seo";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { useIsAdmin, useSession } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { TrustLine } from "@/components/TrustLine";
import { useServerFn } from "@tanstack/react-start";
import { claimVendorAccess } from "@/lib/vendor.functions";
import { MARKETING_HINT, MARKETING_LABEL, signupMeta } from "@/lib/marketing-consent";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { plan?: string; next?: string } => ({
    ...(typeof s["plan"] === "string" ? { plan: s["plan"] } : {}),
    ...(typeof s["next"] === "string" && oauthReturnPath(s["next"]) !== "/" ? { next: oauthReturnPath(s["next"]) } : {}),
  }),
  head: () => noindexHead("Σύνδεση | Kalesma", "Συνδεθείτε ή δημιουργήστε λογαριασμό στο Kalesma."),
  component: AuthPage,
});

const confirmCopy = {
  el: { title: "Το email σας επιβεβαιώθηκε!", sub: "Ο λογαριασμός σας είναι πλέον ενεργός. Καλώς ήρθατε στο Kalesma.", cta: "Συνέχεια στον λογαριασμό μου" },
  en: { title: "Your email is confirmed!", sub: "Your account is now active. Welcome to Kalesma.", cta: "Continue to my account" },
  it: { title: "La tua email è confermata!", sub: "Il tuo account è ora attivo. Benvenuta/o su Kalesma.", cta: "Vai al mio account" },
} as const;

function AuthPage() {
  const { t, lang } = useI18n();
  const { session, ready } = useSession();
  const isAdmin = useIsAdmin(session?.user.id);
  const navigate = useNavigate();
  const claimVendor = useServerFn(claimVendorAccess);
  const { next } = Route.useSearch();
  // Signup-confirmation links land here with #access_token=...&type=signup.
  const [confirmed, setConfirmed] = useState(() => typeof window !== "undefined" && /type=signup/.test(window.location.hash));
  const [redirecting, setRedirecting] = useState(false);
  useEffect(() => {
    // Return to the intended page after signing in (also after Google, which drops the query string).
    if (!ready || !session) return;
    let target = next;
    if (!target) {
      try { target = sessionStorage.getItem("kalesma_next") ?? undefined; } catch { /* ignore */ }
    }
    try { sessionStorage.removeItem("kalesma_next"); } catch { /* ignore */ }
    if (target && oauthReturnPath(target) !== "/") {
      setRedirecting(true);
      window.location.assign(oauthReturnPath(target));
    }
  }, [ready, session, next]);
  // New sign-ups go straight to the first step: the Invitation Studio.
  const [justSignedIn, setJustSignedIn] = useState(false);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === "SIGNED_IN") setJustSignedIn(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (ready && session && !next && !redirecting && (justSignedIn || confirmed)) {
      let pending = false;
      try { pending = !!sessionStorage.getItem("kalesma_next"); } catch { /* ignore */ }
      if (pending) return;
      // If the user has a vendor profile, send them to the Vendor Portal instead of the couple space.
      // Approved applications sent before signing in are linked here, so professionals land in their portal.
      claimVendor()
        .then(
          (r) => { navigate({ to: r?.isVendor ? "/vendor" : "/space" }); },
          () => { navigate({ to: "/space" }); },
        );
    }
  }, [ready, session, next, redirecting, justSignedIn, confirmed, navigate]);
  useEffect(() => {
    // Recovery/invite links that land here go straight to the set-password page.
    if (/type=(recovery|invite)/.test(window.location.hash)) navigate({ to: "/reset-password" });
  }, [navigate]);
  return (
    <PageShell>
      <div className="mx-auto max-w-md px-6 py-20">
        {isAdmin && <Link to="/admin" className="btn-gold mb-4 block px-6 py-3 text-center">{t.nav.admin} →</Link>}
        <div className="card-elegant p-8">
          {!ready ? (
            <p className="text-center text-muted-foreground">{t.auth.loading}</p>
          ) : confirmed ? (
            <div className="text-center">
              <h1 className="font-display text-3xl text-foreground">{confirmCopy[lang].title}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{confirmCopy[lang].sub}</p>
              <button type="button" onClick={() => setConfirmed(false)} className="btn-gold mt-6 inline-block px-6 py-3">
                {confirmCopy[lang].cta}
              </button>
            </div>
          ) : session ? (
            <AccountPanel userId={session.user.id} email={session.user.email ?? ""} />
          ) : (
            <AuthForm />
          )}
        </div>
        {ready && !session && <TrustLine />}
      </div>
    </PageShell>
  );
}

function AccountPanel({ userId, email }: { userId: string; email: string }) {
  const { t, lang } = useI18n();
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"" | "saving" | "saved" | "error">("");

  useEffect(() => {
    supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle().then(({ data }) => {
      if (data?.full_name) setName(data.full_name);
    });
  }, [userId]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("saving");
    const { error } = await supabase.from("profiles").upsert({ id: userId, full_name: name.trim().slice(0, 100), email, updated_at: new Date().toISOString() });
    setStatus(error ? "error" : "saved");
  };

  return (
    <div>
      <h1 className="text-center font-display text-3xl text-foreground">{t.auth.account}</h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">{t.auth.signedIn} <strong className="text-foreground">{email}</strong></p>
      <QuickTools />
      <form onSubmit={save} className="mt-8 space-y-4">
        <label className="block">
          <span className="text-sm text-foreground">{t.auth.name}</span>
          <input value={name} onChange={(e) => { setName(e.target.value); setStatus(""); }} className="input-elegant mt-1" maxLength={100} />
        </label>
        <button type="submit" disabled={status === "saving"} className="btn-gold w-full py-3">
          {status === "saving" ? t.auth.loading : status === "saved" ? t.auth.saved : t.auth.save}
        </button>
        {status === "error" && <p className="text-center text-xs text-destructive">{t.auth.genericErr}</p>}
      </form>
      <Link to="/reset-password" className="mt-4 block w-full rounded-md border py-3 text-center text-sm text-foreground hover:bg-muted">{resetCopy[lang].setPw}</Link>
      <button type="button" onClick={() => supabase.auth.signOut()} className="mt-4 w-full rounded-md border py-3 text-sm text-foreground hover:bg-muted">
        {t.auth.logout}
      </button>
      <Link to="/" className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground">{t.auth.back}</Link>
    </div>
  );
}

const resetCopy = {
  el: { forgot: "Ξεχάσατε τον κωδικό ή δεν έχετε ορίσει; Ορισμός κωδικού", needEmail: "Γράψτε πρώτα το email σας.", sent: "Σας στείλαμε email με σύνδεσμο για να ορίσετε κωδικό.", setPw: "Ορισμός / αλλαγή κωδικού" },
  en: { forgot: "Forgot or never set a password? Set password", needEmail: "Enter your email first.", sent: "We emailed you a link to set your password.", setPw: "Set / change password" },
  it: { forgot: "Password dimenticata o mai impostata? Imposta password", needEmail: "Inserisci prima la tua email.", sent: "Ti abbiamo inviato un link per impostare la password.", setPw: "Imposta / cambia password" },
} as const;

const AUTH_HINT = {
  el: { up: "Χρειάζονται μόνο 30 δευτερόλεπτα για να ξεκινήσετε το προσκλητήριο και τη λίστα των καλεσμένων σας.", in: "Έχετε ήδη λογαριασμό; Συνδεθείτε με το email και τον κωδικό σας." },
  en: { up: "It only takes 30 seconds to start your invitation and guest list.", in: "Already have an account? Sign in with your email and password." },
  it: { up: "Bastano 30 secondi per iniziare il tuo invito e la lista degli invitati.", in: "Hai già un account? Accedi con email e password." },
} as const;

const TOOLS = {
  el: {
    title: "Από πού θέλετε να ξεκινήσετε;",
    step1: "Βήμα 1: Δημιουργήστε το Προσκλητήριό σας",
    step1Sub: "Έτοιμο σε 10 λεπτά με ζωντανή προεπισκόπηση και QR",
    next: "Επόμενα βήματα",
    guests: "Λίστα καλεσμένων & RSVP",
    planner: "Πλάνο & προϋπολογισμός",
    vendors: "Επαγγελματίες",
  },
  en: {
    title: "Where would you like to start?",
    step1: "Step 1: Create your Invitation",
    step1Sub: "Ready in 10 minutes with live preview and QR",
    next: "Next steps",
    guests: "Guest list & RSVP",
    planner: "Plan & budget",
    vendors: "Professionals",
  },
  it: {
    title: "Da dove vuoi iniziare?",
    step1: "Passo 1: Crea il tuo Invito",
    step1Sub: "Pronto in 10 minuti con anteprima live e QR",
    next: "Prossimi passi",
    guests: "Lista ospiti & RSVP",
    planner: "Piano & budget",
    vendors: "Professionisti",
  },
} as const;

function QuickTools() {
  const { lang } = useI18n();
  const c = TOOLS[lang];
  const cls = "card-elegant block p-4 text-center text-sm font-medium text-foreground hover:border-gold hover:text-gold";
  return (
    <div className="mt-6">
      <p className="text-center text-sm text-muted-foreground">{c.title}</p>
      <Link to="/invitation" className="btn-gold mt-4 block px-6 py-5 text-center">
        <span className="block font-display text-lg">💌 {c.step1}</span>
        <span className="mt-1 block text-xs font-normal opacity-90">{c.step1Sub}</span>
      </Link>
      <p className="mt-5 text-center text-xs text-muted-foreground">{c.next}</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Link to="/guests" className={cls}>👥 {c.guests}</Link>
        <Link to="/planner" className={cls}>📋 {c.planner}</Link>
        <Link to="/vendors" className={cls}>💍 {c.vendors}</Link>
      </div>
    </div>
  );
}

const PW_TOGGLE = {
  el: { show: "Εμφάνιση", hide: "Απόκρυψη", hint: "Γράψτε τον δικό σας κωδικό. Αν ο browser προτείνει «ισχυρό κωδικό», μην τον επιλέξετε εδώ — ισχύει μόνο για νέο λογαριασμό." },
  en: { show: "Show", hide: "Hide", hint: "Type your own password. If your browser suggests a “strong password”, don't pick it here — that's only for new accounts." },
  it: { show: "Mostra", hide: "Nascondi", hint: "Inserisci la tua password. Se il browser suggerisce una “password sicura”, non sceglierla qui: vale solo per i nuovi account." },
} as const;

function AuthForm() {
  const { t, lang } = useI18n();
  const [mode, setMode] = useState<"in" | "up">("up");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [marketing, setMarketing] = useState(false);
  // Switching tabs clears the password so a browser-generated "strong password"
  // from the signup tab is never submitted as a sign-in password.
  const switchMode = (m: "in" | "up") => {
    setMode(m);
    setErrors({});
    setForm((f) => ({ ...f, password: "" }));
    setShowPw(false);
  };
  const sendReset = async () => {
    const email = form.email.trim();
    if (!email) { setErrors({ form: resetCopy[lang].needEmail }); return; }
    setErrors({});
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setResetSent(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const schema = z.object({
      name: mode === "up" ? z.string().trim().min(1, t.auth.nameReq).max(100) : z.string().optional(),
      email: z.string().trim().email(t.auth.invalidEmail).max(255),
      password: z.string().min(6, t.auth.shortPw).max(128),
    });
    const r = schema.safeParse(form);
    if (!r.success) {
      const errs: Record<string, string> = {};
      r.error.issues.forEach((i) => (errs[String(i.path[0])] = i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    const email = form.email.trim();
    try {
      if (mode === "up") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: form.password,
          options: { emailRedirectTo: new URL(`/auth${window.location.search}`, window.location.origin).href, data: { full_name: form.name.trim(), ...signupMeta(marketing, "auth") } },
        });
        if (error) throw error;
        if (data.user && data.user.identities?.length === 0) setErrors({ form: t.auth.exists });
        else if (!data.session) setSentTo(email);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: form.password });
        if (error) throw error;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      setErrors({
        form: msg.includes("invalid login") ? t.auth.badLogin
          : msg.includes("not confirmed") ? t.auth.unconfirmed
          : msg.includes("already") ? t.auth.exists
          : t.auth.genericErr,
      });
    } finally {
      setBusy(false);
    }
  };

  const field = (key: "name" | "email" | "password", label: string, type = "text") => (
    <label className="block">
      <span className="text-sm text-foreground">{label}</span>
      <div className="relative">
        <input
          type={key === "password" && showPw ? "text" : type}
          name={key === "password" ? (mode === "up" ? "new-password" : "current-password") : key}
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className={`input-elegant mt-1 ${key === "password" ? "pr-20" : ""}`}
          autoComplete={key === "password" ? (mode === "up" ? "new-password" : "current-password") : key}
        />
        {key === "password" && (
          <button type="button" onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-xs font-medium text-gold hover:underline">
            {showPw ? PW_TOGGLE[lang].hide : PW_TOGGLE[lang].show}
          </button>
        )}
      </div>
      {errors[key] && <span className="mt-1 block text-xs text-destructive">{errors[key]}</span>}
    </label>
  );

  const tab = (m: "in" | "up", label: string) => (
    <button type="button" role="tab" aria-selected={mode === m} onClick={() => switchMode(m)}
      className={`flex-1 rounded-md py-2.5 text-sm font-medium transition-colors ${mode === m ? "bg-gold/15 text-gold" : "text-muted-foreground hover:text-foreground"}`}>
      {label}
    </button>
  );
  return (
    <>
      <div role="tablist" className="mb-6 flex gap-1 rounded-lg border p-1">
        {tab("up", t.auth.submitUp)}
        {tab("in", t.auth.submitIn)}
      </div>
      <h1 className="text-center font-display text-3xl text-foreground">{mode === "up" ? t.auth.welcome : t.auth.signIn}</h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">{mode === "up" ? AUTH_HINT[lang].up : AUTH_HINT[lang].in}</p>
      {sentTo ? (
        <div className="mt-8 text-center">
          <p className="text-foreground">{t.auth.checkEmail} <strong>{sentTo}</strong>.</p>
          <Link to="/" className="btn-gold mt-6 inline-block px-6 py-3">{t.auth.back}</Link>
        </div>
      ) : (
        <>
        <GoogleButton />
        <form key={mode} onSubmit={submit} className="mt-4 space-y-4" noValidate>
          {mode === "up" && field("name", t.auth.name)}
          {field("email", t.auth.email, "email")}
          {field("password", t.auth.password, "password")}
          {mode === "in" && <p className="text-xs text-muted-foreground">{PW_TOGGLE[lang].hint}</p>}
          {mode === "up" && (
            <label className="flex items-start gap-3 text-sm text-foreground">
              <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--gold)]" />
              <span>{MARKETING_LABEL[lang]}<span className="mt-0.5 block text-xs text-muted-foreground">{MARKETING_HINT[lang]}</span></span>
            </label>
          )}
          {errors["form"] && <p className="text-center text-sm text-destructive">{errors["form"]}</p>}
          <button type="submit" disabled={busy} className="btn-gold w-full py-3">
            {busy ? t.auth.loading : mode === "up" ? t.auth.submitUpCta : t.auth.submitIn}
          </button>
          <button type="button" onClick={() => switchMode(mode === "up" ? "in" : "up")} className="w-full text-sm text-muted-foreground hover:text-foreground">
            {mode === "up" ? t.auth.switchToIn : t.auth.switchToUp}
          </button>
          <button type="button" onClick={sendReset} className="w-full text-sm text-gold hover:underline">{resetCopy[lang].forgot}</button>
          {resetSent && <p role="status" className="text-center text-sm text-foreground">{resetCopy[lang].sent}</p>}
        </form>
        </>
      )}
    </>
  );
}

const GOOGLE_COPY = {
  el: { cta: "Συνέχεια με Google", or: "ή με email", err: "Η σύνδεση με Google δεν ολοκληρώθηκε. Δοκιμάστε ξανά." },
  en: { cta: "Continue with Google", or: "or with email", err: "Google sign-in didn't complete. Please try again." },
  it: { cta: "Continua con Google", or: "oppure con email", err: "Accesso con Google non completato. Riprova." },
} as const;

function GoogleButton() {
  const { lang } = useI18n();
  const c = GOOGLE_COPY[lang];
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const go = async () => {
    setBusy(true);
    setErr(false);
    const next = new URLSearchParams(window.location.search).get("next");
    try { if (next) sessionStorage.setItem("kalesma_next", next); } catch { /* ignore */ }
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) { setErr(true); setBusy(false); return; }
    if (result.redirected) return;
    setBusy(false);
  };
  return (
    <div className="mt-8">
      <button type="button" onClick={go} disabled={busy}
        className="flex w-full items-center justify-center gap-3 rounded-md border bg-background py-3 text-sm font-medium text-foreground hover:bg-muted">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        {c.cta}
      </button>
      {err && <p className="mt-2 text-center text-sm text-destructive">{c.err}</p>}
      <p className="mt-4 text-center text-xs text-muted-foreground">{c.or}</p>
    </div>
  );
}
