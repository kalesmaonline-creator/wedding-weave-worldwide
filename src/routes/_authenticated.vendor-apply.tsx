import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { getMyApplications, submitVendorApplication } from "@/lib/admin.functions";
import { useI18n } from "@/lib/i18n";

const myApplicationsOptions = queryOptions({
  queryKey: ["my-applications"],
  queryFn: () => getMyApplications({ data: { scope: "mine" } }),
});

export const Route = createFileRoute("/_authenticated/vendor-apply")({
  head: () => ({
    meta: [
      { title: "Join as a professional — Kalesma" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(myApplicationsOptions),
  component: VendorApplyPage,
});

function VendorApplyPage() {
  const { t } = useI18n();
  const c = t.vendorApply;
  const { data: applications } = useSuspenseQuery(myApplicationsOptions);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    businessName: "",
    category: "0",
    city: "",
    description: "",
    phone: "",
    email: "",
    website: "",
    priceFrom: "",
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      await submitVendorApplication({
        data: {
          businessName: form.businessName,
          category: form.category,
          city: form.city,
          description: form.description,
          phone: form.phone || undefined,
          email: form.email || undefined,
          website: form.website || undefined,
          priceFrom: form.priceFrom === "" ? undefined : Number(form.priceFrom),
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["my-applications"] });
      setMessage(c.submitted);
      setForm({ ...form, businessName: "", city: "", description: "", phone: "", email: "", website: "", priceFrom: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.admin.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Kalesma</p>
        <h1 className="mt-3 font-serif text-4xl text-[var(--navy)]">{c.title}</h1>
        <p className="mt-2 text-[var(--muted-foreground)]">{c.sub}</p>

        {message && (
          <p className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--secondary)] px-4 py-3 text-sm text-[var(--secondary-foreground)]">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--secondary)] px-4 py-3 text-sm text-[var(--secondary-foreground)]">
            {error}
          </p>
        )}

        <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.business}</span>
            <input required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.city}</span>
            <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.category ?? t.admin.category}</span>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
              {t.vendors.cats.map((cat, i) => (
                <option key={cat} value={String(i)}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.priceFrom}</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.priceFrom}
              onChange={(e) => setForm({ ...form, priceFrom: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.description}</span>
            <textarea
              required
              minLength={20}
              rows={5}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.phone}</span>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.email}</span>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{c.website}</span>
            <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className={inputClass} />
          </label>
          <p className="text-xs text-[var(--muted-foreground)] sm:col-span-2">{c.privacy}</p>
          <button
            disabled={busy}
            className="justify-self-start rounded-full bg-[var(--gold)] px-6 py-2.5 text-sm text-[var(--gold-foreground)] disabled:opacity-60"
          >
            {c.submit}
          </button>
        </form>

        <h2 className="mt-12 font-serif text-2xl text-[var(--navy)]">{c.statusTitle}</h2>
        {applications.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--muted-foreground)]">{c.statusNone}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {applications.map((a) => (
              <li key={a.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm text-[var(--navy)]">
                    {a.business_name} · {a.city}
                  </p>
                  <p className="text-xs uppercase tracking-[0.15em] text-[var(--gold)]">
                    {a.status === "approved" ? t.admin.approved : a.status === "rejected" ? t.admin.rejected : t.admin.pending}
                  </p>
                </div>
                {a.review_note && <p className="mt-1 text-sm text-[var(--muted-foreground)]">{a.review_note}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
}

const inputClass =
  "w-full rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]";
