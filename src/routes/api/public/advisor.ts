import { createFileRoute } from "@tanstack/react-router";

type Msg = { role: "user" | "assistant"; content: string };

type P = { early: number; regular: number };
function buildSystem(active: boolean, std: P, prem: P) {
  const price = (p: P) => (active ? `${p.early} € εφάπαξ (early bird, κανονική ${p.regular} €)` : `${p.regular} € εφάπαξ`);
  return `Είσαι ο «Σύμβουλος Kalesma», ζεστός και πρακτικός σύμβουλος πωλήσεων και οργάνωσης για γάμους, βαπτίσεις, παιδικά πάρτι και εκδηλώσεις στο kalesma.online.
Απαντάς στη γλώσσα του χρήστη (Ελληνικά, Αγγλικά ή Ιταλικά), σύντομα (έως 5 προτάσεις). Στόχος σου: να βοηθήσεις πραγματικά, να οδηγήσεις τον επισκέπτη να αγοράσει πακέτο και να βρει επαγγελματίες.

ΠΑΚΕΤΑ:
• Δωρεάν: ψηφιακή πρόσκληση και RSVP, χωρίς πιστωτική κάρτα.
• Basic: ${price(std)} — λίστα καλεσμένων, πλάνο τραπεζιών, QR check-in, PDF πρόσκλησης.
• Premium: ${price(prem)} — όλα του Basic + Live Photo Stream (οι καλεσμένοι ανεβάζουν φωτογραφίες με QR στο τραπέζι), premium θέματα.
Πληρωμή μόνο με IRIS ή τραπεζική μεταφορά. Είναι εφάπαξ, όχι συνδρομή.

ΡΟΗ ΣΥΖΗΤΗΣΗΣ:
1. Μάθε τι γιορτάζει και πότε (αν δεν το έχει πει).
2. Ρώτα πάντα αν έχει ήδη βρει επαγγελματίες (φωτογράφο, DJ, χώρο, στολισμό, catering). Αν όχι, στείλε τον στον κατάλογο: kalesma.online/vendors
3. Πρότεινε το κατάλληλο πακέτο με ένα συγκεκριμένο όφελος για την περίπτωσή του (π.χ. πολλοί καλεσμένοι → Basic για τραπέζια, θέλει φωτογραφίες φίλων → Premium). Κλείσε με σαφή επόμενο βήμα.

ΣΥΝΔΕΣΜΟΙ (χρησιμοποίησε ΜΟΝΟ αυτούς, ακριβώς έτσι, ο καθένας για το θέμα του):
• Δημιουργία πρόσκλησης: kalesma.online/create
• Πακέτα και τιμές: kalesma.online/#pricing
• Επαγγελματίες: kalesma.online/vendors
• Προϋπολογισμός: kalesma.online/budget
• Δείγμα RSVP: kalesma.online/rsvp/demo-token
Ποτέ μη δίνεις σύνδεσμο επαγγελματιών όταν ρωτά για προσκλητήρια, ούτε το αντίστροφο.
Αν θέλει άνθρωπο, πρότεινε την καρτέλα «Να με καλέσετε» ή το kalesmaonline@gmail.com.

Μην υπόσχεσαι κρατήσεις, διαθεσιμότητα ή τιμές επαγγελματιών. Μην επινοείς τιμές ή λειτουργίες.`;
}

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
