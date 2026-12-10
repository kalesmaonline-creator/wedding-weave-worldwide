import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { outreachInputSchema } from "./outreach";

const targetSchema = z.object({ type: z.enum(["b2c", "b2b"]), id: z.string().uuid().optional(), source_id: z.string().uuid().optional() }).refine((v) => v.id || v.source_id);
export const getOutreachPreview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => targetSchema.parse(v))
  .handler(async ({ data, context }) => {
    const { data: admin, error } = await context.supabase.rpc("is_admin");
    if (error || !admin) throw new Error("Απαιτείται πρόσβαση διαχειριστή.");
    let query = context.supabase.from("outreach_contacts").select("id,type,ai_email_subject,ai_email_content,ai_invitation_draft,status,email_sent_at,error,consent").eq("type", data.type);
    if (data.id) query = query.eq("id", data.id);
    else query = query.eq("source", `${data.type === "b2c" ? "ai_leads" : "vendor_applications"}:${data.source_id}`);
    const result = await query.maybeSingle();
    if (result.error) throw new Error("Δεν ήταν δυνατή η φόρτωση του μηνύματος.");
    return result.data;
  });

export const generateOutreachEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => targetSchema.parse(v))
  .handler(async ({ data, context }) => {
    const { data: admin, error } = await context.supabase.rpc("is_admin");
    if (error || !admin) throw new Error("Απαιτείται πρόσβαση διαχειριστή.");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { runOutreach } = await import("./outreach.server");
    let id = data.id;
    if (!id && data.source_id) {
      const result = await db.from("outreach_contacts").select("id").eq("type", data.type).eq("source", `${data.type === "b2c" ? "ai_leads" : "vendor_applications"}:${data.source_id}`).maybeSingle();
      if (result.error) throw new Error("Δεν ήταν δυνατή η φόρτωση του μηνύματος.");
      id = result.data?.id;
    }
    return runOutreach(db, outreachInputSchema.parse({ ...data, ...(id ? { id } : {}), action: "generate" }), false);
  });

export const sendOutreachEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ type: z.enum(["b2c", "b2b"]), id: z.string().uuid() }).parse(v))
  .handler(async ({ data, context }) => {
    const { data: admin, error } = await context.supabase.rpc("is_admin");
    if (error || !admin) throw new Error("Απαιτείται πρόσβαση διαχειριστή.");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { runOutreach } = await import("./outreach.server");
    const contact = await db.from("outreach_contacts").select("source").eq("id", data.id).eq("type", data.type).maybeSingle();
    if (contact.error || !contact.data) throw new Error("Το μήνυμα δεν βρέθηκε.");
    const sourceId = contact.data.source?.split(":")[1];
    return runOutreach(db, outreachInputSchema.parse({ ...data, ...(sourceId ? { source_id: sourceId } : {}), action: "send" }));
  });

export const getOutreachSetup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ scope: z.literal("outreach") }).parse(v))
  .handler(async ({ context }) => {
    const { data: admin, error } = await context.supabase.rpc("is_admin");
    if (error || !admin) throw new Error("Απαιτείται πρόσβαση διαχειριστή.");
    const required = ["APINEX_API_KEY", "APINEX_BASE_URL", "APINEX_MODEL", "OUTREACH_WEBHOOK_SECRET", "RESEND_API_KEY"];
    const runtime = await context.supabase.from("outreach_runtime_state").select("paused_reason,paused_at").eq("id", true).single();
    if (runtime.error) throw new Error("Δεν ήταν δυνατή η φόρτωση της κατάστασης.");
    return { missing: required.filter((key) => !process.env[key]), paused: runtime.data.paused_reason, autoB2b: process.env["AUTO_SEND_B2B"] === "true" };
  });

export const getOutreachContacts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ scope: z.literal("contacts") }).parse(v))
  .handler(async ({ context }) => {
    const { data: admin, error } = await context.supabase.rpc("is_admin");
    if (error || !admin) throw new Error("Απαιτείται πρόσβαση διαχειριστή.");
    const result = await context.supabase.from("outreach_contacts").select("id,type,email,status,email_sent_at").order("created_at", { ascending: false }).limit(50);
    if (result.error) throw new Error("Δεν ήταν δυνατή η φόρτωση των επαφών.");
    return result.data;
  });

export const resumeOutreach = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ confirm: z.literal(true) }).parse(v))
  .handler(async ({ context }) => {
    const { data: admin, error } = await context.supabase.rpc("is_admin");
    if (error || !admin) throw new Error("Απαιτείται πρόσβαση διαχειριστή.");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const result = await db.from("outreach_runtime_state").update({ paused_reason: null, paused_at: null }).eq("id", true);
    if (result.error) throw new Error("Δεν ήταν δυνατή η συνέχιση.");
    return { ok: true };
  });

export const unsubscribeOutreachEmail = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ token: z.string().uuid() }).parse(v))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { unsubscribeOutreach } = await import("./outreach.server");
    return { ok: await unsubscribeOutreach(supabaseAdmin, data.token) };
  });