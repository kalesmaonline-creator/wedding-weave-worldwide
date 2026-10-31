import { Plane, BedDouble, ExternalLink } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type Lang, tr } from "@/lib/invitationData";

export type LangText = Partial<Record<Lang, string>>;

export interface TravelInfo {
  enabled: boolean;
  accommodation: { enabled: boolean; title: LangText; description: LangText; url?: string };
  transport: { enabled: boolean; description: LangText };
}

export const emptyTravelInfo = (): TravelInfo => ({
  enabled: false,
  accommodation: { enabled: true, title: {}, description: {}, url: "" },
  transport: { enabled: true, description: {} },
});

interface EditorProps { value: TravelInfo; onChange: (v: TravelInfo) => void; lang: Lang }

export function TravelInfoEditor({ value, onChange, lang }: EditorProps) {
  const set = (p: Partial<TravelInfo>) => onChange({ ...value, ...p });
  return (
    <div className="space-y-4 rounded-xl border p-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Ταξίδι &amp; Διαμονή (προαιρετικό)</Label>
        <Switch checked={value.enabled} onCheckedChange={(enabled) => set({ enabled })} />
      </div>
      {value.enabled && (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Προτεινόμενη διαμονή</Label>
              <Switch
                checked={value.accommodation.enabled}
                onCheckedChange={(enabled) =>
                  set({ accommodation: { ...value.accommodation, enabled } })
                }
              />
            </div>
            {value.accommodation.enabled && (
              <>
                <Input
                  placeholder="Τίτλος"
                  value={value.accommodation.title[lang] ?? ""}
                  onChange={(e) =>
                    set({ accommodation: { ...value.accommodation, title: { ...value.accommodation.title, [lang]: e.target.value } } })
                  }
                />
                <Textarea
                  placeholder="Περιγραφή"
                  value={value.accommodation.description[lang] ?? ""}
                  onChange={(e) =>
                    set({ accommodation: { ...value.accommodation, description: { ...value.accommodation.description, [lang]: e.target.value } } })
                  }
                />
                <Input
                  type="url"
                  placeholder="https://booking-link (προαιρετικό)"
                  value={value.accommodation.url ?? ""}
                  onChange={(e) =>
                    set({ accommodation: { ...value.accommodation, url: e.target.value } })
                  }
                />
              </>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Μετακίνηση &amp; Transfer</Label>
              <Switch
                checked={value.transport.enabled}
                onCheckedChange={(enabled) =>
                  set({ transport: { ...value.transport, enabled } })
                }
              />
            </div>
            {value.transport.enabled && (
              <Textarea
                placeholder="Δρομολόγια shuttle, ταξί, οδηγίες από αεροδρόμιο…"
                value={value.transport.description[lang] ?? ""}
                onChange={(e) =>
                  set({ transport: { ...value.transport, description: { ...value.transport.description, [lang]: e.target.value } } })
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

const pick = (t: LangText, lang: Lang) => t[lang] || t.el || t.en || "";

/** Public view rendered inside the invitation. */
export function TravelInfoView({ value, lang }: { value: TravelInfo; lang: Lang }) {
  if (!value?.enabled) return null;
  const a = value.accommodation;
  const t = value.transport;
  const showA = a.enabled && (pick(a.title, lang) || pick(a.description, lang));
  const showT = t.enabled && pick(t.description, lang);
  if (!showA && !showT) return null;

  const card = "rounded-xl border bg-white/60 p-5 text-left backdrop-blur";
  const style = { borderColor: "var(--invite-accent)" };

  return (
    <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
      {showA && (
        <div className={card} style={style}>
          <BedDouble className="mb-2 h-5 w-5" style={{ color: "var(--invite-accent)" }} />
          <h4 className="font-semibold">{pick(a.title, lang) || tr(lang, "stay")}</h4>
          <p className="mt-1 whitespace-pre-line text-sm opacity-80">{pick(a.description, lang)}</p>
          {a.url && /^https?:\/\//.test(a.url) && (
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium underline"
            >
              {tr(lang, "book")} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}
      {showT && (
        <div className={card} style={style}>
          <Plane className="mb-2 h-5 w-5" style={{ color: "var(--invite-accent)" }} />
          <h4 className="font-semibold">{tr(lang, "transport")}</h4>
          <p className="mt-1 whitespace-pre-line text-sm opacity-80">{pick(t.description, lang)}</p>
        </div>
      )}
    </div>
  );
}
