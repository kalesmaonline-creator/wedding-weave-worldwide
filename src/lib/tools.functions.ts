import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type TimelineRow = { id: string; time: string; title: string; position: number };
export type SongRow = { id: string; title: string; artist: string; list_kind: "play" | "avoid" };

const guests = (s: SupabaseClient) => (s as unknown as { from: (t: "wedding_guests") => any }).from("wedding_guests");
const timeline = (s: SupabaseClient) => (s as unknown as { from: (t: "wedding_timeline") => any }).from("wedding_timeline");
const songs = (s: SupabaseClient) => (s as unknown as { from: (t: "wedding_songs") => any }).from("wedding_songs");

const uuid = (v: string) => /^[0-9a-f-]{36}$/.test(v);

export const setGuestTable = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; tableNo: number | null }) => {
    if (!uuid(v.id)) throw new Error("Invalid id");
    const tableNo = v.tableNo === null ? null : Math.min(20, Math.max(1, Math.round(Number(v.tableNo))));
    return { id: v.id, tableNo };
  })
  .handler(async ({ data, context }) => {
    // Seating chart is a Standard+ feature — enforce server-side, not just in the UI.
    const { resolveAccess } = await import("@/lib/account.functions");
    const { seatingAllowed } = await import("@/lib/entitlements");
    const { plan, isAdmin } = await resolveAccess(context.supabase, context.userId);
    if (!seatingAllowed(plan, isAdmin)) throw new Error("PLAN_REQUIRED");
    const { error } = await guests(context.supabase).update({ table_no: data.tableNo }).eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setCheckedIn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string; on: boolean }) => {
    if (!uuid(v.id)) throw new Error("Invalid id");
    return { id: v.id, on: !!v.on };
  })
  .handler(async ({ data, context }) => {
    const { error } = await guests(context.supabase).update({ checked_in: data.on }).eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listTimeline = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await timeline(context.supabase)
      .select("id,time,title,position")
      .eq("user_id", context.userId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data as TimelineRow[];
  });

export const addTimeline = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { time: string; title: string }) => {
    const time = (v.time ?? "").trim().slice(0, 10);
    const title = (v.title ?? "").trim().slice(0, 120);
    if (!title) throw new Error("Title required");
    return { time, title };
  })
  .handler(async ({ data, context }) => {
    const { count, error: cntErr } = await timeline(context.supabase)
      .select("id", { count: "exact", head: true })
      .eq("user_id", context.userId);
    if (cntErr) throw new Error(cntErr.message);
    const position = (count ?? 0) + 1;
    const { error } = await timeline(context.supabase).insert({ user_id: context.userId, time: data.time, title: data.title, position });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteTimeline = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string }) => {
    if (!uuid(v.id)) throw new Error("Invalid id");
    return v;
  })
  .handler(async ({ data, context }) => {
    const { error } = await timeline(context.supabase).delete().eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listSongs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await songs(context.supabase)
      .select("id,title,artist,list_kind")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data as SongRow[];
  });

export const addSong = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { title: string; artist: string; kind: "play" | "avoid" }) => {
    const title = (v.title ?? "").trim().slice(0, 120);
    if (!title) throw new Error("Title required");
    const artist = (v.artist ?? "").trim().slice(0, 120);
    const kind = v.kind === "avoid" ? "avoid" : "play";
    return { title, artist, kind };
  })
  .handler(async ({ data, context }) => {
    const { error } = await songs(context.supabase).insert({ user_id: context.userId, title: data.title, artist: data.artist, list_kind: data.kind });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteSong = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string }) => {
    if (!uuid(v.id)) throw new Error("Invalid id");
    return v;
  })
  .handler(async ({ data, context }) => {
    const { error } = await songs(context.supabase).delete().eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
