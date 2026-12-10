import type { PhotoPosition } from "@/lib/invitation-photo";
import santoriniPhoto from "@/assets/demo-santorini.jpg";
import sceneCouple from "@/assets/invite-scene-couple-arch.jpg";
import sceneSunset from "@/assets/invite-scene-santorini-sunset.jpg";
import sceneArch from "@/assets/invite-scene-arch-aegean.jpg";
import { useId, type CSSProperties, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { THEMES, type SignatureId } from "@/lib/invitation-themes";

/**
 * Signature invitation designs: detailed SVG artwork on an A5 (148×210 mm) card.
 * Text sizes use container units (cqw), so the same card looks identical in a thumbnail,
 * the phone preview, the studio and the printed PDF.
 */

const W = 500;
const H = 710;
export const SIG_BODY = "'EB Garamond', 'GFS Didot', Georgia, serif";
const SIG_SCRIPT = "'Great Vibes', 'EB Garamond', cursive";
const GREEK = /[\u0370-\u03FF\u1F00-\u1FFF]/;
const LOCALE: Record<Lang, string> = { el: "el-GR", en: "en-GB", it: "it-IT" };

export function formatInviteDate(iso: string, lang: Lang): string {
  if (!iso) return "";
  const dt = new Date(`${iso}T12:00:00`);
  return Number.isNaN(dt.getTime()) ? iso : dt.toLocaleDateString(LOCALE[lang], { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

/** Greek capitals are written without accents; other scripts are returned unchanged (CSS uppercases them). */
export function caps(s: string): string {
  return GREEK.test(s) ? s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleUpperCase("el") : s;
}

/** Initials for the monogram, e.g. "Ελένη & Γιώργος" → ["Ε", "Γ"]. */
export function monogramOf(names: string): string[] {
  return names
    .split(/\s*(?:&|\+|\bκαι\b|\band\b|\be\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s.charAt(0).toLocaleUpperCase());
}

// ---------- drawing helpers (viewBox 500 × 710) ----------
type Ctx = { uid: string; fg: string; accent: string; bg: string; mono: string[]; photoPosition?: PhotoPosition | undefined; photo?: boolean };
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))] as const;
const f1 = (n: number) => n.toFixed(1);
const LEAF = "M0 0 C5 -5.5 17 -6.5 27 0 C17 6.5 5 5.5 0 0Z";

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = pt(cx, cy, r, a0);
  const [x1, y1] = pt(cx, cy, r, a1);
  return `M${f1(x0)} ${f1(y0)} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${f1(x1)} ${f1(y1)}`;
}

type Sprig = { cx: number; cy: number; r: number; a0: number; a1: number; n: number; leaf: string; stem?: string; euca?: boolean; berries?: string; scale?: number };
/** A branch growing along an arc from a0 (base) to a1 (tip): olive leaves or round eucalyptus leaves. */
function sprig(o: Sprig, key: string): ReactNode {
  const dir = o.a1 > o.a0 ? 1 : -1;
  const items: ReactNode[] = [];
  for (let i = 0; i < o.n; i++) {
    const f = (i + 0.6) / o.n;
    const t = o.a0 + (o.a1 - o.a0) * f;
    const [x, y] = pt(o.cx, o.cy, o.r, t);
    const tan = t + 90 * dir;
    const s = (o.scale ?? 1) * (1 - 0.4 * f);
    const side = i % 2 ? 1 : -1;
    if (o.euca) {
      const lx = x + Math.cos(rad(tan + 90 * side)) * 10 * s;
      const ly = y + Math.sin(rad(tan + 90 * side)) * 10 * s;
      items.push(
        <g key={i}>
          <line x1={f1(x)} y1={f1(y)} x2={f1(lx)} y2={f1(ly)} stroke={o.stem ?? o.leaf} strokeWidth={0.8} />
          <circle cx={f1(lx)} cy={f1(ly)} r={f1(8 * s)} fill={o.leaf} fillOpacity={0.45} stroke={o.leaf} strokeWidth={0.9} />
        </g>,
      );
    } else {
      items.push(<path key={i} d={LEAF} transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(tan + 38 * side)}) scale(${s.toFixed(2)})`} fill={o.leaf} fillOpacity={i % 3 === 0 ? 0.95 : 0.72} />);
      if (o.berries && i % 3 === 1) {
        const bx = x + Math.cos(rad(tan - 90 * side)) * 8 * s;
        const by = y + Math.sin(rad(tan - 90 * side)) * 8 * s;
        items.push(<ellipse key={`b${i}`} cx={f1(bx)} cy={f1(by)} rx={f1(3.8 * s)} ry={f1(5 * s)} transform={`rotate(${f1(tan)} ${f1(bx)} ${f1(by)})`} fill={o.berries} />);
      }
    }
  }
  return (
    <g key={key}>
      <path d={arcPath(o.cx, o.cy, o.r, o.a0, o.a1)} fill="none" stroke={o.stem ?? o.leaf} strokeWidth={1.1} strokeLinecap="round" />
      {items}
    </g>
  );
}

const flower = (x: number, y: number, r: number, c: string, center: string, key: string) => (
  <g key={key} transform={`translate(${f1(x)} ${f1(y)})`}>
    {[0, 72, 144, 216, 288].map((d) => <ellipse key={d} rx={f1(r * 0.52)} ry={f1(r * 0.78)} transform={`rotate(${d}) translate(0 ${f1(-r * 0.6)})`} fill={c} fillOpacity={0.92} />)}
    <circle r={f1(r * 0.27)} fill={center} />
  </g>
);
const star4 = (x: number, y: number, s: number, c: string, key: string) => (
  <path key={key} d={`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`} fill={c} />
);
const cloud = (x: number, y: number, s: number, stroke: string, key: string) => (
  <path key={key} transform={`translate(${x} ${y}) scale(${s})`} d="M-44 14 C-58 14 -58 -7 -40 -7 C-40 -25 -15 -29 -7 -16 C1 -35 31 -31 30 -8 C47 -11 53 14 36 14 Z" fill="#ffffff" stroke={stroke} strokeWidth={1.2 / s} />
);
const balloon = (x: number, y: number, r: number, c: string, key: string) => (
  <g key={key}>
    <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill={c} />
    <ellipse cx={x - r * 0.35} cy={y - r * 0.42} rx={r * 0.2} ry={r * 0.34} transform={`rotate(-25 ${x - r * 0.35} ${y - r * 0.42})`} fill="#ffffff" fillOpacity={0.5} />
    <path d={`M${x - 3} ${y + r * 1.15 + 4} L${x} ${y + r * 1.15 - 1} L${x + 3} ${y + r * 1.15 + 4}Z`} fill={c} />
  </g>
);
/** Mirror a group horizontally around the card centre. */
const mirrorX = (node: ReactNode) => <g transform={`translate(${W} 0) scale(-1 1)`}>{node}</g>;
const mirrorY = (node: ReactNode) => <g transform={`translate(0 ${H}) scale(1 -1)`}>{node}</g>;


/** A sprig of baby's breath (gypsophila): fine stems ending in tiny white florets. */
function gypsophila(x: number, y: number, s: number, rot: number, key: string, floret = "#fffef9", stem = "#8f9a6e"): ReactNode {
  const stems: ReactNode[] = [];
  const florets: ReactNode[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 11; i++) {
    const a = -155 + i * 13 + (rnd() - 0.5) * 8;
    const len = 30 + rnd() * 26;
    const [ex, ey] = pt(0, 0, len, a);
    const [mx, my] = pt(0, 0, len * 0.55, a + (rnd() - 0.5) * 14);
    stems.push(<path key={`s${i}`} d={`M0 0 Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}`} stroke={stem} strokeWidth={0.7} fill="none" />);
    for (let j = 0; j < 12; j++) {
      const fa = a + (rnd() - 0.5) * 110;
      const fr = 2 + rnd() * 10;
      const [fx, fy] = pt(ex, ey, fr, fa);
      stems.push(<line key={`t${i}${j}`} x1={f1(ex)} y1={f1(ey)} x2={f1(fx)} y2={f1(fy)} stroke="#a3ab82" strokeWidth={0.35} strokeOpacity={0.7} />);
      florets.push(<circle key={`f${i}${j}`} cx={f1(fx)} cy={f1(fy)} r={f1(1.6 + rnd() * 1.6)} fill={floret} stroke="#cfc9b2" strokeWidth={0.45} />);
    }
  }
  return <g key={key} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{stems}{florets}</g>;
}

/** A dried bunny-tail grass (lagurus): a thin stem ending in a soft, fluffy oval head. */
function lagurus(x: number, y: number, len: number, rot: number, key: string): ReactNode {
  let seed = Math.round(len * 13 + rot * 7) % 233280;
  const rnd = () => ((seed = (Math.abs(seed) * 9301 + 49297) % 233280) / 233280);
  const hy = -len - 15;
  const hairs: ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const a = rnd() * 360;
    const r0 = rnd() * 0.6;
    const [sx, sy] = [Math.cos(rad(a)) * 6 * r0, hy + Math.sin(rad(a)) * 16 * r0];
    const [ex, ey] = [Math.cos(rad(a)) * (7 + rnd() * 3.5), hy + Math.sin(rad(a)) * (18 + rnd() * 5)];
    hairs.push(<line key={i} x1={f1(sx)} y1={f1(sy)} x2={f1(ex)} y2={f1(ey)} stroke="#d9c7a0" strokeWidth={0.55} strokeOpacity={0.85} strokeLinecap="round" />);
  }
  return (
    <g key={key} transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0 0 Q${f1(len * 0.08)} ${f1(-len * 0.5)} 0 ${f1(-len)}`} stroke="#b9a274" strokeWidth={1} fill="none" />
      <ellipse cx={0} cy={hy} rx={7} ry={18} fill="#f3e9d2" />
      <ellipse cx={-1.6} cy={hy - 3} rx={4} ry={12} fill="#fffaf0" fillOpacity={0.8} />
      {hairs}
    </g>
  );
}

