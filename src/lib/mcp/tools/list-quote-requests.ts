import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_quote_requests",
  title: "List quote requests",
  description: "List the signed-in couple's quote requests to professionals and the replies received.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Not authenticated");
    const { data, error } = await supabaseForUser(ctx)
      .from("quote_requests")
      .select("id,vendor_name,kind,message,event_date,guests,status,reply,offer_amount,replied_at,created_at")
      .eq("user_id", ctx.getUserId()!)
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new ToolError(error.message);
    const requests = (data ?? []).map((r) => ({
      id: r.id, vendor_name: r.vendor_name, kind: r.kind, message: r.message, event_date: r.event_date,
      guests: r.guests, status: r.status, reply: r.reply, offer_amount: r.offer_amount,
      replied_at: r.replied_at, created_at: r.created_at,
    }));
    return { content: [{ type: "text", text: JSON.stringify(requests) }], structuredContent: { requests } };
  },
});
