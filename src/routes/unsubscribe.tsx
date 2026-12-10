import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { PageShell } from "@/components/site";
import { useI18n, type Lang } from "@/lib/i18n";
import { unsubscribeMarketing } from "@/lib/referral.functions";

const C: Record<Lang, Record<"title" | "body" | "btn" | "done" | "bad", string>> = {
  el: { title: "Διαγραφή από τις ενημερώσεις", body: "Πατήστε το κουμπί για να σταματήσετε να λαμβάνετε προσφορές και ενημερώσεις από το Kalesma. Τα μηνύματα για τον λογαριασμό και τις παραγγελίες σας συνεχίζονται κανονικά.", btn: "Διαγραφή", done: "Έγινε. Δεν θα λαμβάνετε πλέον εμπορικά μηνύματα.", bad: "Ο σύνδεσμος δεν είναι έγκυρος. Γράψτε μας στο kalesmaonline@gmail.com." },
  en: { title: "Unsubscribe from updates", body: "Press the button to stop receiving offers and updates from Kalesma. Messages about your account and orders continue as usual.", btn: "Unsubscribe", done: "Done. You will no longer receive marketing messages.", bad: "This link is not valid. Write to us at kalesmaonline@gmail.com." },
  it: { title: "Annulla l'iscrizione", body: "Premi il pulsante per non ricevere più offerte e aggiornamenti da Kalesma. I messaggi su account e ordini continuano normalmente.", btn: "Annulla iscrizione", done: "Fatto. Non riceverai più messaggi commerciali.", bad: "Il link non è valido. Scrivici a kalesmaonline@gmail.com." },
};

export const Route = createFileRoute("/unsubscribe")({
  validateSearch: (s: Record<string, unknown>): { t?: string } => (typeof s["t"] === "string" ? { t: s["t"] } : {}),
  head: () => ({
    meta: [
      { title: "Διαγραφή από ενημερώσεις — Kalesma" },
      { name: "description", content: "Ανάκληση συγκατάθεσης για προσφορές και ενημερώσεις του Kalesma." },
      { property: "og:title", content: "Διαγραφή από ενημερώσεις — Kalesma" },
      { property: "og:description", content: "Διαχείριση ενημερώσεων του Kalesma." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  server: { handlers: {
    POST: async ({ request }) => {
      const token = new URL(request.url).searchParams.get("t") ?? "";
      const parsed = z.string().uuid().safeParse(token);
      if (!parsed.success) return new Response(null, { status: 400, headers: { "Cache-Control": "no-store" } });
      const text = await request.text();
      if (text !== "List-Unsubscribe=One-Click") return new Response(null, { status: 400 });
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { unsubscribeOutreach } = await import("@/lib/outreach.server");
      await unsubscribeOutreach(supabaseAdmin, parsed.data);
      return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    },
  } },
  component: UnsubscribePage,
});

function UnsubscribePage() {
  const { lang } = useI18n();
  const c = C[lang];
  const token = Route.useSearch().t ?? "";
  const run = useServerFn(unsubscribeMarketing);
  const [state, setState] = useState<"" | "busy" | "done" | "bad">(/^[0-9a-f]{32}$/.test(token) || z.string().uuid().safeParse(token).success ? "" : "bad");
  const unsubscribe = useMutation({ mutationFn: () => run({ data: { token } }), onMutate: () => setState("busy"), onSuccess: (r) => setState(r.ok ? "done" : "bad"), onError: () => setState("bad") });
  // A button, not an automatic request, so link scanners in mail clients cannot unsubscribe people by accident.
  return (
    <PageShell>
      <section className="mx-auto max-w-lg px-6 py-20 text-center">
        <h1 className="font-display text-4xl text-foreground">{c.title}</h1>
        {state === "done" ? <p role="status" className="mt-6 text-foreground">{c.done}</p>
          : state === "bad" ? <p role="alert" className="mt-6 text-destructive">{c.bad}</p>
            : (<>
              <p className="mt-6 text-muted-foreground">{c.body}</p>
              <button type="button" disabled={state === "busy"} className="btn-gold mt-8 px-8 py-3 disabled:opacity-60"
                onClick={() => unsubscribe.mutate()}>{c.btn}</button>
            </>)}
        <p className="mt-10 text-sm"><Link to="/privacy" className="text-gold underline">Απόρρητο / Privacy</Link></p>
      </section>
    </PageShell>
  );
}