/** Dried bouquet (bunny tails + beige baby's breath) that sits under a wax seal. */
export function DriedBouquet({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {gypsophila(-6, 4, 1.1, -14, "dg1", "#f2e6c9", "#a89668")}
      {gypsophila(10, 6, 0.95, 18, "dg2", "#efe0bd", "#a89668")}
      {lagurus(-4, 6, 44, -38, "l1")}
      {lagurus(4, 6, 52, -10, "l2")}
      {lagurus(8, 6, 40, 30, "l3")}
      {gypsophila(2, 2, 0.8, 2, "dg3", "#fbf3df", "#a89668")}
    </g>
  );
}

const SEAL_TONES = {
  ivory: { hi: "#ffffff", mid: "#f1eee6", lo: "#cfc8b8", well0: "#fbf9f3", well1: "#ddd6c6", ring: "#bdb5a3", edge: "#e6e0d2", text: "#a79f8d", bar: "#bfb8a7", shadow: "#5a5244" },
  gold: { hi: "#fff4c9", mid: "#dcb866", lo: "#9a7530", well0: "#f2d98f", well1: "#b48c3c", ring: "#8a6a2a", edge: "#c9a24f", text: "#7a5a1f", bar: "#8f6d2c", shadow: "#4a3712" },
} as const;
export type SealTone = keyof typeof SEAL_TONES;

/** Realistic 3D wax seal with an embossed monogram. */
export function WaxSeal({ cx, cy, r, mono, uid, tone = "ivory" }: { cx: number; cy: number; r: number; mono: string[]; uid: string; tone?: SealTone }) {
  const [a = "", b = ""] = mono;
  const T = SEAL_TONES[tone];
  const blob = Array.from({ length: 18 }, (_, i) => {
    const ang = i * 20;
    const rr = r * (1 + (i % 3 === 0 ? 0.07 : i % 2 ? -0.02 : 0.04));
    const [x, y] = pt(cx, cy, rr, ang);
    return `${i ? "L" : "M"}${f1(x)} ${f1(y)}`;
  }).join(" ") + "Z";
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}wax`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor={T.hi} />
          <stop offset=".45" stopColor={T.mid} />
          <stop offset="1" stopColor={T.lo} />
        </radialGradient>
        <radialGradient id={`${uid}well`} cx="60%" cy="65%" r="70%">
          <stop offset="0" stopColor={T.well0} />
          <stop offset="1" stopColor={T.well1} />
        </radialGradient>
        <filter id={`${uid}sh`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="1.5" dy="3" stdDeviation="3" floodColor={T.shadow} floodOpacity=".35" />
        </filter>
      </defs>
      <path d={blob} fill={`url(#${uid}wax)`} filter={`url(#${uid}sh)`} strokeLinejoin="round" stroke={T.edge} strokeWidth="2" />
      <circle cx={cx} cy={cy} r={r * 0.72} fill={`url(#${uid}well)`} />
      <circle cx={cx} cy={cy} r={r * 0.72} fill="none" stroke={T.ring} strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r={r * 0.72 - 1.4} fill="none" stroke="#ffffff" strokeWidth="1" strokeOpacity=".9" />
      <g style={{ fontFamily: SIG_BODY, fontSize: r * (b ? 0.52 : 0.7) }} textAnchor="middle">
        <text x={cx + 0.8} y={cy + r * 0.2 + 1} fill={T.hi}>{a}{b && "|"}{b}</text>
        <text x={cx} y={cy + r * 0.2} fill={T.text}>{a}{b && <tspan fill={T.bar}>|</tspan>}{b}</text>
      </g>
    </g>
  );
}

// ---------- designs ----------
type Box = { top: number; bottom: number; side: number };
type Design = {
  frame: (c: Ctx) => ReactNode;
  top: (c: Ctx) => ReactNode;
  bottom: (c: Ctx) => ReactNode;
  backTop: { s: number; dy: number };
  front: Box;
  back: Box;
  qrDark: string;
  /** Optional playful display font (Greek-capable) instead of the script/italic serif. */
  nameFont?: string;
  /** Optional metallic foil gradient for the names. */
  foil?: string;
  /** The couple's photo fills this window (cqw units, relative to the card). */
  /** Built-in photo used when the couple has not uploaded their own. */
  defaultPhoto?: string;
  photoWindow?: { left: number; top: number; width: number; height: number; arch?: boolean; radius?: number };
};
const PLAYFUL = "'Comfortaa', 'EB Garamond', sans-serif";

const OLIVE = "#6f7f55", OLIVE_DARK = "#4c5a3a", EUCA = "#8aa69a";
const ROSE = ["#e9a9b5", "#f4cdd3", "#d98896"], LEAFY = "#a3b593";
const SKY = "#8fb1cf", GOLD = "#b8964d";
const PARTY = ["#e8604f", "#f3b941", "#46ad9f", "#9d86d2", "#f191ad"];
const RAINBOW = ["#f4a3a3", "#f7c589", "#f5df8a", "#a7d7b5", "#9ec8ea", "#b9a7e0"];

