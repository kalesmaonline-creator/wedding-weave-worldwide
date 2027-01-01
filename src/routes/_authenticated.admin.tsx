import { AdminPrintables } from "@/components/AdminPrintables";
import { AdminLeads } from "@/components/AdminLeads";
import { AdminOutreach } from "@/components/AdminOutreach";
import { OutreachEmailControl } from "@/components/OutreachEmailControl";
import { productLabel } from "@/lib/addons";
import { AdminQuotes } from "@/components/AdminQuotes";
import { AdminMarketing } from "@/components/AdminMarketing";
import { AdminPartners } from "@/components/AdminPartners";
import { AdminPartnerOrders } from "@/components/AdminPartnerOrders";
import { AdminReviews } from "@/components/AdminReviews";
import { AdminUnpaid } from "@/components/AdminUnpaid";
import { AdminVendorPro } from "@/components/AdminVendorPro";
import { AdminVendorMedia } from "@/components/AdminVendorMedia";
import { AdminVendorReminder } from "@/components/AdminVendorReminder";
import { AdminVendorSuspend } from "@/components/AdminVendorSuspend";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { PageShell } from "@/components/site";
import { directoryCopy } from "@/lib/vendors";

import {
  getAdminOverview,
  recordBooking,
  recordPurchase,
  confirmPurchase,
  rejectPurchase,
  reviewVendorApplication,
  setBookingStatus,
  updatePricingConfig,
} from "@/lib/admin.functions";
import { displayPrice, money } from "@/lib/commission";
import { useI18n } from "@/lib/i18n";

const adminOverviewOptions = queryOptions({
  queryKey: ["admin-overview"],
  queryFn: () => getAdminOverview({ data: { scope: "overview" } }),
});

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Panel — Kalesma" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminOverviewOptions),
  component: AdminPage,
});

