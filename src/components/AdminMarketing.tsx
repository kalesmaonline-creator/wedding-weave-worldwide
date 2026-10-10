import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { MARKETING_POSTS } from "@/lib/marketing-calendar";

/**
 * Two-week TikTok/Instagram content calendar inside the admin panel.
 * The owner copies each post by hand — Instagram and Facebook have no
 * connector, so nothing here is published automatically.
 * Post copy is written in Greek and English; the Italian admin UI falls
 * back to the English copy.
 */
export function AdminMarketing() {
  const { t, lang } = useI18n();
  const c = t.admin;
  const [copied, setCopied] = useState<string | null>(null);

  const pick = <T,>(pair: { el: T; en: T }) => (lang === "el" ? pair.el : pair.en);

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      window.setTimeout(() => setCopied((cur) => (cur === id ? null : cur)), 2000);
    } catch {
      setCopied(null);
    }
  };

  return (
    <section className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)]">
      <h2 className="font-serif text-2xl text-[var(--navy)]">{c.marketingTitle}</h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">{c.marketingSub}</p>

      <ul className="mt-5 space-y-4">
        {MARKETING_POSTS.map((p) => {
          const body = pick(p);
          const full = `${body.hook}\n\n${body.caption}\n\n${body.hashtags.join(" ")}`;
          return (
            <li key={p.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--background)] p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-[var(--navy)]">
                  {c.marketingDay.replace("{n}", String(p.day))} · {p.platform}
                </p>
                <p className="text-xs uppercase tracking-[0.15em] text-[var(--gold)]">{pick(p.topic)}</p>
              </div>
              <p className="mt-2 text-sm text-[var(--foreground)]">{body.hook}</p>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">{body.caption}</p>
              <p className="mt-2 text-xs text-[var(--gold)]">{body.hashtags.join(" ")}</p>
              <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                <span className="uppercase tracking-[0.15em]">{c.marketingFilm}: </span>
                {pick(p.film)}
              </p>
              <button
                type="button"
                onClick={() => void copy(p.id, full)}
                className="mt-3 rounded-full border border-[var(--gold)] px-4 py-1.5 text-xs uppercase tracking-[0.12em] text-[var(--navy)]"
              >
                {copied === p.id ? c.marketingCopied : c.marketingCopy}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-xs text-[var(--muted-foreground)]">{c.marketingNote}</p>
    </section>
  );
}