/** Ready-made "scene" invitation: a built-in photo on top (replaced by the couple's own), cream panel with gold text below. */
function scene(defaultPhoto: string, h: number): Design {
  return {
    frame: (c) => (
      <g>
        {!c.photo && <rect x="0" y="0" width={W} height={h * 5} fill={c.accent} opacity=".25" />}
        <path d={`M0 ${h * 5} H500`} stroke={c.accent} strokeWidth="2" />
        <path d={`M250 ${h * 5 - 12} L262 ${h * 5} L250 ${h * 5 + 12} L238 ${h * 5}Z`} fill={c.accent} stroke={c.bg} strokeWidth="3" />
        <rect x="18" y="18" width="464" height="674" fill="none" stroke={c.accent} strokeOpacity=".55" strokeWidth=".8" />
        <rect x="26" y="26" width="448" height="658" fill="none" stroke={c.accent} strokeOpacity=".3" strokeWidth=".6" />
      </g>
    ),
    top: () => <g />,
    bottom: () => <g />,
    backTop: { s: 0.001, dy: 0 },
    front: { top: Math.round(h / 1.42) + 3, bottom: 8, side: 12 },
    back: { top: 20, bottom: 14, side: 13 },
    qrDark: "#2b2622",
    defaultPhoto,
    photoWindow: { left: 0, top: 0, width: 100, height: h },
  };
}

