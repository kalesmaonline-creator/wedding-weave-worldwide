import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PhotoStreamOffer } from "@/components/PhotoStreamOffer";
import { PhotoStreamAlbum } from "@/components/PhotoStreamAlbum";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Link2, Lock, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { getMyPlan } from "@/lib/account.functions";
import { guestCap, hasLivePhotoStream, type Plan } from "@/lib/entitlements";
import {
  addGuest, deleteAllGuests, deleteGuest, getLogistics, getRegistry, listGuests, saveLogistics, saveRegistry, setThanked,
} from "@/lib/guests.functions";
import { useI18n } from "@/lib/i18n";
import { trackFunnel } from "@/lib/posthog";
import DietarySummaryCard from "@/components/dashboard/DietarySummaryCard";
import GuestListExport from "@/components/dashboard/GuestListExport";

export const Route = createFileRoute("/_authenticated/guests")({
  head: () => ({ meta: [{ title: "Guest list — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: GuestsPage,
});

function CopyBtn({ value, label }: { value: string; label: string }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); } catch {
      const ta = document.createElement("textarea");
      ta.value = value; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };
  return (
    <button type="button" onClick={copy} className="inline-flex items-center gap-1 text-sm text-gold hover:underline">
      {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {done ? t.registry.copied : label}
    </button>
  );
}

const NEAR_CAP = {
  el: (n: number, cap: number) => `Έχετε ${n} από ${cap} καλεσμένους. Όταν φτάσετε το όριο δεν θα μπορείτε να προσθέσετε άλλους, οπότε αξίζει να δείτε από τώρα το επόμενο πακέτο.`,
  en: (n: number, cap: number) => `You have ${n} of ${cap} guests. Once you reach the limit you cannot add more, so it is worth looking at the next plan now.`,
  it: (n: number, cap: number) => `Hai ${n} invitati su ${cap}. Una volta raggiunto il limite non potrai aggiungerne altri, quindi vale la pena vedere subito il pacchetto successivo.`,
} as const;

function GuestsPage() {
  const { t, lang } = useI18n();
  const g = t.guests;
  const listFn = useServerFn(listGuests);
  const addFn = useServerFn(addGuest);
  const delFn = useServerFn(deleteGuest);
  const delAllFn = useServerFn(deleteAllGuests);
  const getRegFn = useServerFn(getRegistry);
  const saveRegFn = useServerFn(saveRegistry);
  const getLogFn = useServerFn(getLogistics);
  const saveLogFn = useServerFn(saveLogistics);
  const thankedFn = useServerFn(setThanked);
  const planFn = useServerFn(getMyPlan);
  const qc = useQueryClient();

  const q = useQuery({ queryKey: ["guests", "mine"], queryFn: () => listFn(), retry: false });
  const rq = useQuery({ queryKey: ["registry", "mine"], queryFn: () => getRegFn(), retry: false });
  const lq = useQuery({ queryKey: ["logistics", "mine"], queryFn: () => getLogFn(), retry: false });
  const planQ = useQuery({ queryKey: ["account", "plan"], queryFn: () => planFn(), retry: false });

  const [name, setName] = useState("");
  const [party, setParty] = useState(1);
  const [err, setErr] = useState("");

  const [iban, setIban] = useState("");
  const [iris, setIris] = useState("");
  const [note, setNote] = useState("");
  const [regSaved, setRegSaved] = useState(false);

  const [hotels, setHotels] = useState("");
  const [shuttle, setShuttle] = useState("");
  const [discount, setDiscount] = useState("");
  const [logSaved, setLogSaved] = useState(false);

  useEffect(() => {
    if (!rq.data) return;
    setIban(rq.data.iban ?? "");
    setIris(rq.data.iris ?? "");
    setNote(rq.data.note ?? "");
  }, [rq.data]);

  useEffect(() => {
    if (!lq.data) return;
    setHotels(lq.data.hotels ?? "");
    setShuttle(lq.data.shuttle ?? "");
    setDiscount(lq.data.discount_code ?? "");
  }, [lq.data]);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["guests"] });
    qc.invalidateQueries({ queryKey: ["registry"] });
    qc.invalidateQueries({ queryKey: ["logistics"] });
  };

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setErr("");
    try {
      await addFn({ data: { name, partySize: party } });
      setName(""); setParty(1);
      invalidate();
    } catch (error) {
      setErr(error instanceof Error && error.message === "GUEST_LIMIT" ? t.upgrade.guestCap.replace("{cap}", String(cap)) : g.err);
    }
  };

  const saveReg = async () => {
    setRegSaved(false);
    try {
      await saveRegFn({ data: { iban, iris, note } });
      setRegSaved(true);
      invalidate();
      setTimeout(() => setRegSaved(false), 2000);
    } catch { setErr(g.err); }
  };

  const saveLog = async () => {
    setLogSaved(false);
    try {
      await saveLogFn({ data: { hotels, shuttle, discount } });
      setLogSaved(true);
      invalidate();
      setTimeout(() => setLogSaved(false), 2000);
    } catch { setErr(g.err); }
  };

  const thanks = useMutation({
    mutationFn: (v: { id: string; thanked: boolean }) => thankedFn({ data: v }),
    onSuccess: invalidate,
  });

  const copyThanks = (guestName: string) => {
    const msg = g.thanksTemplate.replace("{name}", guestName);
    try { navigator.clipboard.writeText(msg); } catch { /* ignore */ }
  };

  const guestRows = q.data ?? [];
  const confirmed = guestRows.filter((r) => r.attending === true);
  const people = confirmed.reduce((sum, r) => sum + r.party_size, 0);

  // Package guest limit (Free 40 / Standard 150 / Premium unlimited); the server enforces it too.
  const plan: Plan = planQ.data?.isAdmin ? "premium" : planQ.data?.plan ?? "free";
  const cap = planQ.data ? guestCap(plan) : Number.POSITIVE_INFINITY;
  const atCap = guestRows.length >= cap;
  // Nudge at 75% of a finite limit (30 of 40 on the free plan), before the list is blocked.
  const nearCap = !atCap && Number.isFinite(cap) && guestRows.length >= Math.ceil(cap * 0.75);

  // Once per state per visit: the 75% nudge and the hard cap are the two paywall moments.
  const paywallState = atCap ? "cap" : nearCap ? "near" : null;
  useEffect(() => { if (paywallState) trackFunnel("funnel_paywall_shown", { state: paywallState, cap: Number.isFinite(cap) ? cap : null, plan }); }, [paywallState, cap, plan]);

  const exportCsv = () => {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["name", "people", "attending", "companions", "diet", "meal", "table", "thanked"].join(",");
    const lines = guestRows.map((r) => [
      r.name, r.party_size, r.attending === true ? "yes" : r.attending === false ? "no" : "awaiting",
      (r.companions ?? "").replace(/\r?\n/g, " | "), r.diet ?? "", r.meal ?? "", r.table_no ?? "", r.thanked ? "yes" : "no",
    ].map(esc).join(","));
    const csv = "\uFEFF" + head + "\n" + lines.join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "kalesma-catering.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="font-display text-4xl text-foreground">{g.title}</h1>
        <p className="mt-2 text-muted-foreground">{g.sub}</p>

        <form onSubmit={add} className="card-elegant mt-8 p-6">
          <h2 className="font-display text-xl text-foreground">{g.addTitle}</h2>
          {planQ.data && (
            <p className="mt-1 text-xs text-muted-foreground">
              {guestRows.length} / {cap === Number.POSITIVE_INFINITY ? "∞" : cap}
            </p>
          )}
          {nearCap && (
            <div className="mt-3 rounded-md border border-gold/40 bg-gold/5 p-4 text-sm">
              <p className="text-muted-foreground">{NEAR_CAP[lang](guestRows.length, cap)} <Link to="/" hash="pricing" className="text-gold underline">{t.upgrade.cta}</Link></p>
            </div>
          )}
          {atCap && (
            <div className="mt-3 rounded-md border border-gold/40 bg-gold/5 p-4 text-sm">
              <p className="flex items-center gap-2 font-medium text-foreground"><Lock className="h-4 w-4 text-gold" />{t.upgrade.guestCap.replace("{cap}", String(cap))}</p>
              <p className="mt-1 text-muted-foreground">{t.upgrade.guestCapSub} <Link to="/" hash="pricing" className="text-gold underline">{t.upgrade.cta}</Link></p>
              <p className="mt-2 text-xs font-medium text-foreground">{lang === "el" ? "Κωδικός LIMIT40: −20% σε Basic και Premium (γράψτε τον στο παράθυρο πληρωμής)." : lang === "it" ? "Codice LIMIT40: −20% su Basic e Premium (inseriscilo nel pagamento)." : "Code LIMIT40: 20% off Basic and Premium (enter it at checkout)."}</p>
            </div>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_120px]">
            <label className="block">
              <span className="text-sm text-foreground">{g.name}</span>
              <input value={name} maxLength={100} placeholder={g.namePh} onChange={(e) => setName(e.target.value)} className="input-elegant mt-1" />
            </label>
            <label className="block">
              <span className="text-sm text-foreground">{g.party}</span>
              <input type="number" min={1} max={10} value={party} onChange={(e) => setParty(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} className="input-elegant mt-1" />
            </label>
          </div>
          {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
          <button type="submit" disabled={atCap} className="btn-gold mt-4 px-6 py-2.5 text-sm disabled:opacity-50">{g.add}</button>
        </form>
        {planQ.data && (plan === "premium" || hasLivePhotoStream(planQ.data.purchases)) && <PhotoStreamAlbum />}
        {planQ.data && <PhotoStreamOffer plan={plan} hasStream={hasLivePhotoStream(planQ.data.purchases)} email="" />}

        <div className="mt-8">
          {q.isError ? <p className="text-sm text-muted-foreground">{g.err}</p>
            : guestRows.length === 0 ? <p className="text-sm text-muted-foreground">{g.empty}</p>
            : (
              <>
                <p className="text-sm text-muted-foreground">
                  {confirmed.length} {g.confirmed} · {people} {g.people}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <GuestListExport
                    guests={guestRows.map((r) => ({
                      guestName: r.name,
                      rsvpStatus: r.attending === true ? "attending" : r.attending === false ? "declined" : "pending",
                      menuChoice: r.meal ?? null,
                      allergies: r.diet ?? null,
                      companions: r.party_size,
                    }))}
                    eventName="Λίστα Καλεσμένων — Kalesma"
                  />
                </div>
                {confirmed.length > 0 && (
                  <DietarySummaryCard
                    className="mt-6"
                    guests={guestRows
                      .filter((r) => r.attending === true)
                      .map((r) => ({
                        guestName: r.name,
                        rsvpStatus: "attending",
                        menuChoice: r.meal ?? null,
                        allergies: r.diet ?? null,
                      }))}
                  />
                )}
                <ul className="mt-6 space-y-3">
                  {guestRows.map((r) => (
                    <li key={r.id} className="rounded-lg border bg-card p-4 shadow-soft">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-medium text-foreground">{r.name} <span className="text-sm text-muted-foreground">· {r.party_size} {g.people.toLowerCase()}</span></p>
                        <div className="flex items-center gap-3">
                          <span className={`rounded-full border px-3 py-1 text-xs ${r.attending === true ? "border-gold text-gold" : "text-muted-foreground"}`}>
                            {r.attending === true ? g.stYes : r.attending === false ? g.stNo : g.stWaiting}
                          </span>
                          <button type="button" aria-label={g.delete} onClick={async () => { await delFn({ data: { id: r.id } }); invalidate(); }} className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      {r.companions && (
                        <p className="mt-2 whitespace-pre-line text-xs text-muted-foreground">{g.companions}: {r.companions}</p>
                      )}
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Link2 className="h-3.5 w-3.5" /> {g.privateLink}:
                        <code className="max-w-[12rem] truncate rounded bg-muted px-1.5 py-0.5">/rsvp/{r.token}</code>
                        <CopyBtn value={`${window.location.origin}/rsvp/${r.token}`} label={g.copy} />
                        <a href={`https://wa.me/?text=${encodeURIComponent(t.guests.remindMsg.replace("{link}", `${window.location.origin}/rsvp/${r.token}`))}`} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                          {g.remind}
                        </a>
                      </p>
                      {r.attending === true && r.diet && <p className="mt-1 text-xs text-muted-foreground">{t.rsvp.diet}: {r.diet}</p>}
                      {r.attending === true && (
                        <p className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                          <button type="button" onClick={() => thanks.mutate({ id: r.id, thanked: !r.thanked })} className={r.thanked ? "font-medium text-gold" : "text-muted-foreground underline hover:text-gold"}>
                            {r.thanked ? g.thanked : g.thanksMark}
                          </button>
                          <CopyBtn value={g.thanksTemplate.replace("{name}", r.name)} label={g.thanksCopy} />
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => { if (window.confirm(g.deleteAllConfirm)) delAllFn().then(invalidate); }} className="mt-6 text-xs text-muted-foreground underline hover:text-destructive">
                  {g.deleteAll}
                </button>
              </>
            )}
        </div>

        <div className="card-elegant mt-10 p-6">
          <h2 className="font-display text-xl text-foreground">{t.registry.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t.registry.sub}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm text-foreground">{t.registry.iban}</span>
              <input value={iban} maxLength={40} placeholder="GR16 0110 1250 0000 0001 2300 695" onChange={(e) => setIban(e.target.value)} className="input-elegant mt-1" />
            </label>
            <label className="block">
              <span className="text-sm text-foreground">{t.registry.iris}</span>
              <input value={iris} maxLength={40} placeholder="69X XXX XXXX" onChange={(e) => setIris(e.target.value)} className="input-elegant mt-1" />
            </label>
          </div>
          <label className="mt-3 block">
            <span className="text-sm text-foreground">{t.registry.note}</span>
            <input value={note} maxLength={300} placeholder={t.registry.notePh} onChange={(e) => setNote(e.target.value)} className="input-elegant mt-1" />
          </label>
          <button type="button" onClick={saveReg} className="btn-outline-navy mt-4 px-6 py-2.5 text-sm">{regSaved ? t.registry.saved : t.registry.save}</button>
          <p className="mt-4 text-xs text-muted-foreground">
            <Link to="/invitation" className="text-gold hover:underline">{t.nav.invitation} →</Link>
          </p>
        </div>

        <div className="card-elegant mt-8 p-6">
          <h2 className="font-display text-xl text-foreground">{g.logisticsTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{g.logisticsSub}</p>
          <label className="mt-4 block">
            <span className="text-sm text-foreground">{g.hotels}</span>
            <textarea value={hotels} rows={3} maxLength={1000} placeholder={g.hotelsPh} onChange={(e) => setHotels(e.target.value)} className="input-elegant mt-1" />
          </label>
          <label className="mt-3 block">
            <span className="text-sm text-foreground">{g.shuttle}</span>
            <textarea value={shuttle} rows={2} maxLength={500} placeholder={g.shuttlePh} onChange={(e) => setShuttle(e.target.value)} className="input-elegant mt-1" />
          </label>
          <label className="mt-3 block">
            <span className="text-sm text-foreground">{g.discount}</span>
            <input value={discount} maxLength={60} onChange={(e) => setDiscount(e.target.value)} className="input-elegant mt-1" />
          </label>
          <button type="button" onClick={saveLog} className="btn-outline-navy mt-4 px-6 py-2.5 text-sm">{logSaved ? g.logisticsSaved : g.logisticsSave}</button>
        </div>
      </section>
    </PageShell>
  );
}
