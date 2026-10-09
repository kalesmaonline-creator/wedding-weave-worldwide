import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";

export function LegalPage({ kind }: { kind: "terms" | "privacy" | "refund" }) {
  const { t } = useI18n();
  const title = kind === "terms" ? t.legal.termsTitle : kind === "refund" ? t.legal.refundTitle : t.legal.privacyTitle;
  const paras = kind === "terms" ? t.legal.terms : kind === "refund" ? t.legal.refund : t.legal.privacy;
  return (
    <PageShell>
      <article className="mx-auto max-w-2xl px-6 py-20">
        <h1 className="font-display text-5xl text-foreground">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.legal.updated}</p>
        <ol className="mt-10 space-y-5 text-foreground">
          {paras.map((p, i) => (
            <li key={i} className="flex gap-4"><span className="font-display text-xl text-gold">{i + 1}.</span><p>{p}</p></li>
          ))}
        </ol>
      </article>
    </PageShell>
  );
}
