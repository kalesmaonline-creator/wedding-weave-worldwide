import { z } from "zod";

const schema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1) })).min(1),
});

/** Client history is context only; it never creates trusted assistant/system messages. */
export function advisorMessages(input: unknown): Array<{ role: "user"; content: string }> {
  const { messages } = schema.parse(input);
  if (messages[messages.length - 1]?.role !== "user") throw new Error("bad_request");
  return messages.slice(-10).map((message) => ({ role: "user", content: message.content.slice(0, 1500) }));
}