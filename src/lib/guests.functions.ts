import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type GuestRow = {
  id: string; token: string; name: string; party_size: number;
  attending: boolean | null; meal: string | null; diet: string | null;
  table_no: number | null; checked_in: boolean;
  created_at: string; responded_at: string | null;
};
export type RegistryRow = { iban: string | null; iris: string | null; note: string | null };

// Tables staged via migration; typed locally until generated types include them.
const guests = (s: SupabaseClient) => (s as unknown as { from: (t: "wedding_guests") => any }).from("wedding_guests");
const reg = (s: SupabaseClient) => (s as unknown as { from: (t: "wedding_registry") => any }).from("wedding_registry");

export const listGuests = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await guests(context.supabase).select("*").order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data as GuestRow[];
  });

export const addGuest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { name: string; partySize: number }) => {
    const name = v.name.trim();
    if (!name || name.length > 100) throw new Error("Invalid name");
    const partySize = Math.min(10, Math.max(1, Number(v.partySize) || 1));
    return { name, partySize };
  })
  .handler(async ({ data, context }) => {
    const token = crypto.randomUUID().replace(/-/g, "");
    const { data: row, error } = await guests(context.supabase)
      .insert({ user_id: context.userId, token, name: data.name, party_size: data.partySize })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return row as GuestRow;
  });

export const deleteGuest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { id: string }) => {
    if (!/^[0-9a-f-]{36}$/.test(v.id)) throw new Error("Invalid id");
    return v;
  })
  .handler(async ({ data, context }) => {
    const { error } = await guests(context.supabase).delete().eq("id", data.id).eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** GDPR: permanent deletion of every guest and RSVP answer of this couple. */
export const deleteAllGuests = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await guests(context.supabase).delete().eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getRegistry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await reg(context.supabase).select("iban,iris,note").eq("user_id", context.userId).maybeSingle();
    return (data as RegistryRow) ?? { iban: null, iris: null, note: null };
  });

export const saveRegistry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { iban: string; iris: string; note: string }) => {
    const clean = (s: string) => s.trim() || null;
    const iban = clean(v.iban);
    const iris = clean(v.iris);
    const note = clean(v.note);
    if ((iban && iban.length > 40) || (iris && iris.length > 40) || (note && note.length > 300)) throw new Error("Invalid registry data");
    return { iban, iris, note };
  })
  .handler(async ({ data, context }) => {
    const { error } = await reg(context.supabase).upsert({ user_id: context.userId, ...data, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
