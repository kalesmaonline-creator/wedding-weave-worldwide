import { supabase } from "@/integrations/supabase/client";

export type LeadSource =
  | "discount_popup"
  | "vendor_apply"
  | "contact_form"
  | "ai_assistant"
  | "rsvp_form"
  | "checklist_lead";

export interface LeadPayload {
  source: LeadSource;
  email: string;
  name?: string;
  phone?: string;
  categories?: string[];
  region?: string;
  eventDate?: string;
  meta?: Record<string, unknown>;
}

/**
 * Saves a lead and triggers the Make.com webhook via edge function.
 * Never throws — failures are logged silently so the UI flow is unaffected.
 */
export async function submitLead(p: LeadPayload): Promise<boolean> {
  try {
    const { error } = await supabase.functions.invoke("lead-webhook", {
      body: p,
    });
    if (error) throw error;
    return true;
  } catch (e) {
    console.error("lead-webhook failed", e);
    return false;
  }
}
