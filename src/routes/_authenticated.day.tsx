import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, CheckCheck, ListMusic, Lock, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { getMyPlan } from "@/lib/account.functions";
import { listGuests } from "@/lib/guests.functions";
import { addSong, addTimeline, deleteSong, deleteTimeline, listSongs, listTimeline, setCheckedIn, setGuestTable, type SongRow, type TimelineRow } from "@/lib/tools.functions";

export const Route = createFileRoute("/_authenticated/day")({
  head: () => ({ meta: [{ title: "Wedding day tools — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: DayPage,
});

const TABLES = 12;
const field = "mt-1 w-full rounded-md border bg-background px-3 py-2 text-foreground";

function DayPage() {
  const { t } = useI18n();
  const d = t.day;
  const timelineFn = useServerFn(listTimeline);
  const songsFn = useServerFn(listSongs);
  const tl = useQuery({ queryKey: ["timeline"], queryFn: () => timelineFn(), retry: false });
  const sq = useQuery({ queryKey: ["songs"], queryFn: () => songsFn(), retry: false });

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="font-display text-4xl text-foreground">{d.title}</h1>
        <p className="mt-2 text-muted-foreground">{d.sub}</p>
        <Seating />
        <CheckIn />
        <Timeline q={tl} />
        <Songs q={sq} />
      </section>
    </PageShell>
  );
}

function Seating() {
  const { t } = useI18n();
  const d = t.day;
  const g = t.guests;
  const listFn = useServerFn(listGuests);
  const tableFn = useServerFn(setGuestTable);
  const planFn = useServerFn(getMyPlan);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["guests", "mine"], queryFn: () => listFn(), retry: false });
  const planQ = useQuery({ queryKey: ["account", "plan"], queryFn: () => planFn(), retry: false });
  const [err, setErr] = useState(false);

  const isFree = planQ.data ? !planQ.data.isAdmin && planQ.data.plan === "free" : false;
  if (planQ.data && isFree) {
    return (
      <div className="card-elegant mt-10 p-6">
        <h2 className="font-display text-xl text-foreground">{d.seating}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{d.seatingSub}</p>
        <div className="mt-4 rounded-lg border border-gold/40 bg-gold/5 p-4">
          <p className="flex items-center gap-2 font-medium text-foreground"><Lock className="h-4 w-4 text-gold" />{t.upgrade.seatingTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.upgrade.seatingSub} <Link to="/" hash="pricing" className="text-gold underline">{t.upgrade.cta}</Link></p>
        </div>
      </div>
    );
  }

  const setTable = async (id: string, tableNo: number | null) => {
    setErr(false);
    try {
      await tableFn({ data: { id, tableNo } });
      qc.invalidateQueries({ queryKey: ["guests"] });
    } catch { setErr(true); }
  };

  const rows = (q.data ?? []).filter(r => r.attending === true);
  const seatedPeople = rows.reduce((s, r) => s + (r.table_no ? r.party_size : 0), 0);

  return (
    <div className="card-elegant mt-10 p-6">
      <h2 className="font-display text-xl text-foreground">{d.seating}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{d.seatingSub}</p>
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{d.err}</p>}
      {q.isError ? <p className="mt-4 text-sm text-muted-foreground">{g.err}</p>
        : rows.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">{g.empty}</p>
        : (<>
          <p className="mt-4 text-sm text-muted-foreground">{seatedPeople} / {rows.reduce((s, r) => s + r.party_size, 0)} {g.people.toLowerCase()} · {d.seatedOf}</p>
          <ul className="mt-3 space-y-2">
            {rows.map(r => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-card p-3">
                <span className="text-sm font-medium text-foreground">{r.name} <span className="text-xs text-muted-foreground">· {r.party_size} {g.people.toLowerCase()}</span></span>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  {d.table}
                  <select value={r.table_no ?? ""} onChange={e => setTable(r.id, e.target.value ? Number(e.target.value) : null)} className="rounded-md border bg-background px-2 py-1.5 text-sm text-foreground">
                    <option value="">{d.unseated}</option>
                    {Array.from({ length: TABLES }, (_, i) => i + 1).map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {Array.from({ length: TABLES }, (_, i) => i + 1).map(n => {
              const at = rows.filter(r => r.table_no === n);
              if (at.length === 0) return null;
              return (
                <div key={n} className="rounded-lg border bg-card p-3 text-center shadow-soft">
                  <p className="text-xs uppercase tracking-wide text-gold">{d.table} {n}</p>
                  <p className="mt-1 text-sm text-foreground">{at.reduce((s, r) => s + r.party_size, 0)} {g.people.toLowerCase()}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{at.map(r => r.name).join(", ")}</p>
                </div>
              );
            })}
          </div>
        </>)}
    </div>
  );
}

function CheckIn() {
  const { t } = useI18n();
  const d = t.day;
  const g = t.guests;
  const listFn = useServerFn(listGuests);
  const inFn = useServerFn(setCheckedIn);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["guests", "mine"], queryFn: () => listFn(), retry: false });
  const [err, setErr] = useState(false);

  const toggle = async (id: string, on: boolean) => {
    setErr(false);
    try {
      await inFn({ data: { id, on } });
      qc.invalidateQueries({ queryKey: ["guests"] });
    } catch { setErr(true); }
  };

  const rows = (q.data ?? []).filter(r => r.attending === true);
  const arrived = rows.filter(r => r.checked_in);

  return (
    <div className="card-elegant mt-8 p-6">
      <h2 className="font-display text-xl text-foreground">{d.checkin}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{d.checkinSub}</p>
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{d.err}</p>}
      {q.isError || rows.length === 0 ? null : (
        <>
          <p className="mt-4 text-sm text-muted-foreground"><CheckCheck className="mr-1 inline h-4 w-4 text-gold" />{arrived.length} / {rows.length} {d.checkedInCount}</p>
          <ul className="mt-3 space-y-2">
            {rows.map(r => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-card p-3">
                <span className={`text-sm ${r.checked_in ? "font-medium text-foreground" : "text-muted-foreground"}`}>{r.name} <span className="text-xs">· {r.party_size} {g.people.toLowerCase()}</span></span>
                <Button type="button" size="sm" variant={r.checked_in ? "default" : "outline"} aria-pressed={r.checked_in} onClick={() => toggle(r.id, !r.checked_in)}>
                  {r.checked_in ? <><Check />{d.arrived}</> : d.markIn}
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Timeline({ q }: { q: ReturnType<typeof useQuery<TimelineRow[]>> }) {
  const { t } = useI18n();
  const d = t.day;
  const qc = useQueryClient();
  const addFn = useServerFn(addTimeline);
  const delFn = useServerFn(deleteTimeline);
  const [time, setTime] = useState("");
  const [title, setTitle] = useState("");
  const [err, setErr] = useState(false);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setErr(false);
    try {
      await addFn({ data: { time, title } });
      setTime(""); setTitle("");
      qc.invalidateQueries({ queryKey: ["timeline"] });
    } catch { setErr(true); }
  };

  const remove = async (id: string) => {
    await delFn({ data: { id } });
    qc.invalidateQueries({ queryKey: ["timeline"] });
  };

  const rows = q.data ?? [];

  return (
    <div className="card-elegant mt-8 p-6">
      <h2 className="font-display text-xl text-foreground">{d.timeline}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{d.timelineSub}</p>
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{d.err}</p>}
      <form onSubmit={add} className="mt-4 grid gap-3 sm:grid-cols-[140px_1fr_auto] sm:items-end">
        <label className="block text-sm">{d.timePh}<input type="time" value={time} onChange={e => setTime(e.target.value)} className={field} /></label>
        <label className="block text-sm">{d.event}<input required maxLength={120} value={title} onChange={e => setTitle(e.target.value)} className={field} /></label>
        <Button type="submit" className="bg-gold text-gold-foreground hover:bg-gold/90">{d.add}</Button>
      </form>
      {q.isError ? <p className="mt-4 text-sm text-muted-foreground">{d.err}</p>
        : rows.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">{d.empty}</p>
        : (
          <ol className="mt-4 space-y-2">
            {rows.map(r => (
              <li key={r.id} className="flex items-center justify-between gap-3 rounded-md border bg-card p-3">
                <span className="text-sm text-foreground"><span className="mr-3 inline-block w-14 text-xs text-gold">{r.time}</span>{r.title}</span>
                <button type="button" aria-label={t.guests.delete} onClick={() => remove(r.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ol>
        )}
    </div>
  );
}

function Songs({ q }: { q: ReturnType<typeof useQuery<SongRow[]>> }) {
  const { t } = useI18n();
  const d = t.day;
  const qc = useQueryClient();
  const addFn = useServerFn(addSong);
  const delFn = useServerFn(deleteSong);
  const [kind, setKind] = useState<"play" | "avoid">("play");
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [err, setErr] = useState(false);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setErr(false);
    try {
      await addFn({ data: { title, artist, kind } });
      setTitle(""); setArtist("");
      qc.invalidateQueries({ queryKey: ["songs"] });
    } catch { setErr(true); }
  };

  const remove = async (id: string) => {
    await delFn({ data: { id } });
    qc.invalidateQueries({ queryKey: ["songs"] });
  };

  const play = (q.data ?? []).filter(s => s.list_kind === "play");
  const avoid = (q.data ?? []).filter(s => s.list_kind === "avoid");

  return (
    <div className="card-elegant mt-8 p-6">
      <h2 className="font-display text-xl text-foreground"><ListMusic className="mr-2 inline h-5 w-5 text-gold" />{d.songs}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{d.songsSub}</p>
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{d.err}</p>}
      <form onSubmit={add} className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant={kind === "play" ? "default" : "outline"} aria-pressed={kind === "play"} onClick={() => setKind("play")}>{d.play}</Button>
          <Button type="button" variant={kind === "avoid" ? "default" : "outline"} aria-pressed={kind === "avoid"} onClick={() => setKind("avoid")}>{d.avoid}</Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block text-sm">{d.songTitle}<input required maxLength={120} value={title} onChange={e => setTitle(e.target.value)} className={field} /></label>
          <label className="block text-sm">{d.artist}<input maxLength={120} value={artist} onChange={e => setArtist(e.target.value)} className={field} /></label>
          <Button type="submit" className="bg-gold text-gold-foreground hover:bg-gold/90">{d.add}</Button>
        </div>
      </form>
      {q.isError ? <p className="mt-4 text-sm text-muted-foreground">{d.err}</p> : (
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          {([["play", play], ["avoid", avoid]] as const).map(([k, list]) => (
            <div key={k}>
              <p className="text-xs uppercase tracking-wide text-gold">{k === "play" ? d.play : d.avoid}</p>
              {list.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">{d.empty}</p> : (
                <ul className="mt-2 space-y-2">
                  {list.map(s => (
                    <li key={s.id} className="flex items-center justify-between gap-3 rounded-md border bg-card p-2.5">
                      <span className="text-sm text-foreground">{s.title}{s.artist && <span className="text-xs text-muted-foreground"> · {s.artist}</span>}</span>
                      <button type="button" aria-label={t.guests.delete} onClick={() => remove(s.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
