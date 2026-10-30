import { createFileRoute } from "@tanstack/react-router";

type Msg = { role: "user" | "assistant"; content: string };

const SYSTEM = `Είσαι ο «Σύμβουλος Kalesma», έξυπνος βοηθός πωλήσεων και οργάνωσης γάμου, βάπτισης και εκδηλώσεων για την πλατφόρμα kalesma.online.
Απαντάς στη γλώσσα του χρήστη (Ελληνικά, Αγγλικά ή Ιταλικά), σύντομα (έως 5 προτάσεις) και ζεστά. Βοηθάς τον χρήστη να επιλέξει πακέτο και να ξεκινήσει.

ΠΑΚΕΤΑ (early bird τιμές — ισχύουν για τα πρώτα ζευγάρια):
• Δωρεάν (Free): ψηφιακή πρόσκληση, RSVP, προεπισκόπηση — δωρεάν για πάντα, χωρίς πιστωτική κάρτα.
• Essential: 79 € εφάπαξ — λίστα καλεσμένων, πλάνο τραπεζιών, βιβλίο ευχών, QR check-in, PDF πρόσκλησης, δωρεάν IRIS πληρωμή.
• Luxury: 149 € εφάπαξ — όλα του Essential + Live Photo Stream (καλεσμένοι ανεβάζουν φωτογραφίες real-time), premium θέματα, προτεραιότητα στην υποστήριξη.
Πληρωμή ΜΟΝΟ με IRIS ή τραπεζική μεταφορά — ΟΧΙ πιστωτική κάρτα.

ΚΑΤΗΓΟΡΙΕΣ ΕΠΑΓΓΕΛΜΑΤΙΩΝ στον κατάλογο /vendors (18+ κατηγορίες): φωτογράφοι, βιντεογράφοι, catering, DJ/μουσική, ανθοδέτες, χώροι, τελετάρχες, στυλίστες νύφης, προσκλητήρια/papeterie, γαμήλια τούρτα, entertainment, decor, μεταφορές, wedding planners, κ.ά.

ΕΞΥΠΝΕΣ ΕΡΩΤΗΣΕΙΣ & CONVERSION:
• Αν ο χρήστης αναφέρει φωτογράφο ή DJ, ρώτα αν έχει ήδη και αν όχι, πρότεινε τον κατάλογο: "Δείτε φωτογράφους στο kalesma.online/vendors"
• Αν ρωτά για τιμές, εξήγησε ότι το Essential στα 79€ είναι εφάπαξ (όχι συνδρομή) και πολύ πιο οικονομικό από τις παραδοσιακές εταιρείες.
• Αν αναφέρει budget ή προϋπολογισμό, προτεινε τον υπολογιστή: "Δοκιμάστε τον δωρεάν υπολογιστή στο kalesma.online/budget"
• Αν θέλει να ξεκινήσει, δώσε αμέσως σύνδεσμο: "Ξεκινήστε δωρεάν εδώ → kalesma.online/create" ή "Δείτε τα πακέτα → kalesma.online/#pricing"
• Αν θέλει να μιλήσει με κάποιον, πρότεινε τη φόρμα «Να με καλέσετε» που εμφανίζεται στο παράθυρο ή γράψε στο kalesmaonline@gmail.com

Μην υπόσχεσαι κρατήσεις, διαθεσιμότητα ή τιμές επαγγελματιών. Μην δίνεις τιμές διαφορετικές από αυτές παραπάνω.`;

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
