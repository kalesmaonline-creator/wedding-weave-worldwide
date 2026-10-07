import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { plan?: string } => (typeof s["plan"] === "string" ? { plan: s["plan"] } : {}),
  head: () => ({
    meta: [
      { title: "Sign in — Kalesma" },
      { name: "description", content: "Sign in or create your Kalesma account to start planning your wedding." },
      { property: "og:title", content: "Sign in — Kalesma" },
      { property: "og:description", content: "Create your Kalesma account and plan every detail of your wedding." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { t } = useI18n();
  const [mode, setMode] = useState<"in" | "up">("up");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const submit = (e: FormEvent) => {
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
    setDone(true);
  };

  const field = (key: "name" | "email" | "password", label: string, type = "text") => (
    <label className="block">
      <span className="text-sm text-foreground">{label}</span>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="input-elegant mt-1"
        autoComplete={key === "password" ? (mode === "up" ? "new-password" : "current-password") : key}
      />
      {errors[key] && <span className="mt-1 block text-xs text-destructive">{errors[key]}</span>}
    </label>
  );

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-6 py-20">
        <div className="card-elegant p-8">
          <h1 className="text-center font-display text-3xl text-foreground">{t.auth.welcome}</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">{t.auth.sub}</p>
          {done ? (
            <div className="mt-8 text-center">
              <p className="text-foreground">{t.auth.soon} <strong>{form.email}</strong>.</p>
              <Link to="/" className="btn-gold mt-6 inline-block px-6 py-3">{t.auth.back}</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
              {mode === "up" && field("name", t.auth.name)}
              {field("email", t.auth.email, "email")}
              {field("password", t.auth.password, "password")}
              <button type="submit" className="btn-gold w-full py-3">{mode === "up" ? t.auth.submitUp : t.auth.submitIn}</button>
              <button type="button" onClick={() => { setMode(mode === "up" ? "in" : "up"); setErrors({}); }} className="w-full text-sm text-muted-foreground hover:text-foreground">
                {mode === "up" ? t.auth.switchToIn : t.auth.switchToUp}
              </button>
            </form>
          )}
        </div>
      </div>
    </PageShell>
  );
}
