import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface BookingWidgetProps {
  calLink: string; // e.g. "kalesma/30min"
  title?: string;
  className?: string;
}

/**
 * Inline Cal.com calendar via iframe embed.
 * The @calcom/embed-react package is not required — we use the plain iframe
 * approach which works without any npm install and avoids SSR issues.
 */
export default function BookingWidget({
  calLink,
  title = "Κλείστε ένα ραντεβού μαζί μας",
  className = "",
}: BookingWidgetProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(t);
  }, []);

  const src = `https://cal.com/${calLink}?embed=true&embedType=inline&theme=light`;

  return (
    <section
      className={`w-full rounded-xl border bg-card p-4 shadow-sm md:p-6 ${className}`}
      aria-label={title}
    >
      <h3 className="mb-4 text-xl font-semibold text-foreground">{title}</h3>
      <div className="relative min-h-[540px] w-full overflow-hidden rounded-lg border bg-background">
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted/40">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}
        <iframe
          title={title}
          src={src}
          className={`h-[580px] w-full border-0 transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}
          loading="lazy"
          onLoad={() => setReady(true)}
        />
      </div>
    </section>
  );
}
