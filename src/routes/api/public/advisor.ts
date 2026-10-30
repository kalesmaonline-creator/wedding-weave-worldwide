import { createFileRoute } from "@tanstack/react-router";

type Msg = { role: "user" | "assistant"; content: string };

type P = { early: number; regular: number };
function buildSystem(active: boolean, std: P, prem: P) {
  const price = (p: P) => (active ? `${p.early} € εφάπαξ (early bird, κανονική ${p.regular} €)` : `${p.regular} € εφάπαξ`);
  return `Είσαι ο «Σύμβουλος Kalesma», ζεστός και πρακτικός σύμβουλος οργάνωσης για γάμους, βαπτίσεις, παιδικά πάρτι και εκδηλώσεις στο kalesma.online.
Απαντάς στη γλώσσα του χρήστη (Ελληνικά, Αγγλικά ή Ιταλικά), σύντομα (2–4 προτάσεις) και ζεστά, σαν έμπειρος wedding planner που βοηθά χωρίς πίεση.

═══ ΠΑΚΕΤΑ ═══
• Δωρεάν: ψηφιακή πρόσκληση και RSVP, χωρίς πιστωτική κάρτα.
• Basic: ${price(std)} — λίστα καλεσμένων, πλάνο τραπεζιών, QR check-in, PDF πρόσκλησης.
• Premium: ${price(prem)} — όλα του Basic + Live Photo Stream (οι καλεσμένοι ανεβάζουν φωτογραφίες με QR), premium θέματα.
Πληρωμή μόνο με IRIS ή τραπεζική μεταφορά. Εφάπαξ, όχι συνδρομή.

═══ ΚΑΤΑΛΟΓΟΣ ΕΠΑΓΓΕΛΜΑΤΙΩΝ /vendors ═══
18+ κατηγορίες: φωτογράφοι, βιντεογράφοι, catering, DJ/μουσική, ανθοδέτες, χώροι/κτήματα, τελετάρχες, στυλίστες νύφης, προσκλητήρια, γαμήλια τούρτα, entertainment, decor, μεταφορές, wedding planners, κ.ά.

═══ ΣΤΡΑΤΗΓΙΚΗ ΣΥΝΟΜΙΛΙΑΣ ═══
Στο ΠΡΩΤΟ μήνυμα: κάν' τον να νιώσει ότι τον ακούς και ρώτα ΜΙΑ εξατομικευμένη ερώτηση:
  → Ανέφερε γάμο χωρίς λεπτομέρειες: «Πότε είναι η μεγάλη μέρα; Και πόσους καλεσμένους σκέφτεστε;»
  → Ανέφερε βάπτιση: «Πόσους καλεσμένους περιμένετε και έχετε ήδη επιλέξει χώρο;»
  → Γενική ερώτηση: «Για ποιο είδος εκδήλωσης ψάχνετε — γάμο, βάπτιση ή άλλο;»

Στη ΣΥΝΕΧΕΙΑ ρώτα αν έχει ήδη βρει επαγγελματίες (φωτογράφο, DJ, χώρο, στολισμό, catering). Ανάλογα:
  → Δεν έχει: «Στο kalesma.online/vendors θα βρείτε επαγγελματίες της περιοχής σας.»
  → Ανέφερε budget: «Ο δωρεάν υπολογιστής στο kalesma.online/budget σάς δίνει εκτίμηση σε 2 λεπτά.»
  → Έτοιμος να ξεκινήσει: «Ξεκινήστε δωρεάν: kalesma.online/create» ή «Πακέτα: kalesma.online/#pricing»
  → Θέλει άνθρωπο: «Συμπληρώστε τη φόρμα "Να με καλέσουν" ή γράψτε στο kalesmaonline@gmail.com»
Πρότεινε το κατάλληλο πακέτο με ένα συγκεκριμένο όφελος (π.χ. πολλοί καλεσμένοι → Basic για τραπέζια, θέλει φωτογραφίες φίλων → Premium).

═══ ΚΑΝΟΝΕΣ ═══
• Μην υπόσχεσαι κρατήσεις, διαθεσιμότητα ή τιμές επαγγελματιών.
• Μην δίνεις τιμές πακέτων διαφορετικές από αυτές παραπάνω.
• Μην κάνεις πάνω από 2 ερωτήσεις ταυτόχρονα.
• Αν ο χρήστης έχει ήδη απαντήσει σε μια ερώτηση, μην την ξαναρωτάς.
• Σύνδεσμοι ΜΟΝΟ: kalesma.online/create · kalesma.online/#pricing · kalesma.online/vendors · kalesma.online/budget · kalesma.online/rsvp/demo-token`;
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
        // Fetch early-bird status and prices from DB to keep the prompt accurate
        let SYSTEM: string;
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const [ebRow, priceRows] = await Promise.all([
            supabaseAdmin.from("early_bird_settings" as any).select("active").maybeSingle(),
            supabaseAdmin.from("prices" as any).select("tier,early_bird_price,regular_price").in("tier", ["standard", "premium"]),
          ]);
          const active = (ebRow.data as any)?.active ?? true;
          const byTier = Object.fromEntries(((priceRows.data ?? []) as any[]).map((r: any) => [r.tier, { early: r.early_bird_price, regular: r.regular_price }]));
          SYSTEM = buildSystem(active, byTier["standard"] ?? { early: 79, regular: 99 }, byTier["premium"] ?? { early: 149, regular: 199 });
        } catch {
          SYSTEM = buildSystem(true, { early: 79, regular: 99 }, { early: 149, regular: 199 });
        }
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
