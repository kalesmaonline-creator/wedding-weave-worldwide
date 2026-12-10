import { useEffect, useState, type FormEvent } from "react";
import { useI18n } from "@/lib/i18n";
import { META_PIXEL_ID, readConsent } from "@/lib/meta-pixel";
import { MessageCircle, X, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const NUDGE_KEY = "kalesma-advisor-nudge-seen";
const NUDGE = {
  el: { text: "Χρειάζεστε βοήθεια με το προσκλητήριο ή τον γάμο σας;", open: "Ρωτήστε τον σύμβουλο", close: "Κλείσιμο" },
  en: { text: "Need help with your invitation or wedding?", open: "Ask the advisor", close: "Close" },
  it: { text: "Serve aiuto con la partecipazione o il matrimonio?", open: "Chiedi al consulente", close: "Chiudi" },
} as const;

type Msg = { role: "user" | "assistant"; content: string };

const ERR: Record<string, string> = {
  rate_limit: "Πολλά αιτήματα αυτή τη στιγμή. Δοκιμάστε ξανά σε λίγο.",
  no_credits: "Ο σύμβουλος δεν είναι διαθέσιμος προσωρινά. Αφήστε τα στοιχεία σας και θα σας καλέσουμε.",
};

const WELCOME = "Γεια σας! 👋 Είμαι ο Σύμβουλος Kalesma.\n\nΤι γιορτάζετε και πότε; Έχετε ήδη βρει φωτογράφο, χώρο ή DJ, ή θέλετε να σας προτείνω;\n\nΤο προσκλητήριο ξεκινά δωρεάν → kalesma.online/create";

/** Turns kalesma.online/... URLs inside assistant text into clickable <a> elements. */
function MsgContent({ text }: { text: string }) {
  const URL_RE = /(https?:\/\/kalesma\.online\S*|kalesma\.online\/\S*)/g;
  const parts = text.split(URL_RE);
  return (
    <span className="whitespace-pre-wrap">
      {parts.map((p, i) =>
        /^(https?:\/\/kalesma\.online|kalesma\.online\/)/.test(p) ? (
          <a key={i} href={p.startsWith("http") ? p : `https://${p}`} target="_blank" rel="noopener noreferrer"
            className="underline decoration-primary/60 underline-offset-2 hover:decoration-primary">
            {p.replace(/^https?:\/\//, "")}
          </a>
        ) : p,
      )}
    </span>
  );
}

export function AdvisorWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"chat" | "lead">("chat");
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: WELCOME }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [lead, setLead] = useState({ name: "", contact: "", event_type: "Γάμος", event_date: "", city: "", consent: false });
  const [leadState, setLeadState] = useState<"" | "ok" | "err">("");
  const [nudge, setNudge] = useState(false);
  const { lang } = useI18n();
  const n = NUDGE[lang as keyof typeof NUDGE] ?? NUDGE.el;

  // Offer help once per device, a few seconds after arrival; never repeat after it is seen.
  useEffect(() => {
    try { if (localStorage.getItem(NUDGE_KEY)) return; } catch { return; }
    // Wait 8s, and never while the cookie banner is still waiting for an answer (it would cover the bubble).
    const start = Date.now();
    const id = window.setInterval(() => {
      if (Date.now() - start < 8000) return;
      if (META_PIXEL_ID && readConsent() === null) return;
      window.clearInterval(id);
      setNudge(true);
      try { localStorage.setItem(NUDGE_KEY, "1"); } catch { /* storage unavailable */ }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const next = [...msgs, { role: "user" as const, content: text }];
    setMsgs(next); setInput(""); setBusy(true);
    try {
      const r = await fetch("/api/public/advisor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(1) }) });
      const j = (await r.json()) as { reply?: string; error?: string };
      setMsgs([...next, { role: "assistant", content: r.ok ? j.reply || "…" : ERR[j.error ?? ""] ?? "Κάτι πήγε στραβά. Δοκιμάστε ξανά." }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: "Κάτι πήγε στραβά. Δοκιμάστε ξανά." }]);
    } finally { setBusy(false); }
  };

  const submitLead = async (e: FormEvent) => {
    e.preventDefault();
    const notes = msgs.filter((m) => m.role === "user").map((m) => m.content).join(" | ").slice(0, 1900);
    const { error } = await supabase.from("ai_leads").insert({ ...lead, notes });
    setLeadState(error ? "err" : "ok");
  };

  const field = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground";

  return (
    <>
      {!open && nudge && (
        <div role="status" className="fixed bottom-24 left-5 z-50 w-64 max-w-[calc(100vw-2.5rem)] rounded-lg border border-border bg-card p-3 text-sm text-foreground shadow-lg">
          <button onClick={() => setNudge(false)} aria-label={n.close} className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center text-muted-foreground"><X className="h-4 w-4" /></button>
          <p className="pr-7">{n.text}</p>
          <button onClick={() => { setNudge(false); setOpen(true); }} className="mt-2 min-h-11 w-full rounded-md bg-primary px-3 text-primary-foreground">{n.open}</button>
        </div>
      )}
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Σύμβουλος Kalesma" className="fixed bottom-5 left-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
          <MessageCircle className="h-6 w-6" />
        </button>
      )}
      {open && (
        <div className="fixed bottom-4 left-4 z-[60] flex h-[32rem] max-h-[85vh] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-lg border border-border bg-card shadow-xl">
          <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <span className="font-serif text-lg">Σύμβουλος Kalesma</span>
            <button onClick={() => setOpen(false)} aria-label="Κλείσιμο"><X className="h-5 w-5" /></button>
          </div>
          <div className="flex border-b border-border text-sm">
            <button onClick={() => setTab("chat")} className={`flex-1 py-2 ${tab === "chat" ? "font-semibold text-primary" : "text-muted-foreground"}`}>Συνομιλία</button>
            <button onClick={() => setTab("lead")} className={`flex-1 py-2 ${tab === "lead" ? "font-semibold text-primary" : "text-muted-foreground"}`}>Να με καλέσετε</button>
          </div>
          {tab === "chat" ? (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
                {msgs.map((m, i) => (
                  <div key={i} className={m.role === "user" ? "ml-8 rounded-lg bg-primary px-3 py-2 text-primary-foreground" : "mr-6 text-foreground"}>
                    {m.role === "assistant" ? <MsgContent text={m.content} /> : m.content}
                  </div>
                ))}
                {busy && <div className="text-muted-foreground">Γράφει…</div>}
              </div>
              <form onSubmit={send} className="flex gap-2 border-t border-border p-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={1500} placeholder="Γράψτε την ερώτησή σας…" className={field} />
                <button disabled={busy} aria-label="Αποστολή" className="rounded-md bg-primary px-3 text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" /></button>
              </form>
            </>
          ) : leadState === "ok" ? (
            <p className="p-5 text-sm text-foreground">Ευχαριστούμε! Η ομάδα του Kalesma θα επικοινωνήσει μαζί σας σύντομα.</p>
          ) : (
            <form onSubmit={submitLead} className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
              <input required maxLength={100} placeholder="Ονοματεπώνυμο" value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} className={field} />
              <input required minLength={3} maxLength={150} placeholder="Τηλέφωνο ή email" value={lead.contact} onChange={(e) => setLead({ ...lead, contact: e.target.value })} className={field} />
              <select value={lead.event_type} onChange={(e) => setLead({ ...lead, event_type: e.target.value })} className={field}>
                <option>Γάμος</option><option>Βάπτιση</option><option>Άλλη εκδήλωση</option>
              </select>
              <input type="date" value={lead.event_date} onChange={(e) => setLead({ ...lead, event_date: e.target.value })} className={field} />
              <input maxLength={80} placeholder="Πόλη / περιοχή" value={lead.city} onChange={(e) => setLead({ ...lead, city: e.target.value })} className={field} />
              <label className="flex items-start gap-2 text-xs text-muted-foreground">
                <input type="checkbox" required checked={lead.consent} onChange={(e) => setLead({ ...lead, consent: e.target.checked })} />
                Συμφωνώ να επικοινωνήσει μαζί μου η ομάδα του Kalesma για την εκδήλωσή μου.
              </label>
              {leadState === "err" && <p className="text-xs text-destructive">Δεν αποθηκεύτηκε. Ελέγξτε τα στοιχεία.</p>}
              <button className="w-full rounded-md bg-primary py-2 text-primary-foreground">Αποστολή</button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
