import { publicInvitation, type PublicInvitation } from "@/lib/public-invitation";
import { PhonePreview } from "@/components/PhonePreview";
import { formatInviteDate } from "@/components/invitation-designs";
import { GuestCta } from "@/components/GuestCta";
import { InviteFooter } from "@/components/InviteFooter";
import { noindexHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { mapLinks } from "@/lib/event-info";
import { AddToCalendar, Countdown, GuestInfo } from "@/components/EventExtras";
import { DemoHostTools } from "@/components/DemoHostTools";
import { DEMO_EVENTS, demoKindFromToken } from "@/lib/demo-events";

export const Route = createFileRoute("/rsvp/$token")({
  head: () => noindexHead("Πρόσκληση & RSVP | Kalesma", "Απαντήστε στην πρόσκληση και ενημερώστε αν θα έρθετε."),
  component: RsvpPage,
});

type Registry = { iban: string | null; iris: string | null; note: string | null } | null;
type Logistics = { hotels: string | null; shuttle: string | null; discount_code: string | null } | null;

function RegistryCard({ registry }: { registry: Registry }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState("");
  const copy = async (key: "iban" | "iris", value: string) => {
    try { await navigator.clipboard.writeText(value); } catch { /* ignore */ }
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  };
  if (!registry || (!registry.iban && !registry.iris)) {
    return null; // couple hasn't added bank details — show nothing
  }
  return (
    <div className="card-elegant mt-6 p-6 text-left">
      <h2 className="text-center font-display text-2xl text-foreground">{t.registry.title}</h2>
      {registry.note && <p className="mt-2 text-center text-sm text-muted-foreground">{registry.note}</p>}
      <div className="mt-4 space-y-3">
        {registry.iban && (
          <div className="flex items-center justify-between gap-3 rounded-md bg-muted p-3">
            <div>
              <p className="text-xs text-muted-foreground">{t.registry.iban}</p>
              <p className="break-all text-sm font-medium text-foreground">{registry.iban}</p>
            </div>
            <button type="button" onClick={() => copy("iban", registry.iban!)} className="shrink-0 text-sm text-gold hover:underline">
              {copied === "iban" ? t.registry.copied : t.registry.copy}
            </button>
          </div>
        )}
        {registry.iris && (
          <div className="flex items-center justify-between gap-3 rounded-md bg-muted p-3">
            <div>
              <p className="text-xs text-muted-foreground">{t.registry.iris}</p>
              <p className="text-sm font-medium text-foreground">{registry.iris}</p>
            </div>
            <button type="button" onClick={() => copy("iris", registry.iris!)} className="shrink-0 text-sm text-gold hover:underline">
              {copied === "iris" ? t.registry.copied : t.registry.copy}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const REAL_TITLE = { el: "Πρόσκληση γάμου", en: "Wedding invitation", it: "Invito di nozze" } as const;
const LINK_STATUS = {
  el: { loading: "Φόρτωση πρόσκλησης…", unavailable: "Η πρόσκληση δεν είναι διαθέσιμη. Επικοινωνήστε με το ζευγάρι για τον σωστό σύνδεσμο.", retry: "Δεν μπορέσαμε να φορτώσουμε τα στοιχεία της πρόσκλησης. Μπορείτε να δοκιμάσετε να στείλετε την απάντησή σας ή να ανοίξετε ξανά τον σύνδεσμο." },
  en: { loading: "Loading invitation…", unavailable: "Invitation unavailable. Ask the couple for the correct link.", retry: "We could not load the invitation details. You can try sending your reply or reopen the link." },
  it: { loading: "Caricamento dell’invito…", unavailable: "Invito non disponibile. Chiedi alla coppia il link corretto.", retry: "Non è stato possibile caricare i dettagli dell’invito. Puoi provare a inviare la risposta o riaprire il link." },
} as const;

const FIELD_HELP = {
  el: {
    name: "Ονοματεπώνυμο", namePh: "π.χ. Μαρία Παπαδοπούλου",
    guests: "Πόσα άτομα θα έρθετε συνολικά (μαζί με εσάς);", guestsHint: "π.χ. 2 αν έρχεστε με τον/τη σύντροφό σας",
    diet: "Διατροφικές προτιμήσεις ή αλλεργίες",
    dietOther: "Άλλο (περιγράψτε):", dietOtherPh: "π.χ. αλλεργία στα αυγά",
    demoQr: "Το QR και η φόρμα αυτής της σελίδας είναι μόνο δείγμα. Για αληθινό QR: 1) δημιουργήστε δωρεάν λογαριασμό, 2) προσθέστε τον πρώτο καλεσμένο στη Λίστα Καλεσμένων.",
    banner: "Ζωντανό δείγμα προσκλητηρίου. Θέλετε να φτιάξετε το δικό σας;",
    demoCta: "Φτιάξτε τη δική σας πρόσκληση δωρεάν",
  },
  en: {
    name: "Full name", namePh: "e.g. Maria Papadopoulou",
    guests: "How many people in total (including you)?", guestsHint: "e.g. 2 if you come with your partner",
    diet: "Dietary preferences or allergies",
    dietOther: "Other (describe):", dietOtherPh: "e.g. egg allergy",
    demoQr: "The QR and form on this page are only a sample. For a real QR: 1) create a free account, 2) add your first guest to the Guest List.",
    banner: "Live invitation sample. Would you like to create your own?",
    demoCta: "Create your own invitation for free",
  },
  it: {
    name: "Nome e cognome", namePh: "es. Maria Rossi",
    guests: "Quante persone in totale (te compreso/a)?", guestsHint: "es. 2 se vieni con il/la partner",
    diet: "Preferenze alimentari o allergie",
    dietOther: "Altro (descrivere):", dietOtherPh: "es. allergia alle uova",
    demoQr: "Il QR e il modulo di questa pagina sono solo un esempio. Per un QR reale: 1) crea un account gratuito, 2) aggiungi il primo ospite alla Lista ospiti.",
    banner: "Esempio di invito dal vivo. Vuoi creare il tuo?",
    demoCta: "Crea il tuo invito gratis",
  },
} as const;

/** Dietary preset options per language */
const DIET_OPTIONS: Record<"el" | "en" | "it", { value: string; label: string }[]> = {
  el: [
    { value: "Χορτοφαγικό", label: "🥗 Χορτοφαγικό" },
    { value: "Vegan", label: "🌱 Vegan" },
    { value: "Χωρίς γλουτένη", label: "🌾 Χωρίς γλουτένη" },
    { value: "Χωρίς γαλακτοκομικά", label: "🥛 Χωρίς γαλακτοκομικά" },
    { value: "Αλλεργία στα ξηρά καρπά", label: "🥜 Αλλεργία στα ξηρά καρπά" },
    { value: "Halal", label: "☪️ Halal" },
    { value: "Kosher", label: "✡️ Kosher" },
  ],
  en: [
    { value: "Vegetarian", label: "🥗 Vegetarian" },
    { value: "Vegan", label: "🌱 Vegan" },
    { value: "Gluten-free", label: "🌾 Gluten-free" },
    { value: "Dairy-free", label: "🥛 Dairy-free" },
    { value: "Nut allergy", label: "🥜 Nut allergy" },
    { value: "Halal", label: "☪️ Halal" },
    { value: "Kosher", label: "✡️ Kosher" },
  ],
  it: [
    { value: "Vegetariano", label: "🥗 Vegetariano" },
    { value: "Vegano", label: "🌱 Vegano" },
    { value: "Senza glutine", label: "🌾 Senza glutine" },
    { value: "Senza latticini", label: "🥛 Senza latticini" },
    { value: "Allergia alle noci", label: "🥜 Allergia alle noci" },
    { value: "Halal", label: "☪️ Halal" },
    { value: "Kosher", label: "✡️ Kosher" },
  ],
};

/** Serialise checkbox selections + free-text into the existing diet string field */
function buildDietString(checked: string[], other: string): string {
  const parts = [...checked];
  if (other.trim()) parts.push(other.trim());
  return parts.join(", ");
}

/** Parse an existing diet string back into checkbox + other */
function parseDietString(diet: string, options: { value: string }[]): { checked: string[]; other: string } {
  if (!diet) return { checked: [], other: "" };
  const known = options.map((o) => o.value);
  const parts = diet.split(",").map((s) => s.trim()).filter(Boolean);
  const checked = parts.filter((p) => known.includes(p));
  const other = parts.filter((p) => !known.includes(p)).join(", ");
  return { checked, other };
}

function RsvpPage() {
  const { token } = Route.useParams();
  const { t, lang } = useI18n();
  const real = /^[a-f0-9]{32}$/.test(token);
  const [attend, setAttend] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [guests, setGuests] = useState(1);
  const [diet, setDiet] = useState("");
  const [dietChecked, setDietChecked] = useState<string[]>([]);
  const [dietOther, setDietOther] = useState("");
  const [companions, setCompanions] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const [registry, setRegistry] = useState<Registry>(null);
  const [logistics, setLogistics] = useState<Logistics>(null);
  const [invitation, setInvitation] = useState<PublicInvitation | null>(null);
  const [partnerBrand, setPartnerBrand] = useState<{ name: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [linkState, setLinkState] = useState<"loading" | "ready" | "unavailable" | "error">(real ? "loading" : "ready");

  useEffect(() => {
    if (!real) return;
    const controller = new AbortController();
    setLinkState("loading");
    setInvitation(null); setPartnerBrand(null); setSent(false); setRegistry(null); setLogistics(null);
    fetch(`/api/public/rsvp?token=${token}`, { signal: controller.signal })
      .then(async (r) => {
        if (controller.signal.aborted) return null;
        if (r.status === 404) { setLinkState("unavailable"); return null; }
        if (!r.ok) throw new Error("load failed");
        return r.json();
      })
      .then((d) => {
        if (controller.signal.aborted) return;
        if (!d) return;
        if (!d.guest) throw new Error("missing guest");
        setLinkState("ready");
        setInvitation(publicInvitation(d?.invitation));
        setPartnerBrand(d?.partner_brand && typeof d.partner_brand === "object" ? { name: typeof d.partner_brand.name === "string" ? d.partner_brand.name : null } : null);
        setName(d.guest.name ?? "");
        setGuests(d.guest.party_size ?? 1);
        const savedDiet = d.guest.diet ?? "";
        setDiet(savedDiet);
        // Pre-populate checkboxes from saved diet string
        const { checked, other } = parseDietString(savedDiet, DIET_OPTIONS[lang] ?? DIET_OPTIONS.el);
        setDietChecked(checked);
        setDietOther(other);
        setCompanions(d.guest.companions ?? "");
        setLogistics(d.logistics ?? null);
        if (d.guest.attending !== null) {
          setAttend(d.guest.attending);
          setSent(true);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setLinkState("error");
      });
    return () => controller.abort();
  }, [real, token, lang]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (real && (linkState === "loading" || linkState === "unavailable")) return;
    if (!name.trim()) return setErr(t.rsvp.nameReq);
    setErr("");
    if (!real) { setSent(true); return; } // demo mode: no persistence
    setBusy(true);
    const finalDiet = buildDietString(dietChecked, dietOther);
    try {
      const res = await fetch("/api/public/rsvp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, name, partySize: guests, attending: attend, diet: finalDiet, companions }),
      });
      if (res.status === 404) { setLinkState("unavailable"); return; }
      if (!res.ok) throw new Error("failed");
      const d = await res.json();
      setRegistry(d.registry ?? null);
      setLogistics(d.logistics ?? logistics);
      setSent(true);
    } catch {
      setErr(t.guestbook.failed);
    } finally {
      setBusy(false);
    }
  };

  if (real && (linkState === "loading" || linkState === "unavailable")) {
    return <PageShell><div className="mx-auto max-w-xl px-6 py-16 text-center"><p role="status">{linkState === "loading" ? LINK_STATUS[lang].loading : LINK_STATUS[lang].unavailable}</p></div><InviteFooter brand={linkState === "loading" ? { name: null } : null} /></PageShell>;
  }

  const kind = real ? "wedding" : demoKindFromToken(token);
  const demo = DEMO_EVENTS[kind];
  const isWedding = kind === "wedding";
  const places = real ? [
    { label: t.rsvp.ceremony, place: invitation?.ceremony ?? "", q: invitation?.ceremony ?? "" },
    { label: t.rsvp.reception, place: invitation?.reception ?? "", q: invitation?.reception ?? "" },
  ].filter(p => p.place) : demo.places
    ? demo.places.map((p) => ({ label: p.label[lang], place: p.place[lang], q: p.q }))
    : [
        { label: t.rsvp.ceremony, place: t.rsvp.ceremonyPlace, q: "Ιερός Ναός Αγίου Νικολάου Αναβύσσος" },
        { label: t.rsvp.reception, place: t.rsvp.receptionPlace, q: "Κτήμα Ορίζοντες Κορωπί" },
      ];

  return (
    <PageShell>
      {!real && (
        <aside className="border-b border-gold/20 bg-gold/5 px-6 py-3">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-3 text-center">
            <p className="text-sm text-foreground">{FIELD_HELP[lang].banner}</p>
            <Button asChild className="btn-gold h-auto whitespace-normal px-5 py-2"><Link to="/create" search={{ type: kind }}>{FIELD_HELP[lang].demoCta}</Link></Button>
          </div>
        </aside>
      )}
      <div className="mx-auto max-w-xl px-6 py-16 text-center">
        {real && linkState === "error" && <p role="status" className="mb-6 text-sm text-muted-foreground">{LINK_STATUS[lang].retry}</p>}
        {!real && <span className="rounded-full bg-gold/15 px-3 py-1 text-xs text-gold">{t.rsvp.demo}</span>}
        {real ? (invitation ? <>
          <h1 className="mb-6 font-display text-3xl">{invitation.names}</h1>
          <PhonePreview d={{ ...invitation, event_date: invitation.event_date ?? "", event_time: invitation.event_time ?? "", ceremony: invitation.ceremony ?? "", reception: invitation.reception ?? "", message: invitation.message ?? "" }} placeholder={invitation.names} headline={t.rsvp.invited} rsvp={t.rsvp.question} theme={invitation.theme} onRsvp={() => document.getElementById("rsvp")?.scrollIntoView({ behavior: "smooth" })} />
          {invitation.rsvp_deadline && <p className="mt-4 text-sm">{lang === "el" ? "Απαντήστε έως" : lang === "it" ? "Rispondi entro" : "Reply by"} {formatInviteDate(invitation.rsvp_deadline, lang)}</p>}
          {invitation.event_date && <Countdown start={new Date(`${invitation.event_date}T${invitation.event_time || "12:00"}`)} />}
        </> : <h1 className="mb-6 font-display text-3xl">{REAL_TITLE[lang]}</h1>) : <>        <p className="mt-6 text-muted-foreground">{demo.invited?.[lang] ?? t.rsvp.invited}</p>
        <h1 className="mt-2 font-display text-5xl text-foreground">{demo.title?.[lang] ?? t.rsvp.title}</h1>
        <p className="eyebrow mt-4">{demo.date?.[lang] ?? t.rsvp.date}</p>
        <p className="mt-4 text-sm text-muted-foreground">{demo.deadline?.[lang] ?? t.rsvp.deadline}</p>
        {isWedding && <Countdown />}
        <div id="guestbook" className="scroll-mt-24">
          <Link to="/guestbook/$event" params={{ event: demo.guestbook }} className="btn-outline-navy mt-6 inline-block px-6 py-2 text-sm">{t.guestbook.open}</Link>
        </div>
</>}

        <div id="maps" className={`mt-10 grid scroll-mt-24 gap-4 ${places.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {places.map((p) => (
            <div key={p.label} className="card-elegant p-5 text-left">
              <h2 className="font-display text-xl text-foreground">{p.label}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{p.place}</p>
              <p className="mt-3 inline-flex items-center gap-1 text-sm text-foreground"><MapPin className="h-4 w-4 text-gold" /> {t.rsvp.directions}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                {(["google", "apple", "waze"] as const).map((k) => (
                  <a key={k} href={mapLinks(p.q)[k]} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                    {k === "google" ? "Google Maps" : k === "apple" ? "Apple Maps" : "Waze"}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div id="rsvp" className="card-elegant mt-8 scroll-mt-24 p-6 text-left">
          {!real && (
            <div className="mb-5 rounded-lg border border-gold/40 bg-gold/5 p-4 text-center text-sm">
              <p className="text-foreground">{t.rsvp.previewNotice}</p>
              <p className="mt-2 text-muted-foreground">{FIELD_HELP[lang].demoQr}</p>
              <Link to="/create" search={{ type: kind }} className="btn-gold mt-3 inline-block px-5 py-2 text-sm">{FIELD_HELP[lang].demoCta}</Link>
            </div>
          )}
          {sent ? (
            <div className="text-center">
              <p className="font-display text-2xl text-foreground">{attend ? t.rsvp.thanksYes : t.rsvp.thanksNo}</p>
              {attend && companions.trim() && (
                <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{t.guests.companions}: {companions}</p>
              )}
              {attend && isWedding && (!real || invitation?.event_date) && <AddToCalendar event={real && invitation ? { title: invitation.names, location: [invitation.ceremony, invitation.reception].filter(Boolean).join(" / "), details: invitation.message ?? "", start: new Date(`${invitation.event_date}T${invitation.event_time || "12:00"}`) } : undefined} />}
              {attend && <RegistryCard registry={registry} />}
              <button type="button" onClick={() => setSent(false)} className="btn-outline-navy mt-6 px-6 py-2 text-sm">{t.rsvp.change}</button>
              {real && <GuestCta />}
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h2 className="text-center font-display text-2xl text-foreground">{t.rsvp.question}</h2>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setAttend(true)} className={`py-3 text-sm ${attend === true ? "btn-gold" : "btn-outline-navy"}`}>{t.rsvp.yes}</button>
                <button type="button" onClick={() => setAttend(false)} className={`py-3 text-sm ${attend === false ? "btn-gold" : "btn-outline-navy"}`}>{t.rsvp.no}</button>
              </div>
              {attend !== null && (
                <>
                  <label className="block">
                    <span className="text-sm font-medium text-foreground">{FIELD_HELP[lang].name}</span>
                    <input value={name} maxLength={100} placeholder={FIELD_HELP[lang].namePh} onChange={(e) => setName(e.target.value)} className="input-elegant mt-1" />
                    {err && <span className="mt-1 block text-xs text-destructive">{err}</span>}
                  </label>
                  {attend && (
                    <>
                      <label className="block">
                        <span className="text-sm font-medium text-foreground">{FIELD_HELP[lang].guests}</span>
                        <input type="number" min={1} max={10} value={guests} onChange={(e) => setGuests(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} className="input-elegant mt-1" />
                        <span className="mt-1 block text-xs text-muted-foreground">{FIELD_HELP[lang].guestsHint}</span>
                      </label>
                      <fieldset className="block">
                        <legend className="text-sm font-medium text-foreground">{FIELD_HELP[lang].diet}</legend>
                        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
                          {(DIET_OPTIONS[lang] ?? DIET_OPTIONS.en).map((opt) => (
                            <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-[var(--border)] accent-[#D4AF37]"
                                checked={dietChecked.includes(opt.value)}
                                onChange={(e) => {
                                  setDietChecked(e.target.checked
                                    ? [...dietChecked, opt.value]
                                    : dietChecked.filter((v) => v !== opt.value));
                                }}
                              />
                              {opt.label}
                            </label>
                          ))}
                        </div>
                        <label className="mt-3 block">
                          <span className="text-xs text-muted-foreground">{FIELD_HELP[lang].dietOther}</span>
                          <input
                            value={dietOther}
                            maxLength={150}
                            placeholder={FIELD_HELP[lang].dietOtherPh}
                            onChange={(e) => setDietOther(e.target.value)}
                            className="input-elegant mt-1"
                          />
                        </label>
                      </fieldset>
                      <label className="block">
                        <span className="text-sm text-foreground">{t.rsvp.companions}</span>
                        <textarea value={companions} maxLength={600} rows={3} placeholder={t.rsvp.companionsPh} onChange={(e) => setCompanions(e.target.value)} className="input-elegant mt-1" />
                      </label>
                    </>
                  )}
                  <button type="submit" disabled={busy} className="btn-gold w-full py-3 disabled:opacity-60">{t.rsvp.send}</button>
                </>
              )}
            </form>
          )}
        </div>
        {isWedding && !real && <GuestInfo logistics={logistics} />}
        {real && logistics && <div className="mt-8 text-left">{[logistics.hotels, logistics.shuttle, logistics.discount_code].filter(Boolean).map((text, i) => <p key={i} className="mt-3 whitespace-pre-line text-sm">{text}</p>)}</div>}
        {!real && <DemoHostTools kind={kind} />}
      </div>
      <InviteFooter brand={partnerBrand} />
    </PageShell>
  );
}
