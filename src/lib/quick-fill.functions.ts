import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { QUICK_FILL_LANGS, cleanQuickFillPrompt, type QuickFillLang } from "@/lib/quick-fill";

/** Drafts invitation fields from one sentence. Signed-in only; nothing is saved here, the editor shows the draft and the couple saves it themselves. */
export const quickFillInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: { prompt: string; lang: QuickFillLang }) => {
    const lang = QUICK_FILL_LANGS.find((l) => l === v?.lang);
    if (!lang) throw new Error("QUICK_FILL_INVALID");
    return { prompt: cleanQuickFillPrompt(v.prompt), lang };
  })
  .handler(async ({ data }) => {
    const { draftQuickFill } = await import("@/lib/quick-fill.server");
    return draftQuickFill(data);
  });
