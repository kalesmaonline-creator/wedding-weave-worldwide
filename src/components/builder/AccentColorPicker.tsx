import { Check } from "lucide-react";

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Returns CSS variables to apply to the invitation wrapper element. */
export const accentVars = (hex: string): React.CSSProperties => {
  const c = HEX.test(hex) ? hex : "#D4AF37";
  const n = parseInt(c.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return {
    ["--invite-accent" as string]: c,
    ["--invite-accent-fg" as string]: lum > 0.6 ? "#1A1A1A" : "#FFFFFF",
  };
};

const ACCENT_PRESETS = [
  { name: "Classic Gold", hex: "#D4AF37" },
  { name: "Pastel Pink", hex: "#E8C5C8" },
  { name: "Minimal Black", hex: "#1A1A1A" },
  { name: "Emerald Green", hex: "#2E5A44" },
  { name: "Sage", hex: "#8A9A86" },
  { name: "Terracotta", hex: "#C0643F" },
  { name: "Aegean Blue", hex: "#1E6FA8" },
];

interface Props { value: string; onChange: (hex: string) => void }

export default function AccentColorPicker({ value, onChange }: Props) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-foreground">Βασικό χρώμα προσκλητηρίου</label>
      <div className="flex flex-wrap gap-2">
        {ACCENT_PRESETS.map((p) => (
          <button
            key={p.hex}
            type="button"
            title={p.name}
            aria-label={p.name}
            onClick={() => onChange(p.hex)}
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 transition-transform hover:scale-105"
            style={{
              background: p.hex,
              borderColor: value.toLowerCase() === p.hex.toLowerCase() ? "#000" : "transparent",
            }}
          >
            {value.toLowerCase() === p.hex.toLowerCase() && (
              <Check className="h-4 w-4 text-white mix-blend-difference" />
            )}
          </button>
        ))}
        <input
          type="color"
          aria-label="Προσαρμοσμένο χρώμα"
          value={HEX.test(value) ? value : "#D4AF37"}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-10 cursor-pointer rounded-full border bg-transparent p-0"
        />
      </div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={7}
        placeholder="#D4AF37"
        className="h-9 w-32 rounded-md border bg-background px-2 font-mono text-sm"
      />
      {!HEX.test(value) && <p className="text-xs text-destructive">Μορφή: #RRGGBB</p>}
    </div>
  );
}
