import { Link } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { DEMO_EVENTS, DEMO_TOOLS_COPY, type DemoKind } from "@/lib/demo-events";

/** Read-only preview of the host tools for a sample invitation. Sample data only. */
export function DemoHostTools({ kind }: { kind: DemoKind }) {
  const { lang } = useI18n();
  const demo = DEMO_EVENTS[kind];
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href.split("#")[0] ?? ""), []);
  return (
    <section id="tools" className="mt-10 scroll-mt-24 text-left">
      <h2 className="text-center font-display text-3xl text-foreground">{DEMO_TOOLS_COPY.heading[lang]}</h2>
      <p className="mt-2 text-center text-xs text-muted-foreground">{DEMO_TOOLS_COPY.note[lang]}</p>
      <div className="mt-6 space-y-4">
        {demo.tools.map((tool) => (
          <div key={tool.title.en} className="card-elegant p-5">
            <h3 className="font-display text-xl text-foreground">{tool.title[lang]}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {tool.items.map((it) => <li key={it.en}>{it[lang]}</li>)}
            </ul>
          </div>
        ))}
        <div id="qr" className="card-elegant flex scroll-mt-24 flex-col items-center gap-3 p-5 text-center">
          {url && <div className="rounded-md bg-background p-3"><QRCodeSVG value={url} size={140} /></div>}
          <p className="text-sm text-muted-foreground">{DEMO_TOOLS_COPY.qr[lang]}</p>
        </div>
      </div>
      <div className="mt-8 text-center">
        <Link to="/create" search={{ type: kind }} className="btn-gold inline-block px-6 py-3 text-sm">{DEMO_TOOLS_COPY.start[lang]}</Link>
      </div>
    </section>
  );
}
