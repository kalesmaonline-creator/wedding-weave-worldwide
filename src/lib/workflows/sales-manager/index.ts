import { createWorkflow } from "@lovable.dev/workflows-sdk";

/** Runs every 6 hours on the published site. All rules live in src/lib/sales-manager(.server).ts. */
export const salesManager = createWorkflow({
  id: "sales-manager",
  version: "v1",
  description: "AI Sales Manager: prepares sales emails for couples and new professionals, and sends them only when Auto-Pilot is on or the owner approved them.",
}).handler(async (ctx) => {
  const couples = await ctx.step("find-couples", async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { listCoupleWork } = await import("@/lib/sales-manager.server");
    return listCoupleWork(supabaseAdmin);
  }, { meta: {
    title: "Find couples ready to buy",
    description: `Reads the couples without a paid plan and picks those who reached a moment worth a message.
- A free invitation created between 48 hours and 7 days ago.
- 16 or more guests on the list (the free limit is 20).
- The 12-month checklist downloaded between 3 and 14 days ago.
- Each person is handled once per reason, at most 5 people per run.
- Leaves out professionals, admins and anyone who already bought.`,
  } });
  for (const couple of couples) {
    await ctx.step(`draft-couple-${couple.id}`, async () => {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { draftCoupleEmail } = await import("@/lib/sales-manager.server");
      return draftCoupleEmail(supabaseAdmin, couple);
    }, { timeout: 180000, meta: {
      title: "Write one couple's email",
      description: `Asks the AI for a personal Greek email recommending Basic or Premium, and saves it as a draft in the dashboard. Nothing is sent here.
- Skipped, with the reason logged, when the person has not agreed to updates, unsubscribed or has not confirmed their email.
- The 15% coupon is mentioned only to people who downloaded the checklist.
- A text that mentions a price, discount, code or link that does not exist in the app is rejected.`,
      group: { id: "couple-drafts", label: "Couple emails" },
    } });
  }
  const vendors = await ctx.step("find-new-professionals", async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { listVendorWelcomeWork } = await import("@/lib/sales-manager.server");
    return listVendorWelcomeWork(supabaseAdmin);
  }, { meta: {
    title: "Find new professionals",
    description: "Reads the professionals who registered themselves through the professionals page in the last 24 hours and have no welcome message yet. At most 5 per run.",
  } });
  for (const vendor of vendors) {
    await ctx.step(`draft-vendor-${vendor.id}`, async () => {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { draftVendorWelcome } = await import("@/lib/sales-manager.server");
      return draftVendorWelcome(supabaseAdmin, vendor);
    }, { timeout: 180000, meta: {
      title: "Write one welcome email",
      description: "Asks the AI for a Greek welcome email that presents Kalesma PRO and the partner programme with the real prices and rates, and saves it as a draft. Skipped when the address unsubscribed. Nothing is sent here.",
      group: { id: "vendor-drafts", label: "Welcome emails" },
    } });
  }
  return ctx.step("send-allowed-emails", async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { runSalesSends } = await import("@/lib/sales-manager.server");
    return runSalesSends(supabaseAdmin);
  }, { timeout: 300000, meta: {
    title: "Send the allowed emails",
    description: `Sends prepared emails through Resend, each with its unsubscribe link.
- Auto-Pilot off: sends nothing new; drafts wait in the dashboard for approval.
- Auto-Pilot on: sends drafts to people who agreed to updates.
- At most one sales email per person every 7 days.
- Stops at the daily limit set in the dashboard.
- An email whose outcome is unknown is never sent a second time.`,
  } });
});
