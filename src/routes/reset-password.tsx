import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, type Lang } from "@/lib/i18n";

const copy = {
  el: { title: "Ορισμός κωδικού", label: "Νέος κωδικός (τουλάχιστον 8 χαρακτήρες)", save: "Αποθήκευση κωδικού", ok: "Ο κωδικός αποθηκεύτηκε.", err: "Ο σύνδεσμος έληξε ή ο κωδικός δεν έγινε δεκτός. Ζητήστε νέο σύνδεσμο." },
  en: { title: "Set your password", label: "New password (at least 8 characters)", save: "Save password", ok: "Your password has been saved.", err: "The link has expired or the password was not accepted. Request a new link." },
  it: { title: "Imposta la password", label: "Nuova password (almeno 8 caratteri)", save: "Salva password", ok: "La password è stata salvata.", err: "Il link è scaduto o la password non è stata accettata. Richiedi un nuovo link." },
} satisfies Record<Lang, Record<string, string>>;

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set password — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const { lang } = useI18n();
  const c = copy[lang];
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("busy");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setState("err");
    setState("ok");
    setTimeout(() => navigate({ to: "/auth" }), 1200);
  };
  return (
    <PageShell>
      <section className="container mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-3xl text-foreground">{c.title}</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm">{c.label}<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-elegant mt-1" /></label>
          <Button type="submit" disabled={state === "busy"} className="w-full">{c.save}</Button>
          {state === "ok" && <p role="status" className="text-sm text-foreground">{c.ok}</p>}
          {state === "err" && <p role="alert" className="text-sm text-destructive">{c.err}</p>}
        </form>
      </section>
    </PageShell>
  );
}
