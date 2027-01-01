import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/site";
import { deleteMyAccount, getMyPlan, updateMyProfile, type MyPlanInfo } from "@/lib/account.functions";
import { PartnerPanel } from "@/components/PartnerPanel";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "My Account — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AccountPage,
});

function planName(c: MyStrings, plan: "free" | "standard" | "premium") {
  return plan === "premium" ? c.planPremium : plan === "standard" ? c.planStandard : c.planFree;
}
type MyStrings = ReturnType<typeof useT>;
function useT() {
  const { t } = useI18n();
  return t.account;
}

function AccountPage() {
  const { lang } = useI18n();
  const c = useT();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const planFn = useServerFn(getMyPlan);
  const saveNameFn = useServerFn(updateMyProfile);
  const deleteFn = useServerFn(deleteMyAccount);

  const q = useQuery({ queryKey: ["account", "plan"], queryFn: () => planFn(), retry: false });

  const [fullName, setFullName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [nameSaved, setNameSaved] = useState(false);
  const [pw, setPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [deleteErr, setDeleteErr] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? ""));
    supabase.from("profiles").select("full_name").single().then(({ data }) => setFullName(data?.full_name ?? ""));
  }, []);

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    await saveNameFn({ data: { fullName } });
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const changePw = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg("");
    const { error } = await supabase.auth.updateUser({ password: pw });
    setPwMsg(error ? c.pwErr : c.pwSaved);
    if (!error) setPw("");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  };

  const del = useMutation({
    mutationFn: () => deleteFn(),
    onSuccess: async () => {
      await supabase.auth.signOut();
      qc.clear();
      navigate({ to: "/" });
    },
    onError: (e) => setDeleteErr(e instanceof Error ? e.message : "Error"),
  });

  if (q.isError) {
    return (
      <PageShell>
        <section className="mx-auto max-w-2xl px-6 py-16">
          <h1 className="font-display text-4xl text-foreground">{c.title}</h1>
          <p className="mt-4 text-sm text-muted-foreground">{(q.error as Error)?.message ?? "…"}</p>
        </section>
      </PageShell>
    );
  }
  const info: MyPlanInfo | undefined = q.data;
  if (!info) {
    return <PageShell><section className="mx-auto max-w-2xl px-6 py-16"><p className="text-sm text-muted-foreground">…</p></section></PageShell>;
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="font-display text-4xl text-foreground">{c.title}</h1>
        <p className="mt-2 text-muted-foreground">{c.sub}</p>
        {info.isAdmin && <p className="mt-3 rounded-md bg-muted px-3 py-2 text-sm text-gold">{c.admin}</p>}

        <div className="card-elegant mt-8 p-6">
          <h2 className="font-display text-xl text-foreground">{c.plan}</h2>
          <p className="mt-2 font-display text-3xl text-gold">{planName(c, info.plan)}</p>
          {info.pending ? (
            <div className="mt-4 rounded-md border border-gold/40 bg-gold/5 p-4 text-sm">
              <p className="font-medium text-foreground">{c.pending}</p>
              <p className="mt-1 text-muted-foreground">
                {c.pendingSub.replace("{amount}", `${info.pending.amount}€`).replace("{plan}", planName(c, info.pending.plan))}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">{c.noPending}</p>
          )}
          {info.plan !== "premium" && !info.isAdmin && (
            <Link to="/" hash="pricing" className="btn-gold mt-5 inline-block px-6 py-2.5 text-sm">{c.upgrade}</Link>
          )}
        </div>

        <PartnerPanel ownEmail={userEmail} />

        <form onSubmit={saveName} className="card-elegant mt-8 p-6">
          <h2 className="font-display text-xl text-foreground">{c.name}</h2>
          <label className="mt-3 block">
            <span className="text-sm text-foreground">{c.name}</span>
            <input value={fullName} maxLength={120} onChange={(e) => setFullName(e.target.value)} className="input-elegant mt-1" />
          </label>
          <label className="mt-3 block">
            <span className="text-sm text-foreground">{c.email}</span>
            <input value={userEmail} readOnly className="input-elegant mt-1 opacity-70" />
          </label>
          <button type="submit" className="btn-outline-navy mt-4 px-6 py-2.5 text-sm">{nameSaved ? c.saved : c.saveName}</button>
        </form>

        <form onSubmit={changePw} className="card-elegant mt-8 p-6">
          <h2 className="font-display text-xl text-foreground">{c.pw}</h2>
          <label className="mt-3 block">
            <span className="text-sm text-foreground">{c.pw}</span>
            <input type="password" minLength={6} required value={pw} onChange={(e) => setPw(e.target.value)} className="input-elegant mt-1" autoComplete="new-password" />
          </label>
          {pwMsg && <p className="mt-2 text-sm text-muted-foreground">{pwMsg}</p>}
          <button type="submit" className="btn-outline-navy mt-4 px-6 py-2.5 text-sm">{c.pwBtn}</button>
        </form>

        <button type="button" onClick={signOut} className="mt-8 rounded-md border px-6 py-2.5 text-sm text-foreground hover:border-gold hover:text-gold">
          {c.signOut}
        </button>

        <div className="mt-10 rounded-lg border border-destructive/40 p-6">
          <h2 className="font-display text-xl text-destructive">{c.danger}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{c.dangerSub}</p>
          <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder={c.dangerConfirm} className="input-elegant mt-3" />
          <button
            type="button"
            disabled={confirmText !== "DELETE" || del.isPending}
            onClick={() => del.mutate()}
            className="mt-3 rounded-md bg-destructive px-6 py-2.5 text-sm text-white disabled:opacity-50"
          >
            {c.danger}
          </button>
          {deleteErr && <p className="mt-2 text-sm text-destructive">{deleteErr}</p>}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">kalesmaonline@gmail.com</p>
      </section>
    </PageShell>
  );
}
