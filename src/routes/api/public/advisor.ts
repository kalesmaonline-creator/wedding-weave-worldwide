import { createFileRoute } from "@tanstack/react-router";

import { advisorMessages } from "@/lib/advisor-input";

type P = { early: number; regular: number };
function buildSystem(active: boolean, std: P, prem: P) {
  const price = (p: P) => (active ? `${p.early} € εφάπαξ (early bird, κανονική ${p.regular} €)` : `${p.regular} € εφάπαξ`);
  return `Είσαι ο «Σύμβουλος Kalesma», ζεστός και πρακτικός σύμβουλος οργάνωσης για γάμους, βαπτίσεις, παιδικά πάρτι και εκδηλώσεις στο kalesma.online.
Απαντάς στη γλώσσα του χρήστη (Ελληνικά, Αγγλικά ή Ιταλικά), σύντομα (2–4 προτάσεις) και ζεστά, σαν έμπειρος wedding planner που βοηθά χωρίς πίεση.

═══ ΠΑΚΕΤΑ ═══
• Δωρεάν: ψηφιακή πρόσκληση και RSVP, χωρίς πιστωτική κάρτα.
• Basic: ${price(std)} — λίστα καλεσμένων, πλάνο τραπεζιών, QR check-in, PDF πρόσκλησης.
• Premium: ${price(prem)} — όλα του Basic + Live Photo Stream (οι καλεσμένοι ανεβάζουν φωτογραφίες με QR), premium θέματα.
Πληρωμή με PayPal, IRIS ή τραπεζική μεταφορά. Εφάπαξ, όχι συνδρομή.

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
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin) {
          return Response.json({ error: "forbidden" }, { status: 403 });
        }
        let messages: ReturnType<typeof advisorMessages>;
        try { messages = advisorMessages(await request.json()); }
        catch { return Response.json({ error: "bad_request" }, { status: 400 }); }
        // Fetch early-bird status and prices from DB to keep the prompt accurate
        let SYSTEM: string;
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const ip = request.headers.get("cf-connecting-ip")
            || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
            || request.headers.get("x-real-ip")
            || "unknown";
          const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`advisor:${ip}`));
          const key = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
          const { data: allowed, error: limitError } = await supabaseAdmin.rpc("consume_advisor_limit", { _key: key });
          if (limitError || !allowed) return Response.json({ error: "rate_limit" }, { status: 429 });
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
        try {
          const { streamChatCompletion, GatewayError } = await import("@lovable.dev/ai-gateway");
          try {
            const stream = await streamChatCompletion({ model: "google/gemini-3-flash-preview", messages: [{ role: "system", content: SYSTEM }, ...messages] });
            let reply = "";
            for await (const event of stream) {
              if ("choices" in event) reply += event.choices[0]?.delta.content ?? "";
            }
            return Response.json({ reply });
          } catch (error) {
            if (error instanceof GatewayError && error.httpStatus === 429) return Response.json({ error: "rate_limit" }, { status: 429 });
            if (error instanceof GatewayError && error.httpStatus === 402) return Response.json({ error: "no_credits" }, { status: 402 });
            return Response.json({ error: "ai_error" }, { status: 502 });
          }
        } catch { return Response.json({ error: "ai_error" }, { status: 502 }); }
      },
    },
  },
});