const DESIGNS: Record<SignatureId, Design> = {
  "olive-eucalyptus": {
    frame: (c) => (
      <g fill="none" stroke={c.accent}>
        <rect x="18" y="18" width="464" height="674" strokeWidth="1.1" strokeOpacity=".6" />
        <rect x="26" y="26" width="448" height="658" strokeWidth=".6" strokeOpacity=".35" />
      </g>
    ),
    top: () => (
      <g>
        {sprig({ cx: 250, cy: 200, r: 108, a0: 192, a1: 263, n: 13, leaf: OLIVE, stem: OLIVE_DARK, berries: OLIVE_DARK }, "l1")}
        {sprig({ cx: 250, cy: 200, r: 108, a0: 348, a1: 277, n: 11, leaf: EUCA, stem: OLIVE_DARK, euca: true }, "r1")}
        {sprig({ cx: 250, cy: 200, r: 93, a0: 208, a1: 256, n: 7, leaf: EUCA, stem: OLIVE_DARK, euca: true, scale: 0.8 }, "l2")}
        {sprig({ cx: 250, cy: 200, r: 93, a0: 332, a1: 284, n: 9, leaf: OLIVE, stem: OLIVE_DARK, scale: 0.85 }, "r2")}
        <circle cx="250" cy="90" r="3" fill={OLIVE_DARK} />
      </g>
    ),
    bottom: () => (
      <g>
        {sprig({ cx: 250, cy: 598, r: 74, a0: 96, a1: 172, n: 9, leaf: OLIVE, stem: OLIVE_DARK, berries: OLIVE_DARK, scale: 0.8 }, "bl")}
        {sprig({ cx: 250, cy: 598, r: 74, a0: 84, a1: 8, n: 8, leaf: EUCA, stem: OLIVE_DARK, euca: true, scale: 0.75 }, "br")}
      </g>
    ),
    backTop: { s: 0.62, dy: 8 },
    front: { top: 27, bottom: 15, side: 13 },
    back: { top: 19, bottom: 15, side: 13 },
    qrDark: "#2f3b2c",
  },

  "arch-monogram": {
    frame: (c) => (
      <g>
        <path d="M62 672 V252 A188 188 0 0 1 438 252 V672 Z" fill="#fbf8f2" stroke={c.accent} strokeWidth="1.4" />
        <path d="M74 660 V252 A176 176 0 0 1 426 252 V660 Z" fill="none" stroke={c.accent} strokeWidth=".6" strokeOpacity=".7" />
        <path d="M62 672 H438" stroke={c.accent} strokeWidth="1.4" />
      </g>
    ),
    top: (c) => {
      const [a = "", b = ""] = c.mono;
      return (
        <g>
          <circle cx="250" cy="180" r="52" fill="none" stroke={c.accent} strokeWidth="1.1" />
          <circle cx="250" cy="180" r="46" fill="none" stroke={c.accent} strokeWidth=".5" strokeDasharray="1 3" />
          {[0, 90, 180, 270].map((d) => { const [x, y] = pt(250, 180, 52, d); return <path key={d} d={`M${f1(x)} ${f1(y - 3)} L${f1(x + 3)} ${f1(y)} L${f1(x)} ${f1(y + 3)} L${f1(x - 3)} ${f1(y)}Z`} fill={c.accent} />; })}
          <text x="250" y="193" textAnchor="middle" fill={c.fg} style={{ fontFamily: SIG_BODY, fontStyle: "italic", fontSize: b ? 38 : 46 }}>
            {a}{b && <tspan fill={c.accent} style={{ fontSize: 22 }} dx="3" dy="-4">&amp;</tspan>}{b && <tspan dx="3" dy="4">{b}</tspan>}
          </text>
          <g stroke={c.accent} strokeWidth=".8">
            <path d="M150 180 H186" /><path d="M314 180 H350" />
          </g>
          <circle cx="146" cy="180" r="2" fill={c.accent} /><circle cx="354" cy="180" r="2" fill={c.accent} />
        </g>
      );
    },
    bottom: () => (
      <g>
        {sprig({ cx: 250, cy: 610, r: 60, a0: 98, a1: 168, n: 8, leaf: "#9a8a6a", stem: "#7d6c4f", scale: 0.7 }, "bl")}
        {sprig({ cx: 250, cy: 610, r: 60, a0: 82, a1: 12, n: 8, leaf: "#9a8a6a", stem: "#7d6c4f", scale: 0.7 }, "br")}
      </g>
    ),
    backTop: { s: 0.7, dy: 18 },
    front: { top: 35, bottom: 13, side: 17 },
    back: { top: 27, bottom: 13, side: 17 },
    qrDark: "#3a2e28",
  },

  "classic-gold": {
    frame: (c) => {
      const g = `url(#${c.uid}-gold)`;
      const corner = (
        <g fill="none" stroke={g}>
          <path d="M44 44 m-6 0 l6 -6 l6 6 l-6 6z" fill={g} strokeWidth=".6" />
          <path d="M84 54 C100 54 104 66 95 70 C88 73 84 65 90 63" strokeWidth="1" />
          <path d="M54 84 C54 100 66 104 70 95 C73 88 65 84 63 90" strokeWidth="1" />
          <path d="M100 54 H150" strokeWidth=".7" /><path d="M54 100 V150" strokeWidth=".7" />
          <circle cx="154" cy="54" r="1.6" fill={g} /><circle cx="54" cy="154" r="1.6" fill={g} />
        </g>
      );
      return (
        <g>
          <defs>
            <linearGradient id={`${c.uid}-gold`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8c6a26" /><stop offset=".45" stopColor="#d9b862" /><stop offset=".7" stopColor="#b28d3e" /><stop offset="1" stopColor="#8c6a26" />
            </linearGradient>
          </defs>
          <rect x="16" y="16" width="468" height="678" fill="none" stroke={g} strokeWidth="3" />
          <rect x="25" y="25" width="450" height="660" fill="none" stroke={g} strokeWidth=".8" />
          <path d="M80 40 H420 A40 40 0 0 0 460 80 V630 A40 40 0 0 0 420 670 H80 A40 40 0 0 0 40 630 V80 A40 40 0 0 0 80 40 Z" fill="none" stroke={g} strokeWidth="1.2" />
          {corner}{mirrorX(corner)}{mirrorY(corner)}{mirrorY(mirrorX(corner))}
        </g>
      );
    },
    top: (c) => {
      const g = `url(#${c.uid}-gold)`;
      const half = (
        <g fill="none" stroke={g} strokeWidth="1.1">
          <path d="M240 78 C220 64 196 66 186 80 C180 89 189 98 197 92 C203 87 199 80 193 82" />
          <path d="M182 78 H128" strokeWidth=".7" /><circle cx="124" cy="78" r="1.8" fill={g} />
          <path d="M236 86 C226 94 214 96 204 92" strokeWidth=".7" />
        </g>
      );
      return <g>{half}{mirrorX(half)}<path d="M250 70 L258 78 L250 86 L242 78Z" fill={g} /><circle cx="250" cy="98" r="2" fill={g} /></g>;
    },
    bottom: (c) => {
      const g = `url(#${c.uid}-gold)`;
      const half = (
        <g fill="none" stroke={g} strokeWidth="1.1">
          <path d="M240 78 C220 64 196 66 186 80 C180 89 189 98 197 92 C203 87 199 80 193 82" />
          <path d="M182 78 H128" strokeWidth=".7" /><circle cx="124" cy="78" r="1.8" fill={g} />
        </g>
      );
      return mirrorY(<g>{half}{mirrorX(half)}<path d="M250 70 L258 78 L250 86 L242 78Z" fill={g} /></g>);
    },
    backTop: { s: 1, dy: 0 },
    front: { top: 16, bottom: 14, side: 13 },
    back: { top: 16, bottom: 14, side: 13 },
    qrDark: "#2a2418",
  },

  "christening-blossom": {
    frame: (c) => <rect x="22" y="22" width="456" height="666" rx="18" fill="none" stroke={c.accent} strokeWidth=".9" strokeOpacity=".55" />,
    top: (c) => {
      const flowers: ReactNode[] = [];
      [206, 222, 238, 302, 318, 334].forEach((a, i) => {
        const [x, y] = pt(250, 208, 124, a);
        flowers.push(flower(x, y, i % 3 === 1 ? 8 : 11, ROSE[i % 3]!, c.accent, `f${a}`));
        const [bx, by] = pt(250, 208, 138, a + 6);
        flowers.push(<circle key={`d${a}`} cx={f1(bx)} cy={f1(by)} r="2.6" fill="#ffffff" stroke={c.accent} strokeWidth=".5" />);
      });
      return (
        <g>
          {sprig({ cx: 250, cy: 208, r: 124, a0: 196, a1: 262, n: 12, leaf: LEAFY, stem: "#8a9c7b" }, "l")}
          {sprig({ cx: 250, cy: 208, r: 124, a0: 344, a1: 278, n: 12, leaf: LEAFY, stem: "#8a9c7b" }, "r")}
          {flowers}
          {flower(250, 84, 16, ROSE[0]!, c.accent, "c")}
          {flower(226, 92, 9, ROSE[1]!, c.accent, "c1")}
          {flower(274, 92, 9, ROSE[1]!, c.accent, "c2")}
        </g>
      );
    },
    bottom: (c) => (
      <g>
        {sprig({ cx: 250, cy: 612, r: 62, a0: 96, a1: 165, n: 8, leaf: LEAFY, stem: "#8a9c7b", scale: 0.75 }, "bl")}
        {sprig({ cx: 250, cy: 612, r: 62, a0: 84, a1: 15, n: 8, leaf: LEAFY, stem: "#8a9c7b", scale: 0.75 }, "br")}
        {flower(250, 664, 11, ROSE[2]!, "#ffffff", "b0")}
        {flower(230, 668, 7, ROSE[1]!, c.accent, "b1")}
        {flower(270, 668, 7, ROSE[1]!, c.accent, "b2")}
      </g>
    ),
    backTop: { s: 0.62, dy: 6 },
    front: { top: 28, bottom: 15, side: 13 },
    back: { top: 20, bottom: 15, side: 13 },
    qrDark: "#6a3e49",
  },

  "christening-sky": {
    frame: () => <rect x="22" y="22" width="456" height="666" rx="18" fill="none" stroke={SKY} strokeWidth="1" strokeOpacity=".7" />,
    top: () => (
      <g>
        {cloud(118, 92, 1.05, SKY, "c1")}
        {cloud(386, 78, 0.85, SKY, "c2")}
        {cloud(258, 56, 0.55, SKY, "c3")}
        {[[180, 70, 7], [320, 120, 6], [70, 150, 5], [440, 150, 7], [205, 128, 4], [300, 44, 4]].map(([x, y, s], i) => star4(x!, y!, s!, GOLD, `s${i}`))}
        {sprig({ cx: 250, cy: 222, r: 72, a0: 202, a1: 262, n: 9, leaf: GOLD, stem: GOLD, scale: 0.8 }, "l")}
        {sprig({ cx: 250, cy: 222, r: 72, a0: 338, a1: 278, n: 9, leaf: GOLD, stem: GOLD, scale: 0.8 }, "r")}
      </g>
    ),
    bottom: () => (
      <g>
        {cloud(70, 660, 0.7, SKY, "b1")}
        {cloud(436, 652, 0.8, SKY, "b2")}
        {star4(150, 668, 5, GOLD, "bs1")}{star4(350, 676, 4, GOLD, "bs2")}{star4(250, 664, 6, GOLD, "bs3")}
      </g>
    ),
    backTop: { s: 0.65, dy: 4 },
    front: { top: 29, bottom: 13, side: 13 },
    back: { top: 21, bottom: 13, side: 13 },
    qrDark: "#22405f",
  },

  "party-balloons": {
    frame: (c) => <rect x="20" y="20" width="460" height="670" rx="22" fill="none" stroke={c.accent} strokeWidth="1.4" strokeDasharray="2 7" strokeLinecap="round" />,
    top: (c) => {
      const flags: ReactNode[] = [];
      const n = 9;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const x = 120 + 260 * t;
        const y = 50 + 52 * 4 * t * (1 - t);
        flags.push(<path key={i} d={`M${f1(x - 12)} ${f1(y)} L${f1(x + 12)} ${f1(y)} L${f1(x)} ${f1(y + 24)}Z`} fill={PARTY[i % PARTY.length]} />);
      }
      return (
        <g>
          <path d="M120 50 Q250 154 380 50" fill="none" stroke={c.fg} strokeOpacity=".45" strokeWidth="1" />
          {flags}
          {balloon(58, 74, 30, PARTY[0]!, "a")}{balloon(104, 54, 22, PARTY[1]!, "b")}{balloon(40, 132, 20, PARTY[2]!, "c")}{balloon(96, 112, 16, PARTY[3]!, "d")}
          {balloon(442, 74, 30, PARTY[2]!, "e")}{balloon(396, 54, 22, PARTY[4]!, "f")}{balloon(460, 132, 20, PARTY[1]!, "g")}{balloon(404, 112, 16, PARTY[0]!, "h")}
        </g>
      );
    },
    bottom: (c) => (
      <g>
        {[[40, 230], [462, 260], [50, 380], [452, 420], [36, 520], [466, 540], [70, 300], [430, 330]].map(([x, y], i) => (
          i % 2 ? <circle key={i} cx={x} cy={y} r="4" fill={PARTY[i % PARTY.length]} /> : <rect key={i} x={x} y={y} width="6" height="11" rx="1.5" transform={`rotate(${i * 35} ${x} ${y})`} fill={PARTY[i % PARTY.length]} />
        ))}
        <path d="M444 648 C440 670 452 684 446 700 M466 624 C470 650 456 676 446 700 M424 664 C432 682 448 690 446 700" fill="none" stroke={c.fg} strokeOpacity=".4" strokeWidth=".9" />
        {balloon(444, 624, 16, PARTY[3]!, "x")}{balloon(468, 598, 14, PARTY[0]!, "y")}{balloon(420, 646, 12, PARTY[1]!, "z")}
        <path d="M30 660 q12 -14 24 0 t24 0 t24 0" fill="none" stroke={PARTY[2]} strokeWidth="2.4" strokeLinecap="round" />
      </g>
    ),
    backTop: { s: 1, dy: 0 },
    front: { top: 23, bottom: 14, side: 13 },
    back: { top: 23, bottom: 14, side: 13 },
    qrDark: "#2c2858",
    nameFont: PLAYFUL,
  },

  "party-rainbow": {
    frame: (c) => <rect x="20" y="20" width="460" height="670" rx="26" fill="none" stroke={c.accent} strokeWidth="1.2" strokeOpacity=".6" />,
    top: () => (
      <g>
        {RAINBOW.map((col, i) => { const r = 124 - i * 14; return <path key={col} d={`M${250 - r} 204 A${r} ${r} 0 0 1 ${250 + r} 204`} fill="none" stroke={col} strokeWidth="13" />; })}
        {cloud(158, 206, 1, "#d9d4e8", "cl")}
        {cloud(344, 206, 1, "#d9d4e8", "cr")}
        {[[70, 70, 8, 0], [430, 80, 7, 1], [90, 170, 5, 2], [416, 168, 6, 3], [250, 50, 5, 4], [150, 56, 4, 5], [356, 54, 4, 1]].map(([x, y, s, k], i) => star4(x!, y!, s!, RAINBOW[k!]!, `s${i}`))}
      </g>
    ),
    bottom: () => (
      <g>
        {cloud(78, 664, 0.7, "#d9d4e8", "b1")}{cloud(428, 658, 0.8, "#d9d4e8", "b2")}
        {[[160, 672, 0], [250, 680, 2], [340, 668, 4]].map(([x, y, k], i) => star4(x!, y!, 5, RAINBOW[k!]!, `bs${i}`))}
      </g>
    ),
    backTop: { s: 0.6, dy: 0 },
    front: { top: 32, bottom: 13, side: 13 },
    back: { top: 22, bottom: 13, side: 13 },
    qrDark: "#3a3566",
    nameFont: PLAYFUL,
  },

  "wax-seal": {
    frame: (c) => (
      <g fill="none" stroke={c.fg}>
        <rect x="34" y="34" width="432" height="642" strokeWidth=".9" strokeOpacity=".75" />
      </g>
    ),
    top: (c) => (
      <g style={{ fontFamily: SIG_BODY }} fill={c.fg} textAnchor="middle">
        <text x="250" y="98" style={{ fontSize: 22, letterSpacing: 6 }}>SAVE</text>
        <text x="250" y="122" style={{ fontFamily: SIG_SCRIPT, fontSize: 22 }} fill={c.accent}>the</text>
        <text x="250" y="148" style={{ fontSize: 22, letterSpacing: 6 }}>DATE</text>
      </g>
    ),
    bottom: (c) => (
      <g>
        {gypsophila(226, 618, 1.25, -12, "g1")}
        {gypsophila(276, 622, 1.05, 16, "g2")}
        {gypsophila(250, 612, 0.9, 0, "g3")}
        <WaxSeal cx={250} cy={618} r={38} mono={c.mono} uid={c.uid} />
      </g>
    ),
    backTop: { s: 0.7, dy: -10 },
    front: { top: 24, bottom: 19, side: 13 },
    back: { top: 14, bottom: 19, side: 13 },
    qrDark: "#26262a",
  },

  "champagne-gold": {
    frame: (c) => (
      <g>
        <defs>
          <linearGradient id={`${c.uid}pearl`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6efe3" />
            <stop offset=".45" stopColor="#ece2d1" />
            <stop offset=".7" stopColor="#f4ecdf" />
            <stop offset="1" stopColor="#e3d6c1" />
          </linearGradient>
          <linearGradient id={`${c.uid}foil`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8a6a25" />
            <stop offset=".3" stopColor="#e6c879" />
            <stop offset=".5" stopColor="#a9822f" />
            <stop offset=".75" stopColor="#f0d78f" />
            <stop offset="1" stopColor="#8a6a25" />
          </linearGradient>
          <pattern id={`${c.uid}grain`} width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="3" r=".55" fill="#ffffff" fillOpacity=".55" />
            <circle cx="6.5" cy="7" r=".45" fill="#b9a57f" fillOpacity=".25" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={W} height={H} fill={`url(#${c.uid}pearl)`} />
        <rect x="0" y="0" width={W} height={H} fill={`url(#${c.uid}grain)`} />
        <rect x="24" y="24" width="452" height="662" fill="none" stroke={`url(#${c.uid}foil)`} strokeWidth="1.6" />
        <rect x="31" y="31" width="438" height="648" fill="none" stroke={`url(#${c.uid}foil)`} strokeWidth=".6" strokeOpacity=".8" />
      </g>
    ),
    top: (c) => (
      <g fill="none" stroke={`url(#${c.uid}foil)`} strokeLinecap="round">
        <path d="M150 104 C190 104 205 86 228 92 M350 104 C310 104 295 86 272 92" strokeWidth="1.1" />
        <path d="M229 98 C236 86 244 86 250 96 C256 106 264 106 271 94 C264 84 256 86 250 96 C244 106 236 108 229 98Z" strokeWidth="1.6" />
        <circle cx="142" cy="104" r="2.2" fill={`url(#${c.uid}foil)`} stroke="none" />
        <circle cx="358" cy="104" r="2.2" fill={`url(#${c.uid}foil)`} stroke="none" />
      </g>
    ),
    bottom: (c) => (
      <g>
        <DriedBouquet x={250} y={630} s={1.05} />
        <WaxSeal cx={250} cy={628} r={34} mono={c.mono} uid={c.uid} tone="gold" />
      </g>
    ),
    backTop: { s: 0.8, dy: 0 },
    front: { top: 19, bottom: 21, side: 13 },
    back: { top: 18, bottom: 21, side: 13 },
    qrDark: "#4a3b22",
    foil: "linear-gradient(115deg, #8a6a25 0%, #d9b763 28%, #a9822f 50%, #ecd28a 72%, #8a6a25 100%)",
  },
  "black-tie": {
    frame: (c) => (
      <g>
        <defs>
          <linearGradient id={`${c.uid}bt`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8a6a25" /><stop offset=".3" stopColor="#ecd28a" />
            <stop offset=".5" stopColor="#a9822f" /><stop offset=".75" stopColor="#f3dc9a" /><stop offset="1" stopColor="#8a6a25" />
          </linearGradient>
          <radialGradient id={`${c.uid}btbg`} cx="50%" cy="40%" r="75%">
            <stop offset="0" stopColor="#1d2438" /><stop offset="1" stopColor="#0c101c" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width={W} height={H} fill={`url(#${c.uid}btbg)`} />
        <g fill="none" stroke={`url(#${c.uid}bt)`}>
          <rect x="22" y="22" width="456" height="666" strokeWidth="1.4" />
          <rect x="30" y="30" width="440" height="650" strokeWidth=".5" />
          {[[30, 30, 1, 1], [470, 30, -1, 1], [30, 680, 1, -1], [470, 680, -1, -1]].map(([x, y, sx, sy], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`} strokeWidth=".9">
              <path d="M0 46 L0 0 L46 0" /><path d="M8 38 L8 8 L38 8" />
              <path d="M8 8 L26 26" /><circle cx="26" cy="26" r="2.4" fill={`url(#${c.uid}bt)`} stroke="none" />
            </g>
          ))}
        </g>
      </g>
    ),
    top: (c) => {
      const [a = "", b = ""] = c.mono;
      return (
        <g fill="none" stroke="#c9a45c">
          <ellipse cx="250" cy="102" rx="44" ry="54" strokeWidth="1.3" />
          <ellipse cx="250" cy="102" rx="38" ry="48" strokeWidth=".5" />
          <text x="250" y="114" textAnchor="middle" fill="#d9b763" stroke="none" style={{ fontFamily: SIG_BODY, fontSize: b ? 30 : 38, letterSpacing: 2 }}>{a}{b ? ` · ${b}` : ""}</text>
          <path d="M170 102 H198 M302 102 H330" strokeWidth=".8" />
        </g>
      );
    },
    bottom: (c) => (
      <g fill="none" stroke={`url(#${c.uid}bt)`} strokeWidth=".8">
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${250 - 12 - i * 8} 664 A${12 + i * 8} ${12 + i * 8} 0 0 1 ${250 + 12 + i * 8} 664`} strokeOpacity={1 - i * 0.18} />)}
        <path d="M190 664 H310" /><circle cx="250" cy="664" r="3" fill={`url(#${c.uid}bt)`} stroke="none" />
      </g>
    ),
    backTop: { s: 0.8, dy: 0 },
    front: { top: 26, bottom: 15, side: 13 },
    back: { top: 22, bottom: 14, side: 13 },
    qrDark: "#121726",
    foil: "linear-gradient(115deg, #a9822f 0%, #ecd28a 28%, #c9a45c 50%, #f3dc9a 72%, #a9822f 100%)",
  },

  "deckled-silk": {
    frame: (c) => {
      let seed = 7;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      const edge: string[] = [];
      const j = () => f1(10 + rnd() * 6);
      for (let x = 0; x <= W; x += 9) edge.push(`${edge.length ? "L" : "M"}${x} ${j()}`);
      for (let y = 0; y <= H; y += 9) edge.push(`L${f1(W - +j())} ${y}`);
      for (let x = W; x >= 0; x -= 9) edge.push(`L${x} ${f1(H - +j())}`);
      for (let y = H; y >= 0; y -= 9) edge.push(`L${j()} ${y}`);
      const fibers = Array.from({ length: 70 }, (_, i) => {
        const x = 20 + rnd() * 460, y = 20 + rnd() * 670, a = rnd() * 180, l = 4 + rnd() * 9;
        return <line key={i} x1={f1(x)} y1={f1(y)} x2={f1(x + Math.cos(rad(a)) * l)} y2={f1(y + Math.sin(rad(a)) * l)} stroke="#b8a78c" strokeOpacity=".28" strokeWidth=".5" />;
      });
      return (
        <g>
          <defs>
            <filter id={`${c.uid}dsh`} x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#5a4a36" floodOpacity=".25" /></filter>
          </defs>
          <rect x="0" y="0" width={W} height={H} fill="#e7dfd2" />
          <path d={edge.join(" ") + "Z"} fill="#f6f1e8" filter={`url(#${c.uid}dsh)`} />
          {fibers}
          <rect x="44" y="44" width="412" height="622" fill="none" stroke={c.accent} strokeWidth=".6" strokeOpacity=".55" />
        </g>
      );
    },
    top: (c) => (
      <g>
        <path d="M0 150 C120 140 190 168 250 156 C310 144 380 166 500 150" fill="none" stroke="#d9c7ae" strokeWidth="14" strokeOpacity=".9" />
        <path d="M0 147 C120 137 190 165 250 153 C310 141 380 163 500 147" fill="none" stroke="#fff" strokeWidth="2" strokeOpacity=".55" />
        <g transform="translate(250 155)">
          <path d="M0 0 C-40 -34 -62 -10 -44 8 C-30 20 -10 8 0 0Z" fill="#d4c0a4" stroke="#b9a283" strokeWidth=".8" />
          <path d="M0 0 C40 -34 62 -10 44 8 C30 20 10 8 0 0Z" fill="#d4c0a4" stroke="#b9a283" strokeWidth=".8" />
          <path d="M-3 2 C-14 26 -22 44 -30 58 L-20 54 L-16 64 C-8 44 -2 24 2 4Z" fill="#cdb898" stroke="#b9a283" strokeWidth=".7" />
          <path d="M3 2 C14 26 22 44 30 58 L20 54 L16 64 C8 44 2 24 -2 4Z" fill="#cdb898" stroke="#b9a283" strokeWidth=".7" />
          <ellipse cx="0" cy="1" rx="8" ry="7" fill="#c8b291" stroke="#b09878" strokeWidth=".8" />
        </g>
        <text x="250" y="96" textAnchor="middle" fill={c.accent} style={{ fontFamily: SIG_SCRIPT, fontSize: 30 }}>{c.mono.join(" & ")}</text>
      </g>
    ),
    bottom: () => (
      <g>
        {gypsophila(234, 664, 0.7, -14, "dsg1", "#efe6d4", "#a89668")}
        {gypsophila(266, 666, 0.62, 14, "dsg2", "#efe6d4", "#a89668")}
      </g>
    ),
    backTop: { s: 0.75, dy: 0 },
    front: { top: 30, bottom: 16, side: 14 },
    back: { top: 27, bottom: 14, side: 14 },
    qrDark: "#4a4038",
  },

  "photo-full": {
    frame: (c) => (
      <g>
        <defs>
          <linearGradient id={`${c.uid}pf`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1020" stopOpacity="0" /><stop offset=".52" stopColor="#0b1020" stopOpacity=".5" /><stop offset=".78" stopColor="#0b1020" stopOpacity=".88" /><stop offset="1" stopColor="#0b1020" stopOpacity=".94" />
          </linearGradient>
          <linearGradient id={`${c.uid}pb`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2a3a5c" /><stop offset=".55" stopColor="#7a5a6e" /><stop offset="1" stopColor="#e0a77c" />
          </linearGradient>
        </defs>
        {!c.photo && <rect x="0" y="0" width={W} height={H} fill={`url(#${c.uid}pb)`} />}
        <rect x="0" y="0" width={W} height={H} fill={`url(#${c.uid}pf)`} />
        <rect x="18" y="18" width="464" height="674" fill="none" stroke="#ffffff" strokeOpacity=".55" strokeWidth=".8" />
      </g>
    ),
    top: () => <g />,
    bottom: (c) => <path d="M200 690 H300" stroke={c.accent} strokeWidth="1" strokeOpacity=".8" />,
    backTop: { s: 1, dy: 0 },
    front: { top: 47, bottom: 9, side: 11 },
    back: { top: 22, bottom: 14, side: 13 },
    qrDark: "#0b1020",
    photoWindow: { left: 0, top: 0, width: 100, height: 142 },
  },

  "photo-santorini": {
    frame: (c) => (
      <g>
        <defs>
          <linearGradient id={`${c.uid}pf`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1020" stopOpacity="0" /><stop offset=".52" stopColor="#0b1020" stopOpacity=".5" /><stop offset=".78" stopColor="#0b1020" stopOpacity=".88" /><stop offset="1" stopColor="#0b1020" stopOpacity=".94" />
          </linearGradient>
          <linearGradient id={`${c.uid}pb`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2a3a5c" /><stop offset=".55" stopColor="#7a5a6e" /><stop offset="1" stopColor="#e0a77c" />
          </linearGradient>
        </defs>
        {!c.photo && <rect x="0" y="0" width={W} height={H} fill={`url(#${c.uid}pb)`} />}
        <rect x="0" y="0" width={W} height={H} fill={`url(#${c.uid}pf)`} />
        <rect x="18" y="18" width="464" height="674" fill="none" stroke="#ffffff" strokeOpacity=".55" strokeWidth=".8" />
      </g>
    ),
    top: () => <g />,
    bottom: (c) => <path d="M200 690 H300" stroke={c.accent} strokeWidth="1" strokeOpacity=".8" />,
    backTop: { s: 1, dy: 0 },
    front: { top: 47, bottom: 9, side: 11 },
    back: { top: 22, bottom: 14, side: 13 },
    qrDark: "#0b1020",
    defaultPhoto: santoriniPhoto,
    photoWindow: { left: 0, top: 0, width: 100, height: 142 },
  },

  "scene-couple": scene(sceneCouple, 78),
  "scene-sunset": scene(sceneSunset, 75),
  "scene-arch": scene(sceneArch, 65),

  "photo-split": {
    frame: (c) => (
      <g>
        <defs>
          <linearGradient id={`${c.uid}sg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3e6d3" /><stop offset="1" stopColor="#d9c1a0" />
          </linearGradient>
        </defs>
        {!c.photo && (
          <g>
            <rect x="0" y="0" width={W} height="370" fill={`url(#${c.uid}sg)`} />
            <circle cx="250" cy="170" r="42" fill="#fbf1da" opacity=".9" />
            <path d="M0 300 Q120 240 250 296 T500 280 V370 H0Z" fill={c.accent} opacity=".25" />
            <path d="M0 330 Q130 286 260 326 T500 316 V370 H0Z" fill={c.accent} opacity=".35" />
          </g>
        )}
        <path d="M0 370 H500" stroke={c.accent} strokeWidth="2" />
        <path d="M250 358 L262 370 L250 382 L238 370Z" fill={c.accent} stroke={c.bg} strokeWidth="3" />
        <rect x="18" y="388" width="464" height="304" fill="none" stroke={c.accent} strokeOpacity=".4" strokeWidth=".7" />
      </g>
    ),
    top: () => <g />,
    bottom: () => <g />,
    backTop: { s: 0.001, dy: 0 },
    front: { top: 56, bottom: 8, side: 12 },
    back: { top: 20, bottom: 14, side: 13 },
    qrDark: "#2b2622",
    photoWindow: { left: 0, top: 0, width: 100, height: 74 },
  },

  "photo-arch": {
    frame: (c) => (
      <g fill="none" stroke={c.accent}>
        <rect x="16" y="16" width="468" height="678" strokeWidth="1" strokeOpacity=".5" />
      </g>
    ),
    top: (c) => (
      <g>
        <defs>
          <linearGradient id={`${c.uid}ag2`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3e6d3" /><stop offset="1" stopColor="#d9c1a0" />
          </linearGradient>
          <clipPath id={`${c.uid}ac2`}><path d="M90 360 V200 A160 160 0 0 1 410 200 V360 Z" /></clipPath>
        </defs>
        {!c.photo && (
          <g clipPath={`url(#${c.uid}ac2)`}>
            <rect x="80" y="30" width="340" height="340" fill={`url(#${c.uid}ag2)`} />
            <circle cx="250" cy="190" r="36" fill="#fbf1da" opacity=".9" />
            <path d="M80 300 Q170 250 250 296 T420 284 V370 H80Z" fill={c.accent} opacity=".3" />
          </g>
        )}
        <g fill="none" stroke={c.accent}>
          <path d="M90 360 V200 A160 160 0 0 1 410 200 V360 Z" strokeWidth="1.6" />
          <path d="M80 370 V200 A170 170 0 0 1 420 200 V370 Z" strokeWidth=".6" strokeOpacity=".55" />
        </g>
      </g>
    ),
    bottom: (c) => <path d="M232 676 H268 M250 668 L254 672 L250 676 L246 672Z" stroke={c.accent} strokeWidth="1" fill={c.accent} />,
    backTop: { s: 0.001, dy: 0 },
    front: { top: 54, bottom: 8, side: 12 },
    back: { top: 20, bottom: 14, side: 13 },
    qrDark: "#2b2622",
    photoWindow: { left: 18, top: 8, width: 64, height: 64, arch: true },
  },

  "photo-frame": {
    frame: (c) => (
      <g>
        <defs>
          <linearGradient id={`${c.uid}fg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a4a6e" /><stop offset="1" stopColor="#c99a78" />
          </linearGradient>
        </defs>
        <rect x="16" y="16" width="468" height="678" fill="none" stroke={c.accent} strokeOpacity=".7" strokeWidth="1" />
        <rect x="24" y="24" width="452" height="662" fill="none" stroke={c.accent} strokeOpacity=".3" strokeWidth=".5" />
        {!c.photo && (
          <g>
            <rect x="60" y="50" width="380" height="320" rx="6" fill={`url(#${c.uid}fg)`} />
            <circle cx="250" cy="190" r="38" fill="#fbe9c8" opacity=".9" />
          </g>
        )}
        <rect x="54" y="44" width="392" height="332" rx="8" fill="none" stroke={c.accent} strokeWidth="1.2" />
      </g>
    ),
    top: () => <g />,
    bottom: (c) => <path d="M210 672 H290 M250 664 L254 668 L250 672 L246 668Z" stroke={c.accent} strokeWidth="1" fill={c.accent} />,
    backTop: { s: 1, dy: 0 },
    front: { top: 56, bottom: 8, side: 12 },
    back: { top: 20, bottom: 14, side: 13 },
    qrDark: "#14213d",
    photoWindow: { left: 12, top: 10, width: 76, height: 64, radius: 1.4 },
  },
};

export function signatureQrDark(id: SignatureId): string {
  return DESIGNS[id].qrDark;
}

// ---------- card shell ----------
function Card({ id, side, mono, photo, photoPosition, className, children }: { id: SignatureId; side: "front" | "back"; mono: string[]; photoPosition?: PhotoPosition | undefined; photo?: string | null | undefined; className?: string | undefined; children: ReactNode }) {
  const raw = useId();
  const uid = `sg${raw.replace(/[^a-zA-Z0-9]/g, "")}`;
  const th = THEMES[id];
  const d = DESIGNS[id];
  const win = d.photoWindow;
  const shownPhoto = photo ?? d.defaultPhoto;
  const showPhoto = !!(shownPhoto && win && side === "front");
  const ctx: Ctx = { uid, fg: th.fg, accent: th.accent, bg: th.bg, mono, photo: showPhoto };
  const box = side === "front" ? d.front : d.back;
  const { s, dy } = d.backTop;
  const style: CSSProperties = { aspectRatio: "148 / 210", containerType: "inline-size", background: th.bg, color: th.fg, fontFamily: SIG_BODY };
  return (
    <div className={`relative overflow-hidden ${className ?? ""}`} style={style}>
      {showPhoto && win && <img src={shownPhoto ?? ""} alt="" className="absolute object-cover" style={{ objectPosition: photoPosition ?? "center", left: `${win.left}cqw`, top: `${win.top}cqw`, width: `${win.width}cqw`, height: `${win.height}cqw`, borderRadius: win.arch ? "999px 999px 0 0" : win.radius ? `${win.radius}cqw` : 0 }} />}
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
        {d.frame(ctx)}
        {side === "back" && id === "wax-seal" ? null : side === "front" || s === 1 ? <g transform={`translate(0 ${dy})`}>{d.top(ctx)}</g> : <g transform={`translate(250 ${dy}) scale(${s}) translate(-250 0)`}>{d.top(ctx)}</g>}
        {d.bottom(ctx)}
      </svg>
      <div className="absolute flex flex-col items-center justify-center overflow-hidden text-center" style={{ top: `${box.top}%`, bottom: `${box.bottom}%`, left: `${box.side}%`, right: `${box.side}%` }}>
        {children}
      </div>
    </div>
  );
}

function Divider({ color }: { color: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 10" style={{ width: "26cqw", height: "2.2cqw", margin: "2.4cqw 0" }}>
      <path d="M0 5 H48 M72 5 H120" stroke={color} strokeWidth=".8" />
      <path d="M60 1 L64 5 L60 9 L56 5Z" fill={color} />
      <circle cx="51" cy="5" r="1.2" fill={color} /><circle cx="69" cy="5" r="1.2" fill={color} />
    </svg>
  );
}

function Names({ names, color, accent, mini, playful, foil }: { names: string; color: string; accent: string; mini?: boolean | undefined; playful?: string | undefined; foil?: string | undefined }) {
  const greek = GREEK.test(names);
  const foilStyle: CSSProperties = foil ? { ["--foil-solid" as string]: accent, backgroundImage: foil, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" } : {};
  const parts = names.split("&").map((p) => p.trim()).filter(Boolean);
  const size = playful ? 8.4 : greek ? 9.6 : 12;
  const font: CSSProperties = playful
    ? { fontFamily: playful, fontWeight: 700, color, lineHeight: 1.15, overflowWrap: "anywhere" }
    : { fontFamily: greek ? SIG_BODY : SIG_SCRIPT, fontStyle: greek ? "italic" : "normal", fontWeight: greek ? 500 : 400, color, lineHeight: 1.08, overflowWrap: "anywhere", ...foilStyle };
  const amp = <span style={{ color: accent, fontFamily: playful ?? (greek ? SIG_BODY : SIG_SCRIPT), fontStyle: playful ? "normal" : "italic", fontSize: "0.72em", ...foilStyle }}>{"\u00A0&\u00A0"}</span>;
  if (parts.length === 2 && names.length > 18 && !mini) {
    return (
      <h2 style={{ ...font, fontSize: `${size}cqw`, margin: 0 }}>
        <span className="block">{parts[0]}</span>
        <span className="block" style={{ color: accent, fontSize: "0.6em", lineHeight: 1.2, ...foilStyle }}>&amp;</span>
        <span className="block">{parts[1]}</span>
      </h2>
    );
  }
  if (parts.length === 2) return <h2 style={{ ...font, fontSize: `${size}cqw`, margin: 0 }}>{parts[0]}{amp}{parts[1]}</h2>;
  return <h2 style={{ ...font, fontSize: `${size * (names.length > 16 ? 0.85 : 1)}cqw`, margin: 0 }}>{names}</h2>;
}

export type SignatureFrontProps = {
  id: SignatureId;
  names: string;
  eyebrow: string;
  message?: string | undefined;
  dateText?: string | undefined;
  timeText?: string | undefined;
  places?: { label?: string | undefined; value: string }[] | undefined;
  photo?: string | null | undefined;
  photoPosition?: PhotoPosition | undefined;
  /** Thumbnail: only the eyebrow, names and ornament. */
  mini?: boolean | undefined;
  className?: string | undefined;
};

export function SignatureFront({ id, names, eyebrow, message, dateText, timeText, places = [], photo, photoPosition, mini, className }: SignatureFrontProps) {
  const th = THEMES[id];
  const eyebrowStyle: CSSProperties = { fontSize: "2.8cqw", letterSpacing: "0.3em", textTransform: "uppercase", color: th.accent, fontWeight: 500, margin: 0 };
  return (
    <Card id={id} side="front" mono={monogramOf(names)} photo={mini ? null : photo} photoPosition={photoPosition} className={className}>
      {photo && !mini && !DESIGNS[id].photoWindow && (
        <img src={photo} alt={names} className="rounded-full object-cover" style={{ objectPosition: photoPosition ?? "center", width: "22cqw", height: "22cqw", border: `0.5cqw solid ${th.accent}`, marginBottom: "3cqw" }} />
      )}
      <p style={eyebrowStyle}>{caps(eyebrow)}</p>
      {message && !mini && (
        <p style={{ fontSize: "3.6cqw", lineHeight: 1.45, fontStyle: "italic", opacity: 0.85, margin: "3cqw 0 3.4cqw", display: "-webkit-box", WebkitLineClamp: photo ? 2 : 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{message}</p>
      )}
      {(mini || !message) && <div style={{ height: "3cqw" }} />}
      <Names names={names} color={th.fg} accent={th.accent} mini={mini} playful={DESIGNS[id].nameFont} foil={DESIGNS[id].foil} />
      <Divider color={th.accent} />
      {!mini && dateText && (
        <p style={{ fontSize: "3.4cqw", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 500, margin: 0 }}>{caps(dateText)}</p>
      )}
      {!mini && timeText && <p style={{ fontSize: "3.4cqw", margin: "0.8cqw 0 0", opacity: 0.85 }}>{timeText}</p>}
      {!mini && places.filter((p) => p.value).map((p, i) => (
        <div key={i} style={{ marginTop: "2.6cqw" }}>
          {p.label && <p style={{ fontSize: "2.5cqw", letterSpacing: "0.24em", textTransform: "uppercase", color: th.accent, margin: 0 }}>{caps(p.label)}</p>}
          <p style={{ fontSize: "3.6cqw", lineHeight: 1.35, margin: "0.4cqw 0 0", overflowWrap: "anywhere" }}>{p.value}</p>
        </div>
      ))}
    </Card>
  );
}

export type SignatureBackProps = {
  id: SignatureId;
  names: string;
  title: string;
  scanHint: string;
  qr: string;
  deadline?: string | undefined;
  registry?: string[] | undefined;
  className?: string | undefined;
};

export function SignatureBack({ id, names, title, scanHint, qr, deadline, registry = [], className }: SignatureBackProps) {
  const th = THEMES[id];
  const greek = GREEK.test(title);
  const playful = DESIGNS[id].nameFont;
  const tick = (pos: CSSProperties) => <span aria-hidden="true" className="absolute" style={{ width: "4cqw", height: "4cqw", borderColor: th.accent, borderStyle: "solid", borderWidth: 0, ...pos }} />;
  return (
    <Card id={id} side="back" mono={monogramOf(names)} className={className}>
      <p style={{ fontSize: "3cqw", letterSpacing: "0.4em", textTransform: "uppercase", color: th.accent, fontWeight: 500, margin: 0 }}>RSVP</p>
      <h2 style={{ fontFamily: playful ?? (greek ? SIG_BODY : SIG_SCRIPT), fontStyle: greek && !playful ? "italic" : "normal", fontWeight: playful ? 700 : 400, fontSize: playful ? "6cqw" : greek ? "7cqw" : "9cqw", lineHeight: 1.15, margin: "2cqw 0 3.4cqw", color: th.fg }}>{title}</h2>
      <div className="relative" style={{ padding: "2.6cqw", background: "#ffffff", borderRadius: "1.6cqw", boxShadow: `0 0 0 0.25cqw ${th.accent}55` }}>
        {tick({ top: "-1.4cqw", left: "-1.4cqw", borderTopWidth: "0.4cqw", borderLeftWidth: "0.4cqw" })}
        {tick({ top: "-1.4cqw", right: "-1.4cqw", borderTopWidth: "0.4cqw", borderRightWidth: "0.4cqw" })}
        {tick({ bottom: "-1.4cqw", left: "-1.4cqw", borderBottomWidth: "0.4cqw", borderLeftWidth: "0.4cqw" })}
        {tick({ bottom: "-1.4cqw", right: "-1.4cqw", borderBottomWidth: "0.4cqw", borderRightWidth: "0.4cqw" })}
        {qr
          ? <img src={qr} alt="RSVP QR" style={{ width: "36cqw", height: "36cqw", display: "block" }} />
          : <div className="animate-pulse" style={{ width: "36cqw", height: "36cqw", background: th.fg, opacity: 0.12 }} />}
      </div>
      <p style={{ fontSize: "3.1cqw", lineHeight: 1.45, opacity: 0.85, margin: "3.6cqw 0 0", maxWidth: "62cqw" }}>{scanHint}</p>
      {deadline && <p style={{ fontSize: "3.8cqw", fontStyle: "italic", color: th.accent, margin: "2.6cqw 0 0" }}>{deadline}</p>}
      {registry.length > 0 && (
        <div style={{ marginTop: "2.6cqw" }}>
          {registry.map((r) => <p key={r} style={{ fontSize: "2.7cqw", opacity: 0.75, margin: 0, overflowWrap: "anywhere" }}>{r}</p>)}
        </div>
      )}
      <Divider color={th.accent} />
      <p style={{ fontSize: "2.6cqw", letterSpacing: "0.22em", textTransform: "uppercase", opacity: 0.6, margin: 0 }}>{caps(names)}</p>
    </Card>
  );
}

/** Small sample names for the design thumbnails. */
export const SAMPLE_NAMES: Record<"wedding" | "christening" | "kids-party" | "celebration", Record<Lang, string>> = {
  wedding: { el: "Ελένη & Γιώργος", en: "Helen & George", it: "Elena & Giorgio" },
  christening: { el: "Μαρίνα", en: "Marina", it: "Marina" },
  "kids-party": { el: "Νίκος · 6", en: "Nick · 6", it: "Nico · 6" },
  celebration: { el: "Άννα", en: "Anna", it: "Anna" },
};

