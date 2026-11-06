import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

type Search = { n?: string | undefined; d?: string | undefined; p?: string | undefined };

export const Route = createFileRoute("/save-the-date")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const n = s["n"], d = s["d"], p = s["p"];
    return {
      n: typeof n === "string" ? n.slice(0, 80) : undefined,
      d: typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : undefined,
      p: typeof p === "string" ? p.slice(0, 120) : undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "Save the Date με αντίστροφη μέτρηση | Kalesma" },
      { name: "description", content: "Δημιουργήστε δωρεάν Save the Date με ζωντανή αντίστροφη μέτρηση και προσθήκη στο ημερολόγιο με ένα κλικ." },
      { property: "og:title", content: "Save the Date | Kalesma" },
      { property: "og:description", content: "Κλείστε την ημερομηνία σας: αντίστροφη μέτρηση και προσθήκη στο ημερολόγιο." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SaveTheDate,
});

const fmt = (d: string) => d.replace(/-/g, "");
const nextDay = (d: string) => {
  const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + 1);
  return x.toISOString().slice(0, 10).replace(/-/g, "");
};

function SaveTheDate() {
  const { n, d, p } = Route.useSearch();
  const [form, setForm] = useState({ n: n ?? "", d: d ?? "", p: p ?? "" });
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  if (!n || !d) {
    const url = typeof window !== "undefined" && form.n && form.d
      ? `${window.location.origin}/save-the-date?${new URLSearchParams(form).toString()}` : "";
    return (
      <main className="mx-auto max-w-lg px-6 py-16">
        <h1 className="font-serif text-4xl text-center mb-2">Save the Date</h1>
        <p className="text-center text-muted-foreground mb-8">Δωρεάν · Χωρίς πιστωτική κάρτα · Έτοιμο σε 1 λεπτό</p>
        <div className="space-y-4">
          <input className="w-full rounded-md border bg-background px-4 py-3" placeholder="Ονόματα (π.χ. Μαρία & Γιώργος)" value={form.n} onChange={(e) => setForm({ ...form, n: e.target.value })} />
          <input type="date" className="w-full rounded-md border bg-background px-4 py-3" value={form.d} onChange={(e) => setForm({ ...form, d: e.target.value })} />
          <input className="w-full rounded-md border bg-background px-4 py-3" placeholder="Τόπος (π.χ. Πάτρα)" value={form.p} onChange={(e) => setForm({ ...form, p: e.target.value })} />
          {url && (
            <div className="flex flex-col gap-3 pt-2">
              <a href={url} className="rounded-md bg-primary px-4 py-3 text-center text-primary-foreground">Προεπισκόπηση</a>
              <a href={`https://wa.me/?text=${encodeURIComponent("Κρατήστε την ημερομηνία! 💍 " + url)}`} target="_blank" rel="noreferrer" className="rounded-md border px-4 py-3 text-center">Αποστολή στο WhatsApp</a>
            </div>
          )}
        </div>
      </main>
    );
  }

  const target = new Date(d + "T00:00:00").getTime();
  const diff = now === null ? 0 : Math.max(0, target - now);
  const parts = [
    [Math.floor(diff / 864e5), "Ημέρες"], [Math.floor(diff / 36e5) % 24, "Ώρες"],
    [Math.floor(diff / 6e4) % 60, "Λεπτά"], [Math.floor(diff / 1e3) % 60, "Δευτ."],
  ] as const;
  const title = `Γάμος ${n}`;
  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${fmt(d)}/${nextDay(d)}&location=${encodeURIComponent(p ?? "")}`;
  const ics = `data:text/calendar;charset=utf-8,${encodeURIComponent(
    `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART;VALUE=DATE:${fmt(d)}\nDTEND;VALUE=DATE:${nextDay(d)}\nSUMMARY:${title}\nLOCATION:${p ?? ""}\nEND:VEVENT\nEND:VCALENDAR`)}`;
  const dateLabel = new Date(d + "T12:00:00").toLocaleDateString("el-GR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <main className="mx-auto max-w-xl px-6 py-20 text-center">
      <p className="tracking-[0.3em] uppercase text-sm text-muted-foreground">Save the Date</p>
      <h1 className="font-serif text-5xl my-6 text-primary">{n}</h1>
      <p className="text-xl">{dateLabel}{p ? ` · ${p}` : ""}</p>
      <div className="grid grid-cols-4 gap-3 my-10">
        {parts.map(([v, l]) => (
          <div key={l} className="rounded-lg border bg-card py-4">
            <div className="font-serif text-3xl">{now === null ? "–" : v}</div>
            <div className="text-xs text-muted-foreground">{l}</div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <a href={gcal} target="_blank" rel="noreferrer" className="rounded-md bg-primary px-4 py-3 text-primary-foreground">Προσθήκη στο Google Calendar</a>
        <a href={ics} download="save-the-date.ics" className="rounded-md border px-4 py-3">Προσθήκη στο Apple / Outlook</a>
        <a href="/save-the-date" className="text-sm text-muted-foreground underline mt-4">Φτιάξτε το δικό σας δωρεάν Save the Date</a>
      </div>
    </main>
  );
}
