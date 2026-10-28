import { createFileRoute } from "@tanstack/react-router";

type Msg = { role: "user" | "assistant"; content: string };

const SYSTEM = `Είσαι ο «Σύμβουλος Kalesma», ευγενικός σύμβουλος οργάνωσης γάμου, βάπτισης και εκδηλώσεων στην Ελλάδα, για την πλατφόρμα kalesma.online.
Απάντα σύντομα (έως 5 προτάσεις), στη γλώσσα του χρήστη (Ελληνικά, Αγγλικά ή Ιταλικά).
Η πλατφόρμα προσφέρει: ψηφιακά προσκλητήρια με RSVP και QR (δωρεάν έναρξη· για τις τρέχουσες τιμές των πακέτων παρέπεμπε στην ενότητα τιμολόγησης της αρχικής, καθώς αλλάζουν αυτόματα· πληρωμή μόνο με IRIS ή τραπεζική μεταφορά, χωρίς πιστωτική κάρτα), λίστα καλεσμένων, θέσεις τραπεζιών, βιβλίο ευχών με φωτογραφίες μέσω QR, υπολογιστή budget (/budget) και κατάλογο επαγγελματιών (/vendors).
Μην υπόσχεσαι κρατήσεις, διαθεσιμότητα ή τιμές επαγγελματιών. Αν ο χρήστης θέλει προσφορές ή βοήθεια από την ομάδα, πρότεινέ του να αφήσει τα στοιχεία του στη φόρμα «Να με καλέσετε» του παραθύρου.`;

export const Route = createFileRoute("/api/public/advisor")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { messages?: Msg[] };
        try { body = await request.json(); } catch { return Response.json({ error: "bad_request" }, { status: 400 }); }
        const messages = (body.messages ?? [])
          .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
          .slice(-10)
          .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
        if (!messages.length || messages[messages.length - 1]!.role !== "user") return Response.json({ error: "bad_request" }, { status: 400 });
        const key = process.env["LOVABLE_API_KEY"];
        if (!key) return Response.json({ error: "not_configured" }, { status: 500 });
        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model: "google/gemini-3-flash-preview", messages: [{ role: "system", content: SYSTEM }, ...messages] }),
        });
        if (res.status === 429) return Response.json({ error: "rate_limit" }, { status: 429 });
        if (res.status === 402) return Response.json({ error: "no_credits" }, { status: 402 });
        if (!res.ok) { console.error("advisor", res.status, await res.text()); return Response.json({ error: "ai_error" }, { status: 502 }); }
        const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
        return Response.json({ reply: json.choices?.[0]?.message?.content ?? "" });
      },
    },
  },
});
