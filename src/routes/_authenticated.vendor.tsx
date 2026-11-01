import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { directoryCopy } from "@/lib/vendors";
import { getVendorPortal, saveVendorProfile, type VendorInquiryRow } from "@/lib/vendor.functions";
import { useI18n } from "@/lib/i18n";
import { VendorMediaEditor } from "@/components/VendorMediaEditor";
import VendorCategoryCheckboxes from "@/components/VendorCategoryCheckboxes";

export const Route = createFileRoute("/_authenticated/vendor")({
  head: () => ({
    meta: [
      { title: "Vendor Portal — Kalesma" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: VendorPortalPage,
});

const inputClass =
  "w-full rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]";

function statusLabel(v: VendorInquiryRow["status"], t: ReturnType<typeof useI18n>["t"]) {
  const p = t.vendorPortal;
  return v === "answered" ? p.stAnswered : v === "accepted" ? p.stAccepted : v === "declined" ? p.stDeclined : v === "closed" ? p.stClosed : p.stSent;
}

function VendorPortalPage() {
  const { t, lang } = useI18n();
  const p = t.vendorPortal;
  const kindLabel = (kind: "quote" | "booking") => (kind === "booking" ? directoryCopy[lang].booking : directoryCopy[lang].quote);
  const qc = useQueryClient();
  const portalFn = useServerFn(getVendorPortal);
  const saveFn = useServerFn(saveVendorProfile);
  const q = useQuery({ queryKey: ["vendor-portal"], queryFn: () => portalFn(), retry: false });
  const profile = q.data?.profile ?? null;
  const approved = profile?.approved === true;

  const [form, setForm] = useState({
    businessName: "", category: "", city: "", description: "",
    website: "", socialUrl: "", priceFrom: "", packages: "", portfolioUrl: "",
  });
  const [categories, setCategories] = useState<string[]>([]);
  useEffect(() => {
    if (!profile) return;
    const cat = profile.category ?? "";
    setForm({
      businessName: profile.business_name ?? "",
      category: cat,
      city: profile.city ?? "",
      description: profile.description ?? "",
      website: profile.website ?? "", socialUrl: profile.social_url ?? "",
      priceFrom: profile.price_from === null || profile.price_from === undefined ? "" : String(profile.price_from),
      packages: profile.packages ?? "",
      portfolioUrl: profile.portfolio_url ?? "",
    });
    // Initialise multi-categories from profile (categories[] or fallback to legacy category)
    const cats = (profile as Record<string, unknown>)["categories"] as string[] | undefined;
    setCategories(cats?.length ? cats : cat ? [cat] : []);
  }, [profile]);

  const save = useMutation({
    mutationFn: () =>
      saveFn({
        data: {
          businessName: form.businessName,
          category: categories[0] ?? form.category,
          categories,
          city: form.city,
          description: form.description, website: form.website || undefined, socialUrl: form.socialUrl || undefined,
          priceFrom: form.priceFrom === "" ? null : Number(form.priceFrom),
          packages: form.packages || undefined, portfolioUrl: form.portfolioUrl || undefined,
        },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vendor-portal"] }),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate();
  };

  const latestApp = q.data?.applications?.[0];

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Kalesma</p>
        <h1 className="mt-3 font-serif text-4xl text-[var(--navy)]">{p.title}</h1>
        <p className="mt-2 text-[var(--muted-foreground)]">{p.sub}</p>

        {q.isError && <p className="mt-6 text-sm text-destructive">{t.admin.error}</p>}

        {/* Status when not yet approved */}
        {!approved && !q.isError && (
          <div className="mt-8 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-6">
            {(q.data?.applications?.length ?? 0) === 0 ? (
              <>
                <p className="text-sm text-[var(--muted-foreground)]">{p.statusNone}</p>
                <Link to="/vendor-apply" className="mt-4 inline-block rounded-full bg-[var(--gold)] px-6 py-2.5 text-sm text-[var(--gold-foreground)]">
                  {p.applyCta}
                </Link>
              </>
            ) : latestApp?.status === "approved" && !profile ? (
              <p className="text-sm text-[var(--muted-foreground)]">{p.pending}</p>
            ) : latestApp?.status === "rejected" ? (
              <>
                <p className="text-sm text-[var(--muted-foreground)]">{p.rejected}</p>
                {latestApp.review_note && <p className="mt-2 text-sm text-[var(--muted-foreground)]">{p.reviewNote}: {latestApp.review_note}</p>}
                <Link to="/vendor-apply" className="mt-4 inline-block rounded-full bg-[var(--gold)] px-6 py-2.5 text-sm text-[var(--gold-foreground)]">
                  {p.applyCta}
                </Link>
              </>
            ) : (
              <>
                <p className="text-sm text-[var(--muted-foreground)]">{p.pending}</p>
                {latestApp?.review_note && <p className="mt-2 text-sm text-[var(--muted-foreground)]">{p.reviewNote}: {latestApp.review_note}</p>}
              </>
            )}
          </div>
        )}

        {/* Public profile editor */}
        {approved && profile && (
          <>
            <form onSubmit={submit} className="mt-8 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-6">
              <h2 className="font-serif text-2xl text-[var(--navy)]">{p.profileTitle}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{p.business}</span>
                  <input required value={form.businessName} maxLength={120} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{p.city}</span>
                  <input value={form.city} maxLength={80} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} />
                </label>
                <div className="block sm:col-span-2">
                  <span className="mb-2 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{t.admin.category}</span>
                  <VendorCategoryCheckboxes
                    value={categories}
                    onChange={setCategories}
                    idPrefix="vp-cat"
                  />
                </div>
                <label className="block">
                  <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{p.priceFrom}</span>
                  <input type="number" min="0" step="0.01" value={form.priceFrom} onChange={(e) => setForm({ ...form, priceFrom: e.target.value })} className={inputClass} />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{p.description}</span>
                  <textarea required minLength={20} rows={4} maxLength={2000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{p.packages}</span>
                  <textarea rows={3} maxLength={1000} placeholder={p.packagesPh} value={form.packages} onChange={(e) => setForm({ ...form, packages: e.target.value })} className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{p.portfolio}</span>
                  <input value={form.portfolioUrl} maxLength={300} placeholder="https://…" onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })} className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{p.website}</span>
                  <input value={form.website} maxLength={200} placeholder="https://…" onChange={(e) => setForm({ ...form, website: e.target.value })} className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">Instagram / Facebook / TikTok</span>
                  <input value={form.socialUrl} maxLength={300} placeholder="https://instagram.com/…" onChange={(e) => setForm({ ...form, socialUrl: e.target.value })} className={inputClass} />
                </label>
              </div>
              <button type="submit" disabled={save.isPending} className="mt-5 rounded-full bg-[var(--gold)] px-6 py-2.5 text-sm text-[var(--gold-foreground)] disabled:opacity-60">
                {save.isSuccess ? t.auth.saved : p.save}
              </button>
              {save.isError && <p className="mt-3 text-sm text-destructive">{t.admin.error}</p>}
              <p className="mt-4 text-xs text-[var(--muted-foreground)]">{t.vendorApply.privacy}</p>
            </form>

            <VendorMediaEditor
              userId={profile.user_id}
              logoPath={profile.logo_path ?? null}
              photoPaths={profile.photo_paths ?? []}
              approved={profile.media_approved === true}
              onSaved={() => void qc.invalidateQueries({ queryKey: ["vendor-portal"] })}
            />

            {/* Inquiries — couple contacts stay hidden until a confirmed booking */}
            <h2 className="mt-12 font-serif text-2xl text-[var(--navy)]">{p.inquiriesTitle}</h2>
            <p className="mt-2 text-xs text-[var(--muted-foreground)]">{p.noContacts}</p>
            {(q.data?.inquiries?.length ?? 0) === 0 ? (
              <p className="mt-3 text-sm text-[var(--muted-foreground)]">{p.inquiriesNone}</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {q.data!.inquiries.map((r: VendorInquiryRow) => (
                  <li key={r.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] px-4 py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-[var(--navy)]">
                        {kindLabel(r.kind)}
                        {" · "}
                        {r.event_date ?? "—"}
                        {r.guests ? ` · ${r.guests} ${p.reqGuests.toLowerCase()}` : ""}
                      </p>
                      <span className="text-xs uppercase tracking-[0.15em] text-[var(--gold)]">{statusLabel(r.status, t)}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm text-[var(--foreground)]">{r.message}</p>
                    {r.reply && (
                      <p className="mt-2 border-t border-[var(--border)] pt-2 text-sm text-[var(--muted-foreground)]">
                        {p.reply}: {r.reply}
                        {r.offer_amount !== null ? ` · ${p.reqOffer}: ${r.offer_amount}€` : ""}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}

