import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { VENDOR_CATEGORIES } from "@/types/vendor";

interface Props {
  value: string[];
  onChange: (next: string[]) => void;
  idPrefix?: string;
  /** Max selectable. Default unlimited. */
  max?: number;
}

/**
 * Reusable checkbox grid for vendor categories.
 * Used in /vendor-apply form and /vendors catalogue filter.
 *
 * Supabase filter: .overlaps("categories", selected)  (Postgres && operator)
 */
export default function VendorCategoryCheckboxes({
  value,
  onChange,
  idPrefix = "vcat",
  max,
}: Props) {
  const toggle = (v: string, on: boolean) => {
    if (on) {
      if (max && value.length >= max) return;
      onChange(Array.from(new Set([...value, v])));
    } else {
      onChange(value.filter((x) => x !== v));
    }
  };

  return (
    <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <legend className="sr-only">Κατηγορίες</legend>
      {VENDOR_CATEGORIES.map((c) => (
        <div key={c.value} className="flex items-center gap-2">
          <Checkbox
            id={`${idPrefix}-${c.value}`}
            checked={value.includes(c.value)}
            onCheckedChange={(s) => toggle(c.value, s === true)}
            disabled={!value.includes(c.value) && !!max && value.length >= max}
          />
          <Label htmlFor={`${idPrefix}-${c.value}`} className="cursor-pointer">
            {c.label}
          </Label>
        </div>
      ))}
      {max && (
        <p className="col-span-full mt-1 text-xs text-muted-foreground">
          {value.length}/{max} επιλεγμένες
        </p>
      )}
    </fieldset>
  );
}
