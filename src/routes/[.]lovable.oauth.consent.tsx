import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";

type OAuthResult = { data: { redirect_url?: string; redirect_to?: string; client?: { name?: string } } | null; error: { message: string } | null };
type OAuthApi = {
  getAuthorizationDetails: (id: string) => Promise<OAuthResult>;
  approveAuthorization: (id: string) => Promise<OAuthResult>;
  denyAuthorization: (id: string) => Promise<OAuthResult>;
};
const oauth = () => (supabase.auth as unknown as { oauth: OAuthApi }).oauth;

const copy = {
  el: { title: "Σύνδεση του {c} με τον λογαριασμό σας", body: "Το {c} θα μπορεί να διαβάζει τη λίστα καλεσμένων και τα αιτήματα προσφορών σας.", ok: "Έγκριση", no: "Άρνηση", err: "Δεν ήταν δυνατή η φόρτωση του αιτήματος." },
  en: { title: "Connect {c} to your account", body: "{c} will be able to read your guest list and quote requests.", ok: "Approve", no: "Deny", err: "Could not load this authorization request." },
  it: { title: "Collega {c} al tuo account", body: "{c} potrà leggere la lista invitati e le richieste di preventivo.", ok: "Approva", no: "Rifiuta", err: "Impossibile caricare questa richiesta di autorizzazione." },
} as const;

export const Route = createFileRoute("/.lovable/oauth/consent")({
  ssr: false,
  head: () => ({ meta: [{ title: "Connect an app — Kalesma" }, { name: "robots", content: "noindex" }] }),
  validateSearch: (s: Record<string, unknown>) => ({
    authorization_id: typeof s["authorization_id"] === "string" ? s["authorization_id"] : "",
  }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("Missing authorization_id");
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth", search: { next: location.pathname + location.searchStr } });
  },
  loader: async ({ location }) => {
    const id = new URLSearchParams(location.search).get("authorization_id")!;
    const { data, error } = await oauth().getAuthorizationDetails(id);
    if (error) throw new Error(error.message);
    const immediate = data?.redirect_url ?? data?.redirect_to;
    if (immediate && !data?.client) throw redirect({ href: immediate });
    return data;
  },
  component: Consent,
  errorComponent: ConsentError,
});

function ConsentError({ error }: { error: unknown }) {
  const { lang } = useI18n();
  return <PageShell><div className="mx-auto max-w-md px-6 py-20"><div className="card-elegant p-8 text-center"><p className="text-foreground">{copy[lang].err}</p><p className="mt-2 text-xs text-muted-foreground">{String((error as Error)?.message ?? error)}</p></div></div></PageShell>;
}

function Consent() {
  const details = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const { lang } = useI18n();
  const c = copy[lang];
  const name = details?.client?.name ?? "app";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function decide(approve: boolean) {
    setBusy(true);
    setError(null);
    const { data, error } = approve ? await oauth().approveAuthorization(authorization_id) : await oauth().denyAuthorization(authorization_id);
    if (error) { setBusy(false); setError(error.message); return; }
    const target = data?.redirect_url ?? data?.redirect_to;
    if (!target) { setBusy(false); setError("No redirect returned."); return; }
    window.location.href = target;
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-6 py-20">
        <div className="card-elegant p-8 text-center">
          <h1 className="font-display text-3xl text-foreground">{c.title.replace("{c}", name)}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{c.body.replace("{c}", name)}</p>
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
          <div className="mt-8 flex gap-3">
            <button type="button" disabled={busy} onClick={() => decide(false)} className="flex-1 rounded-md border py-3 text-sm text-foreground hover:bg-muted">{c.no}</button>
            <button type="button" disabled={busy} onClick={() => decide(true)} className="btn-gold flex-1 py-3">{c.ok}</button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
