import type { Palette } from "@/lib/invitation-themes";

/** Decorative artwork layer for an invitation card: sits behind the text (absolute, pointer-events-none). Colours come from the invitation palette, not the site theme. */
export function InvitationArt({ th, compact = false }: { th: Palette; compact?: boolean }) {
  const a = th.accent;
  const w = th.wash ?? [a, a, a];
  const sw = compact ? 1.2 : 1.6;
  const corner = (body: React.ReactNode) => (
    <>
      <g>{body}</g>
      <g transform="translate(200 300) rotate(180)">{body}</g>
    </>
  );
  const flower = (x: number, y: number, r: number, c: string) => (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((d) => <ellipse key={d} rx={r * 0.55} ry={r} transform={`rotate(${d}) translate(0 ${-r * 0.8})`} fill={c} opacity=".75" />)}
      <circle r={r * 0.45} fill={a} opacity=".9" />
    </g>
  );
  const leaf = (x: number, y: number, rot: number, c = a) => <ellipse cx={x} cy={y} rx="9" ry="3.5" transform={`rotate(${rot} ${x} ${y})`} fill={c} opacity=".7" />;
  const star = (x: number, y: number, s: number) => <path d={`M${x} ${y - s}L${x + s * 0.3} ${y - s * 0.3}L${x + s} ${y}L${x + s * 0.3} ${y + s * 0.3}L${x} ${y + s}L${x - s * 0.3} ${y + s * 0.3}L${x - s} ${y}L${x - s * 0.3} ${y - s * 0.3}Z`} fill={a} opacity=".8" />;
  const balloon = (x: number, y: number, c: string) => <g><ellipse cx={x} cy={y} rx="11" ry="14" fill={c} opacity=".8" /><path d={`M${x} ${y + 14}q4 12 -2 26`} stroke={th.fg} strokeOpacity=".4" fill="none" /></g>;

  let art: React.ReactNode = null;
  switch (th.motif) {
    case "watercolor":
      art = <>
        <defs><filter id="ka-blur"><feGaussianBlur stdDeviation="14" /></filter></defs>
        <g filter="url(#ka-blur)" opacity=".55">
          <circle cx="20" cy="20" r="55" fill={w[0]} /><circle cx="70" cy="-5" r="40" fill={w[1]} /><circle cx="-5" cy="80" r="35" fill={w[2]} />
          <circle cx="185" cy="285" r="55" fill={w[1]} /><circle cx="130" cy="305" r="40" fill={w[0]} /><circle cx="205" cy="225" r="35" fill={w[2]} />
        </g>
      </>;
      break;
    case "floral":
    case "wreath":
      art = th.motif === "wreath"
        ? <g>{Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * Math.PI * 2; const x = 100 + Math.cos(t) * 62, y = 70 + Math.sin(t) * 30; return i % 2 ? flower(x, y, 5, a) : leaf(x, y, (t * 180) / Math.PI + 90); })}</g>
        : corner(<>{flower(22, 22, 9, a)}{flower(48, 12, 6, a)}{flower(12, 50, 6, a)}{leaf(62, 26, 30)}{leaf(28, 62, 60)}{leaf(70, 8, -10)}</>);
      break;
    case "olive":
    case "leaves":
      art = corner(<><path d="M5 60 Q40 40 80 8" stroke={a} strokeWidth={sw} fill="none" opacity=".7" />{[0, 1, 2, 3, 4].map((i) => <g key={i}>{leaf(15 + i * 13, 52 - i * 9, -60)}{leaf(20 + i * 13, 58 - i * 9, 20)}</g>)}</>);
      break;
    case "frame":
      art = <g fill="none" stroke={a} strokeWidth={sw} opacity=".8"><rect x="10" y="10" width="180" height="280" rx="4" /><rect x="16" y="16" width="168" height="268" rx="2" strokeOpacity=".5" />{corner(<path d="M10 40 Q10 10 40 10 M22 34 Q22 22 34 22" />)}</g>;
      break;
    case "deco":
      art = <g fill="none" stroke={a} strokeWidth={sw} opacity=".85"><rect x="12" y="12" width="176" height="276" />{corner(<><path d="M12 60 L40 12 M12 40 L28 12 M12 80 L52 12" /></>)}<path d="M70 30 L100 14 L130 30" /><path d="M70 270 L100 286 L130 270" /></g>;
      break;
    case "crown":
      art = <g transform="translate(100 34)"><path d="M-22 10 L-26 -12 L-12 0 L0 -18 L12 0 L26 -12 L22 10 Z" fill={a} opacity=".85" /><rect x="-22" y="10" width="44" height="5" fill={a} />{[-26, 0, 26].map((x) => <circle key={x} cx={x} cy={x === 0 ? -20 : -14} r="3" fill={a} />)}</g>;
      break;
    case "stars":
      art = <g>{[[25, 30, 6], [170, 45, 5], [40, 260, 5], [175, 255, 7], [150, 20, 3], [20, 150, 3], [185, 160, 4], [60, 60, 3], [140, 280, 3]].map(([x, y, s], i) => <g key={i}>{star(x!, y!, s!)}</g>)}</g>;
      break;
    case "butterflies":
      art = <g>{[[30, 35, -15], [170, 60, 20], [165, 260, -10], [35, 255, 15]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`} opacity=".8"><ellipse cx="-7" cy="-4" rx="7" ry="9" fill={a} /><ellipse cx="7" cy="-4" rx="7" ry="9" fill={a} /><ellipse cx="-5" cy="7" rx="4" ry="5" fill={a} opacity=".7" /><ellipse cx="5" cy="7" rx="4" ry="5" fill={a} opacity=".7" /><rect x="-1" y="-10" width="2" height="20" fill={th.fg} opacity=".5" /></g>)}</g>;
      break;
    case "hot-air":
      art = <g opacity=".85">{[[38, 50, 1], [165, 75, 0.7]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 -24 C22 -24 22 6 4 16 L-4 16 C-22 6 -22 -24 0 -24Z" fill={a} /><path d="M-4 16 L-5 24 L5 24 L4 16" stroke={th.fg} strokeOpacity=".5" fill="none" /><rect x="-5" y="24" width="10" height="7" fill={th.fg} opacity=".6" /></g>)}<g fill={th.fg} opacity=".12"><ellipse cx="160" cy="265" rx="26" ry="8" /><ellipse cx="45" cy="280" rx="30" ry="8" /></g></g>;
      break;
    case "safari":
      art = corner(<>{[0, 1, 2].map((i) => <path key={i} d={`M${8 + i * 10} 70 Q${15 + i * 10} 30 ${30 + i * 12} 8`} stroke={a} strokeWidth="5" fill="none" opacity=".55" strokeLinecap="round" />)}</>);
      break;
    case "anchor":
      art = <g transform="translate(100 38)" fill="none" stroke={a} strokeWidth="2.2" opacity=".85"><circle cy="-14" r="4" /><path d="M0 -10 V18 M-10 -4 H10 M-16 8 Q-14 20 0 20 Q14 20 16 8" /></g>;
      break;
    case "confetti":
      art = <g>{Array.from({ length: 26 }, (_, i) => { const x = (i * 53) % 200, y = (i * 97) % 300; if (y > 70 && y < 230 && x > 30 && x < 170) return null; const c = [a, th.fg, w[1] ?? a][i % 3]; return <rect key={i} x={x} y={y} width="5" height="9" transform={`rotate(${i * 37} ${x} ${y})`} fill={c} opacity=".6" />; })}</g>;
      break;
    case "balloons":
      art = <>{balloon(25, 40, a)}{balloon(45, 25, th.fg)}{balloon(175, 40, a)}{balloon(158, 28, th.fg)}</>;
      break;
    case "lemons":
      art = corner(<>{leaf(40, 14, 10, "#6f8f3a")}{leaf(14, 42, 70, "#6f8f3a")}<ellipse cx="22" cy="22" rx="11" ry="8" transform="rotate(35 22 22)" fill={a} opacity=".9" /><ellipse cx="44" cy="34" rx="8" ry="6" transform="rotate(-20 44 34)" fill={a} opacity=".8" /></>);
      break;
    case "plane":
      art = <g opacity=".8"><path d="M20 70 Q100 20 175 45" stroke={a} strokeDasharray="4 5" fill="none" /><g transform="translate(176 44) rotate(15)" fill={a}><path d="M-12 0 L12 0 L14 2 L-12 3Z" /><path d="M-2 0 L-8 -10 L-4 -10 L4 0Z" /><path d="M-2 2 L-8 12 L-4 12 L4 2Z" /></g></g>;
      break;
    case "bear":
      art = <g transform="translate(100 36)" fill={a} opacity=".8"><circle r="13" /><circle cx="-11" cy="-10" r="5" /><circle cx="11" cy="-10" r="5" /><circle cy="4" r="5" fill={th.bg} /></g>;
      break;
    default:
      return null;
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 200 300" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 h-full w-full">
      {art}
    </svg>
  );
}