function AdminPage() {
  const { t, lang } = useI18n();
  const c = t.admin;
  const { data } = useSuspenseQuery(adminOverviewOptions);
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [booking, setBooking] = useState({
    coupleLabel: "",
    vendorName: "",
    category: t.vendors.cats[0] ?? "",
    eventDate: "",
    grossAmount: "",
    note: "",
  });
  const [payment, setPayment] = useState({ plan: "standard", amount: "" });
  const [cfg, setCfg] = useState(() => {
    const p = data.pricing;
    return {
      limit: String(p?.early_bird_limit ?? data.earlyBird.limit),
      standardEarly: String(p?.standard_early ?? ""),
      standardRegular: String(p?.standard_regular ?? ""),
      premiumEarly: String(p?.premium_early ?? ""),
      premiumRegular: String(p?.premium_regular ?? ""),
      offerMode: (p?.offer_mode ?? "auto") as "auto" | "force_early" | "force_regular",
    };
  });

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      await queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : c.error);
    } finally {
      setBusy(false);
    }
  };

  const earlyActive = data.earlyBird.remaining > 0;
  const prices = data.pricing
    ? {
        standard: displayPrice(
          { standard: { early: data.pricing.standard_early, regular: data.pricing.standard_regular }, premium: { early: data.pricing.premium_early, regular: data.pricing.premium_regular } },
          "standard",
          earlyActive,
        ),
        premium: displayPrice(
          { standard: { early: data.pricing.standard_early, regular: data.pricing.standard_regular }, premium: { early: data.pricing.premium_early, regular: data.pricing.premium_regular } },
          "premium",
          earlyActive,
        ),
      }
    : { standard: 0, premium: 0 };
  const pending = data.applications.filter((a) => a.status === "pending");
  const decided = data.applications.filter((a) => a.status !== "pending");
  const outstanding = data.totals.commission - data.totals.collected;
  const owedByVendor = Object.entries(
    data.bookings
      .filter((b) => b.status !== "paid" && b.status !== "cancelled")
      .reduce<Record<string, number>>((acc, b) => {
        acc[b.vendor_name] = (acc[b.vendor_name] ?? 0) + Number(b.commission_amount);
        return acc;
      }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const addBooking = (e: FormEvent) => {
    e.preventDefault();
    void run(() =>
      recordBooking({
        data: {
          coupleLabel: booking.coupleLabel,
          vendorName: booking.vendorName,
          category: booking.category,
          eventDate: booking.eventDate,
          grossAmount: Number(booking.grossAmount),
          note: booking.note,
        },
      }),
    ).then(() =>
      setBooking({ coupleLabel: "", vendorName: "", category: booking.category, eventDate: "", grossAmount: "", note: "" }),
    );
  };

  const addPayment = (e: FormEvent) => {
    e.preventDefault();
    void run(() =>
      recordPurchase({
        data: { plan: payment.plan === "premium" ? "premium" : "standard", amount: Number(payment.amount) },
      }),
    ).then(() => setPayment({ plan: payment.plan, amount: "" }));
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Kalesma</p>
        <h1 className="mt-3 font-serif text-4xl text-[var(--navy)]">{c.title}</h1>
        <p className="mt-2 max-w-2xl text-[var(--muted-foreground)]">{c.sub}</p>
        <Link to="/admin/sales-manager" className="mt-5 inline-flex items-center rounded-[var(--radius)] border border-[var(--gold)] px-4 py-2 text-sm font-medium text-[var(--navy)] hover:bg-[var(--secondary)]">
          AI Sales Manager
        </Link>

        {error && (
          <p className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--secondary)] px-4 py-3 text-sm text-[var(--secondary-foreground)]">
            {error}
          </p>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat label={c.counterTitle.replace("{limit}", String(data.earlyBird.limit))} value={`${data.earlyBird.remaining} / ${data.earlyBird.limit}`} hint={c.placesLeft} />
          <Stat label={c.total} value={money(data.totals.gross)} hint={c.bookingValue} />
          <Stat label={c.commission} value={money(data.totals.commission)} hint={`${c.outstanding}: ${money(outstanding)}`} />
        </div>
        <p className="mt-3 text-sm text-[var(--muted-foreground)]">
          {data.earlyBird.remaining > 0 ? c.earlyActive : c.regularActive} · {c.paidSignups}: {data.earlyBird.taken} · Standard{" "}
          {money(prices.standard)}, Premium {money(prices.premium)}
        </p>

        <Card title={c.pricingTitle} hint={c.pricingHint}>
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <p>{c.redeemed}: <strong>{data.earlyBird.taken}</strong></p>
            <p>{c.pendingSpots}: <strong>{data.purchases.filter((p) => p.status === "pending").length}</strong></p>
            <p>{c.availableSpots}: <strong>{data.earlyBird.remaining}</strong></p>
          </div>
          <form
            className="mt-4 grid gap-3 sm:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              void run(() =>
                updatePricingConfig({
                  data: {
                    limit: Number(cfg.limit),
                    standardEarly: Number(cfg.standardEarly),
                    standardRegular: Number(cfg.standardRegular),
                    premiumEarly: Number(cfg.premiumEarly),
                    premiumRegular: Number(cfg.premiumRegular),
                    offerMode: cfg.offerMode,
                  },
                }),
              );
            }}
          >
            <label className="text-sm">{c.limitLabel}
              <input className="mt-1 w-full rounded-[var(--radius)] border border-[var(--input)] bg-transparent px-3 py-2" type="number" min={0} value={cfg.limit} onChange={(e) => setCfg({ ...cfg, limit: e.target.value })} />
            </label>
            <label className="text-sm">Basic {c.priceEarly}
              <input className="mt-1 w-full rounded-[var(--radius)] border border-[var(--input)] bg-transparent px-3 py-2" type="number" min={0} step="0.01" value={cfg.standardEarly} onChange={(e) => setCfg({ ...cfg, standardEarly: e.target.value })} />
            </label>
            <label className="text-sm">Basic {c.priceRegular}
              <input className="mt-1 w-full rounded-[var(--radius)] border border-[var(--input)] bg-transparent px-3 py-2" type="number" min={0} step="0.01" value={cfg.standardRegular} onChange={(e) => setCfg({ ...cfg, standardRegular: e.target.value })} />
            </label>
            <label className="text-sm">Premium {c.priceEarly}
              <input className="mt-1 w-full rounded-[var(--radius)] border border-[var(--input)] bg-transparent px-3 py-2" type="number" min={0} step="0.01" value={cfg.premiumEarly} onChange={(e) => setCfg({ ...cfg, premiumEarly: e.target.value })} />
            </label>
            <label className="text-sm">Premium {c.priceRegular}
              <input className="mt-1 w-full rounded-[var(--radius)] border border-[var(--input)] bg-transparent px-3 py-2" type="number" min={0} step="0.01" value={cfg.premiumRegular} onChange={(e) => setCfg({ ...cfg, premiumRegular: e.target.value })} />
            </label>
            <label className="text-sm">{c.offerMode}
              <select className="mt-1 w-full rounded-[var(--radius)] border border-[var(--input)] bg-transparent px-3 py-2" value={cfg.offerMode} onChange={(e) => setCfg({ ...cfg, offerMode: e.target.value as typeof cfg.offerMode })}>
                <option value="auto">{c.modeAuto}</option>
                <option value="force_early">{c.modeForceEarly}</option>
                <option value="force_regular">{c.modeForceRegular}</option>
              </select>
            </label>
            <div className="sm:col-span-3">
              <button type="submit" disabled={busy} className="rounded-[var(--radius)] border border-[var(--gold)] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[var(--navy)] disabled:opacity-50">{c.savePricing}</button>
            </div>
          </form>
        </Card>

        <Card title={c.applicationsTitle} hint={t.vendorApply.privacy}>
          {data.applications.length === 0 && <p className="text-sm text-[var(--muted-foreground)]">{c.applicationsNone}</p>}
          <ul className="space-y-3">
            {pending.map((a) => (
              <li key={a.id} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--background)] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium text-[var(--navy)]">{a.business_name}</p>
                  <p className="text-xs uppercase tracking-[0.15em] text-[var(--gold)]">{a.category}</p>
                </div>
                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  {a.city} · {a.description}
                </p>
                <p className="mt-2 break-all text-sm text-muted-foreground">{[a.email, a.phone, a.instagram].filter(Boolean).join(" · ")}</p>
                {!a.user_id && <p className="mt-1 text-xs text-muted-foreground">{t.vendorApply.unlinked}</p>}
                <div className="mt-2"><OutreachEmailControl type="b2b" sourceId={a.id} /></div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <input
                    value={notes[a.id] ?? ""}
                    onChange={(e) => setNotes((n) => ({ ...n, [a.id]: e.target.value }))}
                    placeholder={c.notePlaceholder}
                    className="min-w-0 flex-1 rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm"
                  />
                  <button
                    disabled={busy}
                    onClick={() => void run(() => reviewVendorApplication({ data: { id: a.id, status: "approved", note: notes[a.id] } }))}
                    className="rounded-full bg-[var(--navy)] px-4 py-2 text-sm text-[var(--navy-foreground)] disabled:opacity-60"
                  >
                    {c.approve}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => void run(() => reviewVendorApplication({ data: { id: a.id, status: "rejected", note: notes[a.id] } }))}
                    className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--foreground)] disabled:opacity-60"
                  >
                    {c.reject}
                  </button>
                </div>
              </li>
            ))}
            {decided.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 rounded-[var(--radius)] border border-[var(--border)] px-4 py-3">
                <span className="text-sm text-[var(--navy)]">
                  {a.business_name} · {a.city}
                </span>
                <span className="text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">
                  {a.status === "approved" ? c.approved : c.rejected}
                  {a.review_note ? ` — ${a.review_note}` : ""}
                </span>
                <OutreachEmailControl type="b2b" sourceId={a.id} />
              </li>
            ))}
          </ul>
        </Card>

        <Card title={c.owedTitle}>
          {owedByVendor.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">{c.owedNone}</p>
          ) : (
            <ul className="space-y-2">
              {owedByVendor.map(([vendor, amount]) => (
                <li key={vendor} className="flex justify-between rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 text-sm">
                  <span className="text-[var(--navy)]">{vendor}</span>
                  <span className="text-[var(--gold)]">{money(amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={c.ledgerTitle} hint={directoryCopy[lang].commission}>
          {data.bookings.length === 0 && <p className="text-sm text-[var(--muted-foreground)]">{c.ledgerNone}</p>}
          <ul className="space-y-2">
            {data.bookings.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 text-sm">
                <span className="text-[var(--navy)]">
                  {b.couple_label} · {b.vendor_name}
                </span>
                <span className="text-[var(--muted-foreground)]">{b.event_date}</span>
                <span className="text-[var(--navy)]">{money(Number(b.gross_amount))}</span>
                <span className="text-[var(--gold)]">{money(Number(b.commission_amount))}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${b.status === "paid" ? "bg-[var(--secondary)] text-[var(--navy)]" : "border border-[var(--gold)] text-[var(--gold)]"}`}>
                  {b.status === "paid" ? `✓ ${c.commPaid}` : `⏳ ${c.commPending}`}
                </span>
                <button
                  disabled={busy || b.status === "cancelled"}
                  onClick={() => void run(() => setBookingStatus({ data: { id: b.id, status: b.status === "paid" ? "confirmed" : "paid" } }))}
                  className="rounded-full border border-[var(--border)] px-3 py-1 text-xs uppercase tracking-[0.15em] text-[var(--foreground)] disabled:opacity-60"
                >
                  {b.status === "paid" ? c.markPendingBtn : c.markPaidBtn}
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={addBooking} className="mt-5 grid gap-3 sm:grid-cols-2">
            <Field label={c.couple}>
              <input
                required
                value={booking.coupleLabel}
                onChange={(e) => setBooking({ ...booking, coupleLabel: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label={c.professional}>
              <input
                required
                value={booking.vendorName}
                onChange={(e) => setBooking({ ...booking, vendorName: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label={c.category}>
              <select value={booking.category} onChange={(e) => setBooking({ ...booking, category: e.target.value })} className={inputClass}>
                {t.vendors.cats.map((cat) => (
                  <option key={cat} value={cat}>

                    {cat}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={c.date}>
              <input
                required
                type="date"
                value={booking.eventDate}
                onChange={(e) => setBooking({ ...booking, eventDate: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label={c.amount}>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={booking.grossAmount}
                onChange={(e) => setBooking({ ...booking, grossAmount: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label={c.note}>
              <input value={booking.note} onChange={(e) => setBooking({ ...booking, note: e.target.value })} className={inputClass} />
            </Field>
            <button
              disabled={busy}
              className="justify-self-start rounded-full bg-[var(--gold)] px-5 py-2 text-sm text-[var(--gold-foreground)] disabled:opacity-60"
            >
              {c.saveBooking}
            </button>
          </form>
        </Card>

        <Card title={c.paymentsTitle} hint={c.paymentsHint}>
          {data.purchases.length === 0 && <p className="text-sm text-[var(--muted-foreground)]">{c.paymentsNone}</p>}
          <ul className="space-y-2">
            {data.purchases.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] px-4 py-3 text-sm">
                <span className="text-[var(--muted-foreground)]">{data.purchaseUsers?.[p.user_id] ?? p.user_id.slice(0, 8)}</span>
                <span className="uppercase tracking-[0.15em] text-[var(--navy)]">{productLabel(p.plan, Boolean(p.parent_purchase_id))}</span>
                <span className="text-[var(--gold)]">{money(Number(p.amount))}</span>
                <span className="text-[var(--muted-foreground)]">{p.created_at.slice(0, 10)}</span>
                {p.status === "paid" ? (
                  <span className="text-[var(--navy)]">✓</span>
                ) : p.status === "refunded" ? (
                  <span className="text-[var(--muted-foreground)]">✕</span>
                ) : (
                  <span className="text-[var(--gold)]">⏳</span>
                )}
                {p.status === "pending" && (
                  <button type="button" onClick={() => void run(() => confirmPurchase({ data: { id: p.id } }))} className="rounded-[var(--radius)] border border-[var(--gold)] px-3 py-1 text-xs uppercase tracking-[0.12em] text-[var(--navy)]">
                    {lang === "el" ? "Επιβεβαίωση πληρωμής" : lang === "it" ? "Conferma pagamento" : "Confirm payment"}
                  </button>
                )}
                {p.status !== "refunded" && (
                  <button type="button" onClick={() => void run(() => rejectPurchase({ data: { id: p.id } }))} className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-1 text-xs uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                    {lang === "el" ? "Απόρριψη" : lang === "it" ? "Rifiuta" : "Reject"}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <form onSubmit={addPayment} className="mt-5 flex flex-wrap gap-3">
            <select value={payment.plan} onChange={(e) => setPayment({ ...payment, plan: e.target.value })} className={inputClass}>
              <option value="standard">{t.pricing.plans[0]?.name}</option>
              <option value="premium">{t.pricing.plans[1]?.name}</option>

            </select>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              placeholder={c.amount}
              value={payment.amount}
              onChange={(e) => setPayment({ ...payment, amount: e.target.value })}
              className={inputClass}
            />
            <button
              disabled={busy}
              className="rounded-full bg-[var(--navy)] px-5 py-2 text-sm text-[var(--navy-foreground)] disabled:opacity-60"
            >
              {c.savePayment}
            </button>
          </form>
        </Card>
        <AdminPrintables />
        <AdminPartnerOrders />
        <AdminPartners />
        <AdminReviews />
        <AdminVendorPro />
        <AdminUnpaid />
        <AdminMarketing />
        <AdminVendorMedia />
        <AdminVendorReminder />
        <AdminVendorSuspend />
        <AdminQuotes />
        <AdminOutreach />
        <AdminLeads />
      </div>
    </PageShell>
  );
}

const inputClass =
  "rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]";

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-4 shadow-[var(--shadow-soft)]">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted-foreground)]">{label}</p>
      <p className="mt-1 font-serif text-2xl text-[var(--navy)]">{value}</p>
      <p className="mt-1 text-xs text-[var(--muted-foreground)]">{hint}</p>
    </div>
  );
}

function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="mt-10 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)]">
      <h2 className="font-serif text-2xl text-[var(--navy)]">{title}</h2>
      {hint && <p className="mt-1 text-sm text-[var(--muted-foreground)]">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-[0.15em] text-[var(--muted-foreground)]">{label}</span>
      {children}
    </label>
  );
}
