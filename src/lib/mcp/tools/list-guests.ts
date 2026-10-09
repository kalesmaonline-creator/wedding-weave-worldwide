import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_guests",
  title: "List wedding guests",
  description: "List the signed-in couple's wedding guests with RSVP status, party size, meal, diet and table.",
  inputSchema: {
    status: z.enum(["all", "attending", "declined", "pending"]).optional().describe("Filter by RSVP status (default all)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ status }, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Not authenticated");
    let q = supabaseForUser(ctx)
      .from("wedding_guests")
      .select("id,name,attending,party_size,companions,meal,diet,table_no,checked_in,responded_at")
      .eq("user_id", ctx.getUserId()!)
      .order("name")
      .limit(1000);
    if (status === "attending") q = q.eq("attending", true);
    if (status === "declined") q = q.eq("attending", false);
    if (status === "pending") q = q.is("attending", null);
    const { data, error } = await q;
    if (error) throw new ToolError(error.message);
    const guests = (data ?? []).map((g) => ({
      id: g.id, name: g.name, attending: g.attending, party_size: g.party_size, companions: g.companions,
      meal: g.meal, diet: g.diet, table_no: g.table_no, checked_in: g.checked_in, responded_at: g.responded_at,
    }));
    const yes = guests.filter((g) => g.attending === true);
    const summary = {
      total: guests.length,
      attending: yes.length,
      attending_people: yes.reduce((n, g) => n + (g.party_size ?? 1), 0),
      declined: guests.filter((g) => g.attending === false).length,
      pending: guests.filter((g) => g.attending === null).length,
    };
    return { content: [{ type: "text", text: JSON.stringify({ summary, guests }) }], structuredContent: { summary, guests } };
  },
});
