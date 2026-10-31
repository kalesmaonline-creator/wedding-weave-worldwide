import { useState } from "react";
import { X, ChevronRight } from "lucide-react";
import {
  INVITATION_TEMPLATES,
  TEMPLATE_CATEGORIES,
  templatesByCategory,
  type TemplateCategory,
  type InvitationTemplate,
} from "@/lib/invitation-templates";

interface Props {
  open: boolean;
  onClose: () => void;
  /** Called when the user confirms a template; insert heading + body. */
  onSelect: (tpl: InvitationTemplate) => void;
}

export function TemplatePickerModal({ open, onClose, onSelect }: Props) {
  const [cat, setCat] = useState<TemplateCategory>("wedding");
  const [preview, setPreview] = useState<InvitationTemplate | null>(null);

  if (!open) return null;

  const list = templatesByCategory(cat);

  function confirm(tpl: InvitationTemplate) {
    onSelect(tpl);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-[var(--background)] shadow-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2 className="font-serif text-lg text-[var(--foreground)]">
              {preview ? preview.label : "Πρότυπα Κειμένου"}
            </h2>
            {!preview && (
              <p className="text-xs text-[var(--muted-foreground)]">
                Διαλέξτε πρότυπο — μπορείτε να το επεξεργαστείτε ελεύθερα μετά.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Category tabs (only when not in preview) */}
        {!preview && (
          <div className="flex gap-1 overflow-x-auto border-b border-[var(--border)] px-4 py-2">
            {TEMPLATE_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm transition ${cat === c.id ? "bg-[var(--gold)] font-medium text-white" : "text-[var(--muted-foreground)] hover:bg-[var(--secondary)]"}`}
              >
                {c.icon} {c.label}
              </button>
            ))}
          </div>
        )}

        {/* Preview mode */}
        {preview ? (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {preview.heading && (
                <p className="mb-3 font-serif text-xl text-[var(--foreground)]">{preview.heading}</p>
              )}
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--foreground)]">
                {preview.body}
              </pre>
              <div className="mt-4 rounded-md border border-[var(--gold)]/40 bg-[var(--gold)]/5 px-3 py-2 text-xs text-[var(--muted-foreground)]">
                Τα <span className="font-mono text-[var(--gold)]">[πεδία σε αγκύλες]</span> θα αντικατασταθούν από τα δικά σας στοιχεία μετά την εισαγωγή.
              </div>
            </div>
            <div className="flex gap-3 border-t border-[var(--border)] px-5 py-4">
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="flex-1 rounded-lg border border-[var(--input)] py-2.5 text-sm text-[var(--foreground)] hover:bg-[var(--secondary)]"
              >
                ← Πίσω
              </button>
              <button
                type="button"
                onClick={() => confirm(preview)}
                className="flex-1 rounded-lg bg-[var(--gold)] py-2.5 text-sm font-medium text-white hover:opacity-90"
              >
                Χρήση αυτού του προτύπου ✓
              </button>
            </div>
          </div>
        ) : (
          /* Template grid */
          <div className="flex-1 overflow-y-auto">
            <div className="grid gap-2 p-4 sm:grid-cols-2">
              {list.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setPreview(tpl)}
                  className="group flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-left hover:border-[var(--gold)]/60 hover:bg-[var(--gold)]/5 transition"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--gold)] transition">
                      {tpl.label}
                    </p>
                    {tpl.heading && (
                      <p className="mt-0.5 truncate text-xs text-[var(--muted-foreground)]">
                        {tpl.heading}
                      </p>
                    )}
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--muted-foreground)]">
                      {tpl.body.split("\n")[0]}
                    </p>
                  </div>
                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[var(--muted-foreground)] group-hover:text-[var(--gold)]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
