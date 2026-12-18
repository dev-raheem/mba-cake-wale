/**
 * Hand-built product illustrations (pure SVG, drawn in code, no external
 * images or AI services). Shown for every product until a real photograph
 * is added in src/data/products.ts.
 *
 * Every item is drawn in a 400×300 local space (centre x = 200, table
 * contact around y = 270) so items can be composed into larger scenes,
 * like the homepage hero.
 */
import type { ReactNode } from "react";
import type { ArtBackground, ArtSpec, ArtTopping } from "@/data/catalog-types";

/* ── Colour + random helpers ─────────────────────────────────────────────── */

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const num = Number.parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mix(hex: string, target: string, amount: number): string {
  const [r1, g1, b1] = hexToRgb(hex);
  const [r2, g2, b2] = hexToRgb(target);
  const m = (a: number, b: number) => Math.round(a + (b - a) * amount);
  return `#${[m(r1, r2), m(g1, g2), m(b1, b2)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

const darken = (hex: string, amount: number) => mix(hex, "#1c100a", amount);
const lighten = (hex: string, amount: number) => mix(hex, "#ffffff", amount);

function seededRandom(seedText: string) {
  let seed = 0;
  for (let i = 0; i < seedText.length; i++) seed = (Math.imul(31, seed) + seedText.charCodeAt(i)) | 0;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/* ── Drawing context: unique ids for gradients, seeded randomness ────────── */

interface Ctx {
  uid: string;
  rand: () => number;
  dark: boolean;
  counter: { value: number };
}

const newId = (ctx: Ctx, name: string) => `${ctx.uid}-${name}${ctx.counter.value++}`;
const ref = (ctx: Ctx, name: string) => `url(#${ctx.uid}-${name})`;

type Stop = [offset: number, color: string, opacity?: number];

function Linear({ id, stops, vertical = false }: { id: string; stops: Stop[]; vertical?: boolean }) {
  return (
    <linearGradient id={id} x1={0} y1={0} x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}>
      {stops.map(([offset, color, opacity], i) => (
        <stop key={i} offset={offset} stopColor={color} stopOpacity={opacity ?? 1} />
      ))}
    </linearGradient>
  );
}

function Radial({ id, stops, cx = 0.5, cy = 0.5, r = 0.5 }: { id: string; stops: Stop[]; cx?: number; cy?: number; r?: number }) {
  return (
    <radialGradient id={id} cx={cx} cy={cy} r={r}>
      {stops.map(([offset, color, opacity], i) => (
        <stop key={i} offset={offset} stopColor={color} stopOpacity={opacity ?? 1} />
      ))}
    </radialGradient>
  );
}

/** Shared gradients and filters, rendered once per <svg>. */
function SharedDefs({ uid, background }: { uid: string; background: ArtBackground }) {
  const bg = artBackgrounds[background];
  const blur = (name: string, amount: number) => (
    <filter id={`${uid}-${name}`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={amount} />
    </filter>
  );
  return (
    <defs>
      {blur("blur1", 1)}
      {blur("blur3", 3)}
      {blur("blur6", 6)}
      {blur("blur14", 14)}
      <Radial id={`${uid}-bg`} cx={0.45} cy={0.25} r={0.95} stops={[[0, bg.from], [1, bg.to]]} />
      <Linear id={`${uid}-table`} vertical stops={[[0, bg.table], [1, darken(bg.table, 0.12)]]} />
      <Linear id={`${uid}-gold`} vertical stops={[[0, "#f7e5a6"], [0.45, "#d9b350"], [0.8, "#b8892b"], [1, "#8f6a1f"]]} />
      <Linear id={`${uid}-goldH`} stops={[[0, "#8a641c"], [0.3, "#e9cd78"], [0.55, "#c69a2c"], [1, "#7a5718"]]} />
      <Linear id={`${uid}-porcelain`} vertical stops={[[0, "#ffffff"], [1, "#efe6d8"]]} />
      <Linear id={`${uid}-porcelainH`} stops={[[0, "#d8ccb8"], [0.3, "#ffffff"], [0.7, "#f1e8da"], [1, "#cdbfa8"]]} />
      <Linear id={`${uid}-silver`} stops={[[0, "#fbfaf7"], [0.45, "#d9d4cb"], [0.6, "#f4f2ee"], [1, "#bfb8ad"]]} />
      <Linear id={`${uid}-leaf`} stops={[[0, "#5f8a3a"], [1, "#9cc06a"]]} />
      {/* Sphere shading, usable over any colour */}
      <Radial id={`${uid}-shade`} cx={0.38} cy={0.32} r={0.72} stops={[[0, "#ffffff", 0.35], [0.45, "#ffffff", 0], [1, "#1c100a", 0.45]]} />
      <Radial id={`${uid}-spec`} stops={[[0, "#ffffff", 0.95], [1, "#ffffff", 0]]} />
      <Radial id={`${uid}-glow`} stops={[[0, "#ffd36b", 0.9], [0.4, "#ffb938", 0.35], [1, "#ffb938", 0]]} />
    </defs>
  );
}

/* ── Backgrounds ─────────────────────────────────────────────────────────── */

export const artBackgrounds: Record<ArtBackground, { from: string; to: string; table: string; beam: string; bokeh: string }> = {
  cream: { from: "#fffaf1", to: "#f1e1c6", table: "#f3e6d0", beam: "#ffffff", bokeh: "#ffffff" },
  blush: { from: "#fff5f2", to: "#f3d6cd", table: "#f7e4dd", beam: "#ffffff", bokeh: "#ffffff" },
  gold: { from: "#fdf5e0", to: "#eed6a0", table: "#f2e1b8", beam: "#fffaf0", bokeh: "#fff4d2" },
  cocoa: { from: "#553524", to: "#1f120b", table: "#3a2416", beam: "#e2c475", bokeh: "#e2c475" },
  saffron: { from: "#fff6e9", to: "#f8d6b2", table: "#fbe3c9", beam: "#ffffff", bokeh: "#fff1dc" },
  sage: { from: "#f7f9ef", to: "#dce5c8", table: "#e9eedb", beam: "#ffffff", bokeh: "#ffffff" },
};

function Backdrop({ ctx, width, height, tableY, background }: { ctx: Ctx; width: number; height: number; tableY: number; background: ArtBackground }) {
  const bg = artBackgrounds[background];
  const bokeh: ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const x = width * (0.45 + ctx.rand() * 0.55);
    const y = tableY * (0.05 + ctx.rand() * 0.6);
    const r = (width / 400) * (4 + ctx.rand() * 12);
    bokeh.push(<circle key={i} cx={r1(x)} cy={r1(y)} r={r1(r)} fill={bg.bokeh} opacity={r1(0.25 + ctx.rand() * 0.35)} filter={ref(ctx, "blur1")} />);
  }
  const s = width / 400;
  return (
    <g>
      <rect width={width} height={height} fill={ref(ctx, "bg")} />
      {/* soft window light */}
      <g opacity={ctx.dark ? 0.12 : 0.55} filter={ref(ctx, "blur14")}>
        <path d={`M${-20 * s} ${-10 * s} L${90 * s} ${-10 * s} L${210 * s} ${tableY} L${120 * s} ${tableY} Z`} fill={bg.beam} opacity={0.6} />
        <path d={`M${110 * s} ${-10 * s} L${150 * s} ${-10 * s} L${270 * s} ${tableY} L${235 * s} ${tableY} Z`} fill={bg.beam} opacity={0.45} />
      </g>
      {bokeh}
      <rect y={tableY} width={width} height={height - tableY} fill={ref(ctx, "table")} />
      <rect y={tableY} width={width} height={1.5 * s} fill="#ffffff" opacity={ctx.dark ? 0.08 : 0.6} />
    </g>
  );
}

/* ── Building blocks ─────────────────────────────────────────────────────── */

function ContactShadow({ ctx, cx = 200, y, rx, ry = 8, strength = 0.22 }: { ctx: Ctx; cx?: number; y: number; rx: number; ry?: number; strength?: number }) {
  return <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill="#1c100a" opacity={ctx.dark ? strength * 1.8 : strength} filter={ref(ctx, "blur6")} />;
}

function CakeStand({ ctx, cx = 200 }: { ctx: Ctx; cx?: number }) {
  const gold = ctx.dark;
  const top = gold ? ref(ctx, "gold") : ref(ctx, "porcelain");
  const side = gold ? ref(ctx, "goldH") : ref(ctx, "porcelainH");
  return (
    <g>
      <ContactShadow ctx={ctx} cx={cx} y={272} rx={92} strength={0.28} />
      <ellipse cx={cx} cy={269} rx={38} ry={7} fill={side} />
      <path d={`M${cx - 13} 246 C ${cx - 10} 258 ${cx - 22} 265 ${cx - 36} 268 L ${cx + 36} 268 C ${cx + 22} 265 ${cx + 10} 258 ${cx + 13} 246 Z`} fill={side} />
      <ellipse cx={cx} cy={255} rx={9} ry={3} fill="#1c100a" opacity={0.08} />
      <path d={`M${cx - 132} 238 A132 22 0 0 0 ${cx + 132} 238 L${cx + 132} 244 A132 22 0 0 1 ${cx - 132} 244 Z`} fill={side} />
      <ellipse cx={cx} cy={238} rx={132} ry={22} fill={top} />
      <ellipse cx={cx} cy={238} rx={116} ry={17.5} fill="none" stroke={gold ? "#fff3c4" : "#e6dccb"} strokeOpacity={0.7} />
      <path d={`M${cx - 124} 244 A124 18 0 0 0 ${cx + 124} 244`} fill="none" stroke="#ffffff" strokeOpacity={0.8} strokeWidth={1.2} />
    </g>
  );
}

function Board({ ctx, cx = 200, y = 240, rx = 140, ry = 24 }: { ctx: Ctx; cx?: number; y?: number; rx?: number; ry?: number }) {
  return (
    <g>
      <ContactShadow ctx={ctx} cx={cx} y={y + ry + 4} rx={rx - 14} ry={9} strength={0.3} />
      <path d={`M${cx - rx} ${y} A${rx} ${ry} 0 0 0 ${cx + rx} ${y} L${cx + rx} ${y + 5} A${rx} ${ry} 0 0 1 ${cx - rx} ${y + 5} Z`} fill={ref(ctx, "goldH")} />
      <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill={ref(ctx, "gold")} />
      {/* scalloped doily edge */}
      <ellipse cx={cx} cy={y} rx={rx - 7} ry={ry - 4} fill="none" stroke="#fff6d6" strokeOpacity={0.55} strokeDasharray="3 4" />
    </g>
  );
}

function Plate({ ctx, cx = 200, y = 240, rx = 150, ry = 26, brass = false }: { ctx: Ctx; cx?: number; y?: number; rx?: number; ry?: number; brass?: boolean }) {
  const metal = brass || ctx.dark;
  return (
    <g>
      <ContactShadow ctx={ctx} cx={cx} y={y + ry} rx={rx - 20} ry={9} strength={0.3} />
      <ellipse cx={cx} cy={y + 4} rx={rx} ry={ry} fill={metal ? ref(ctx, "goldH") : ref(ctx, "porcelainH")} />
      <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill={metal ? ref(ctx, "gold") : ref(ctx, "porcelain")} />
      <ellipse cx={cx} cy={y + 1} rx={rx * 0.78} ry={ry * 0.72} fill="#1c100a" opacity={0.05} />
      <ellipse cx={cx} cy={y} rx={rx * 0.82} ry={ry * 0.76} fill="none" stroke="#ffffff" strokeOpacity={metal ? 0.35 : 0.9} />
    </g>
  );
}

/** A vertical cylinder (one round cake tier) with 3D shading. */
function Cylinder({
  ctx,
  cx = 200,
  top,
  bottom,
  R,
  r,
  side,
  face,
}: {
  ctx: Ctx;
  cx?: number;
  top: number;
  bottom: number;
  R: number;
  r: number;
  side: string;
  face: string;
}) {
  const sid = newId(ctx, "side");
  const fid = newId(ctx, "face");
  return (
    <g>
      <defs>
        <Linear
          id={sid}
          stops={[
            [0, darken(side, 0.24)],
            [0.12, darken(side, 0.06)],
            [0.36, lighten(side, 0.16)],
            [0.6, side],
            [0.88, darken(side, 0.14)],
            [1, darken(side, 0.3)],
          ]}
        />
        <Radial id={fid} cx={0.42} cy={0.4} r={0.7} stops={[[0, lighten(face, 0.28)], [0.65, face], [1, darken(face, 0.06)]]} />
      </defs>
      <path d={`M${cx - R} ${top} L${cx - R} ${bottom} A${R} ${r} 0 0 0 ${cx + R} ${bottom} L${cx + R} ${top} Z`} fill={`url(#${sid})`} />
      <ellipse cx={cx} cy={top} rx={R} ry={r} fill={`url(#${fid})`} />
      <path d={`M${cx - R + 2} ${top + 1} A${R - 2} ${r - 1} 0 0 0 ${cx + R - 2} ${top + 1}`} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={1.4} />
    </g>
  );
}

/** Points along the front (lower) arc of an ellipse. */
function frontArc(cx: number, cy: number, R: number, r: number, count: number, inset = 0.04) {
  const pts: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const t = inset + ((1 - 2 * inset) * i) / Math.max(1, count - 1);
    const angle = Math.PI - t * Math.PI;
    pts.push([cx + R * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  return pts;
}

/** Points scattered on an ellipse ring, sorted back-to-front for depth. */
function ringPoints(ctx: Ctx, cx: number, cy: number, R: number, r: number, count: number, ring = 0.68) {
  const pts: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + ctx.rand() * 0.3;
    pts.push([cx + R * ring * Math.cos(angle), cy + r * ring * Math.sin(angle)]);
  }
  return pts.sort((a, b) => a[1] - b[1]);
}

function Sphere({ ctx, x, y, r, color }: { ctx: Ctx; x: number; y: number; r: number; color: string }) {
  return (
    <g>
      <circle cx={r1(x)} cy={r1(y)} r={r} fill={color} />
      <circle cx={r1(x)} cy={r1(y)} r={r} fill={ref(ctx, "shade")} />
      <ellipse cx={r1(x - r * 0.35)} cy={r1(y - r * 0.4)} rx={r * 0.32} ry={r * 0.22} fill={ref(ctx, "spec")} />
    </g>
  );
}

/** Piped cream rosette (star-tip swirl). */
function Rosette({ ctx, x, y, s = 1, color }: { ctx: Ctx; x: number; y: number; s?: number; color: string }) {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) scale(${s})`}>
      <ellipse cx={0} cy={3} rx={9} ry={4} fill="#1c100a" opacity={0.08} />
      {petals.map((deg) => (
        <ellipse key={deg} cx={0} cy={-4.5} rx={3.2} ry={5.2} fill={lighten(color, 0.15)} stroke={darken(color, 0.1)} strokeWidth={0.5} transform={`rotate(${deg})`} />
      ))}
      <circle r={3.6} fill={lighten(color, 0.3)} />
      <path d="M-2 0.5 a2 2 0 1 1 2 2" stroke={darken(color, 0.15)} strokeWidth={0.6} fill="none" />
      <circle r={8.5} fill={ref(ctx, "shade")} opacity={0.5} />
    </g>
  );
}

function Rose({ ctx, x, y, s = 1, color }: { ctx: Ctx; x: number; y: number; s?: number; color: string }) {
  const outer = [0, 72, 144, 216, 288];
  const inner = [36, 108, 180, 252, 324];
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={10} ry={4} fill="#1c100a" opacity={0.12} />
      {outer.map((deg) => (
        <ellipse key={deg} cx={0} cy={-5.4} rx={5.4} ry={5} fill={darken(color, 0.12)} stroke={darken(color, 0.3)} strokeWidth={0.5} transform={`rotate(${deg})`} />
      ))}
      {inner.map((deg) => (
        <ellipse key={deg} cx={0} cy={-3.4} rx={4.2} ry={3.8} fill={color} stroke={darken(color, 0.25)} strokeWidth={0.5} transform={`rotate(${deg})`} />
      ))}
      <circle r={3.6} fill={darken(color, 0.05)} />
      <path d="M-2.6 0.6 C -2.6 -2.6 2.6 -2.8 2.6 0 C 2.6 2 -0.4 2.4 -1 0.6 C -1.4 -0.6 0.6 -1 0.8 0" stroke={darken(color, 0.45)} strokeWidth={0.8} fill="none" strokeLinecap="round" />
      <path d="M-7 -4 C -5 -8 1 -9 4 -7" stroke={lighten(color, 0.45)} strokeWidth={1} fill="none" opacity={0.8} strokeLinecap="round" />
      <circle r={10.5} fill={ref(ctx, "shade")} opacity={0.45} />
    </g>
  );
}

function Leaf({ ctx, x, y, s = 1, rotate = 0 }: { ctx: Ctx; x: number; y: number; s?: number; rotate?: number }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${Math.round(rotate)}) scale(${s})`}>
      <path d="M0 0 C 5 -7 13 -7 18 0 C 13 7 5 7 0 0 Z" fill={ref(ctx, "leaf")} />
      <path d="M1 0 L16 0" stroke="#e7f2d4" strokeOpacity={0.6} strokeWidth={0.7} />
    </g>
  );
}

function Heart({ ctx, x, y, s = 1, color }: { ctx: Ctx; x: number; y: number; s?: number; color: string }) {
  const d = "M0 3 C -1 -1 -6 -1 -6 3 C -6 6 -2 8 0 10 C 2 8 6 6 6 3 C 6 -1 1 -1 0 3 Z";
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) scale(${s})`}>
      <path d={d} fill={color} />
      <path d={d} fill={ref(ctx, "shade")} />
      <ellipse cx={-3} cy={2.2} rx={1.4} ry={0.9} fill="#fff" opacity={0.8} />
    </g>
  );
}

function Strawberry({ ctx, x, y, s = 1, color }: { ctx: Ctx; x: number; y: number; s?: number; color: string }) {
  const body = "M0 -7 C 7 -7 9 -1 6 5 C 4 9 1 11 0 12 C -1 11 -4 9 -6 5 C -9 -1 -7 -7 0 -7 Z";
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) scale(${s})`}>
      <path d={body} fill={color} />
      <path d={body} fill={ref(ctx, "shade")} />
      {[
        [-3, -1],
        [2, -2],
        [-1, 3],
        [3, 4],
        [-4, 5],
        [0, 8],
      ].map(([sx, sy], i) => (
        <ellipse key={i} cx={sx} cy={sy} rx={0.7} ry={1} fill="#ffe28a" />
      ))}
      <path d="M-6 -7 L-2 -6 L0 -10 L2 -6 L6 -7 L3 -4 L0 -5 L-3 -4 Z" fill="#5f8a3a" />
    </g>
  );
}

function GoldFlake({ ctx, x, y, s = 1, rotate = 0 }: { ctx: Ctx; x: number; y: number; s?: number; rotate?: number }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${Math.round(rotate)}) scale(${s})`}>
      <path d="M0 0 l7 -5 l6 3 l-2 6 l4 4 l-8 2 l-7 -3 z" fill={ref(ctx, "gold")} stroke="#fff2c0" strokeWidth={0.5} strokeOpacity={0.8} />
    </g>
  );
}

/** Toppings arranged on the top face of a cake. */
function Toppings({
  ctx,
  topping,
  cx = 200,
  cy,
  R,
  r,
  accent,
  base,
}: {
  ctx: Ctx;
  topping: ArtTopping;
  cx?: number;
  cy: number;
  R: number;
  r: number;
  accent: string;
  base: string;
}) {
  const items: ReactNode[] = [];
  const scatter = (count: number, spread = 0.85) =>
    Array.from({ length: count }, () => {
      const angle = ctx.rand() * Math.PI * 2;
      const dist = Math.sqrt(ctx.rand()) * spread;
      return [cx + R * dist * Math.cos(angle), cy + r * dist * Math.sin(angle)] as [number, number];
    });

  switch (topping) {
    case "cherries":
      ringPoints(ctx, cx, cy, R, r, 8, 0.74).forEach(([x, y], i) => {
        items.push(<Rosette key={`r${i}`} ctx={ctx} x={x} y={y - 3} s={0.95} color={base} />);
        items.push(<path key={`st${i}`} d={`M${r1(x + 1)} ${r1(y - 14)} q 2 -9 8 -12`} stroke="#4e3418" strokeWidth={1.4} fill="none" strokeLinecap="round" />);
        items.push(<Sphere key={`c${i}`} ctx={ctx} x={x} y={y - 12} r={5.6} color={accent} />);
      });
      items.push(<path key="cst" d={`M${cx + 1} ${cy - 13} q 3 -11 10 -14`} stroke="#4e3418" strokeWidth={1.6} fill="none" strokeLinecap="round" />);
      items.push(<Sphere key="cc" ctx={ctx} x={cx} y={cy - 10} r={7.5} color={accent} />);
      // chocolate shavings in the centre
      scatter(16, 0.45).forEach(([x, y], i) =>
        items.push(<rect key={`sh${i}`} x={r1(x)} y={r1(y)} width={5} height={1.6} rx={0.8} fill={i % 2 ? "#4a2a1c" : "#6b3f2a"} transform={`rotate(${Math.round(ctx.rand() * 180)} ${r1(x)} ${r1(y)})`} />),
      );
      break;
    case "berries":
      ringPoints(ctx, cx, cy, R, r, 9, 0.62).forEach(([x, y], i) => {
        items.push(<Strawberry key={i} ctx={ctx} x={x} y={y - 7} s={0.95} color={accent} />);
        if (i % 3 === 0) items.push(<Leaf key={`l${i}`} ctx={ctx} x={x - 16} y={y - 4} s={0.6} rotate={-15} />);
      });
      items.push(<Strawberry key="cb" ctx={ctx} x={cx} y={cy - 8} s={1.2} color={accent} />);
      break;
    case "chocolate":
      ringPoints(ctx, cx, cy, R, r, 7, 0.62).forEach(([x, y], i) => {
        const h = 22 + ctx.rand() * 10;
        items.push(
          <g key={i}>
            <path d={`M${r1(x - 7)} ${r1(y)} L${r1(x + 1)} ${r1(y - h)} L${r1(x + 9)} ${r1(y + 1)} Z`} fill={i % 2 ? accent : lighten(accent, 0.18)} />
            <path d={`M${r1(x + 1)} ${r1(y - h)} L${r1(x + 9)} ${r1(y + 1)} L${r1(x + 4)} ${r1(y)} Z`} fill="#ffffff" opacity={0.12} />
          </g>,
        );
        items.push(<Sphere key={`t${i}`} ctx={ctx} x={x + 13} y={y - 4} r={5.2} color={darken(accent, 0.05)} />);
      });
      // chocolate curls
      scatter(5, 0.4).forEach(([x, y], i) =>
        items.push(<path key={`cu${i}`} d={`M${r1(x - 6)} ${r1(y)} c 2 -5 9 -5 9 0 c 0 4 -6 4 -6 1`} stroke={lighten(accent, 0.25)} strokeWidth={2.2} fill="none" strokeLinecap="round" />),
      );
      break;
    case "rosettes":
      ringPoints(ctx, cx, cy, R, r, 10, 0.78).forEach(([x, y], i) => items.push(<Rosette key={i} ctx={ctx} x={x} y={y - 3} color={base} />));
      break;
    case "flowers":
      ringPoints(ctx, cx, cy, R, r, 5, 0.42).forEach(([x, y], i) => {
        items.push(<Leaf key={`l${i}`} ctx={ctx} x={x + 5} y={y - 3} s={0.85} rotate={-25 + i * 35} />);
        items.push(<Rose key={i} ctx={ctx} x={x} y={y - 8} s={1 + (i % 2) * 0.2} color={accent} />);
      });
      // scattered petals + pistachio
      scatter(18, 0.88).forEach(([x, y], i) =>
        items.push(
          i % 3 === 0 ? (
            <rect key={`p${i}`} x={r1(x)} y={r1(y)} width={4} height={2} rx={1} fill="#8fb357" transform={`rotate(${Math.round(ctx.rand() * 180)} ${r1(x)} ${r1(y)})`} />
          ) : (
            <ellipse key={`p${i}`} cx={r1(x)} cy={r1(y)} rx={3} ry={1.8} fill={lighten(accent, 0.25)} transform={`rotate(${Math.round(ctx.rand() * 180)} ${r1(x)} ${r1(y)})`} />
          ),
        ),
      );
      break;
    case "goldleaf":
      ringPoints(ctx, cx, cy, R, r, 6, 0.55).forEach(([x, y], i) => items.push(<GoldFlake key={i} ctx={ctx} x={x} y={y - 4} rotate={i * 47} />));
      [
        [-20, -3, 5],
        [6, 5, 4.2],
        [24, -4, 3.4],
        [-6, -8, 2.8],
      ].forEach(([dx, dy, rr], i) => items.push(<Sphere key={`pe${i}`} ctx={ctx} x={cx + dx} y={cy + dy - 2} r={rr} color="#fbf6ec" />));
      break;
    case "sprinkles": {
      const colors = ["#f28aa0", "#f6c343", "#7cc3e8", "#e07436", "#ffffff", "#9ad19a", "#b58be0"];
      scatter(46).forEach(([x, y], i) =>
        items.push(<rect key={i} x={r1(x)} y={r1(y)} width={6} height={2.2} rx={1.1} fill={colors[i % colors.length]} transform={`rotate(${Math.round(ctx.rand() * 180)} ${r1(x)} ${r1(y)})`} />),
      );
      break;
    }
    case "nuts":
      // caramel drizzle + praline shards
      items.push(
        <path
          key="drizzle"
          d={`M${cx - R * 0.7} ${cy - 2} q ${R * 0.2} -10 ${R * 0.4} 0 t ${R * 0.4} 0 t ${R * 0.4} 0 t ${R * 0.2} 0`}
          stroke={lighten(accent, 0.2)}
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
          opacity={0.9}
        />,
      );
      scatter(26, 0.8).forEach(([x, y], i) =>
        items.push(
          <path
            key={i}
            d={`M${r1(x)} ${r1(y)} l5 -3 l3 4 l-4 3 z`}
            fill={i % 3 ? accent : lighten(accent, 0.3)}
            stroke={lighten(accent, 0.45)}
            strokeWidth={0.4}
            transform={`rotate(${Math.round(ctx.rand() * 180)} ${r1(x)} ${r1(y)})`}
          />,
        ),
      );
      ringPoints(ctx, cx, cy, R, r, 6, 0.8).forEach(([x, y], i) => items.push(<Rosette key={`r${i}`} ctx={ctx} x={x} y={y - 2} s={0.85} color={lighten(base, 0.2)} />));
      break;
    case "kaju":
      ringPoints(ctx, cx, cy, R, r, 7, 0.64).forEach(([x, y], i) => {
        items.push(
          <g key={i}>
            <path d={`M${r1(x)} ${r1(y - 14)} l12 7 l-12 7 l-12 -7 z`} fill={ref(ctx, "silver")} stroke="#a9a196" strokeWidth={0.6} />
            <path d={`M${r1(x)} ${r1(y - 14)} l12 7 l-12 1.5 z`} fill="#ffffff" opacity={0.5} />
          </g>,
        );
      });
      items.push(<path key="kc" d={`M${cx} ${cy - 18} l15 9 l-15 9 l-15 -9 z`} fill={ref(ctx, "silver")} stroke="#a9a196" />);
      scatter(14, 0.85).forEach(([x, y], i) => items.push(<rect key={`p${i}`} x={r1(x)} y={r1(y)} width={4} height={1.8} rx={0.9} fill="#8fb357" transform={`rotate(${Math.round(ctx.rand() * 180)} ${r1(x)} ${r1(y)})`} />));
      break;
    case "saffron":
      ringPoints(ctx, cx, cy, R, r, 7, 0.62).forEach(([x, y], i) => {
        items.push(
          <g key={i}>
            <ellipse cx={r1(x)} cy={r1(y - 2)} rx={11} ry={5.5} fill="#1c100a" opacity={0.08} />
            <ellipse cx={r1(x)} cy={r1(y - 5)} rx={11} ry={6} fill="#fff7e2" stroke="#ead7a6" strokeWidth={0.8} />
            <ellipse cx={r1(x)} cy={r1(y - 6)} rx={7} ry={3.4} fill="#f6dc93" />
            <ellipse cx={r1(x - 3)} cy={r1(y - 8)} rx={3} ry={1.2} fill="#ffffff" opacity={0.7} />
          </g>,
        );
      });
      scatter(34).forEach(([x, y], i) => {
        const pista = i % 2 === 0;
        items.push(
          <rect
            key={`s${i}`}
            x={r1(x)}
            y={r1(y)}
            width={pista ? 5 : 7}
            height={pista ? 2.2 : 0.9}
            rx={1}
            fill={pista ? "#8fb357" : "#d4410f"}
            transform={`rotate(${Math.round(ctx.rand() * 180)} ${r1(x)} ${r1(y)})`}
          />,
        );
      });
      items.push(<Rose key="rp" ctx={ctx} x={cx} y={cy - 6} s={0.7} color="#d9707f" />);
      break;
    case "candles":
      [-34, 0, 34].forEach((dx, i) => {
        const x = cx + dx;
        const y = cy + (i === 1 ? -4 : 2);
        const stripe = ["#f28aa0", "#f6c343", "#7cc3e8"][i];
        items.push(
          <g key={i}>
            <circle cx={x} cy={y - 48} r={16} fill={ref(ctx, "glow")} />
            <rect x={x - 3.5} y={y - 38} width={7} height={38} rx={2} fill="#fffaf2" />
            <path d={`M${x - 3.5} ${y - 30} l7 -5 v5 l-7 5 z M${x - 3.5} ${y - 16} l7 -5 v5 l-7 5 z`} fill={stripe} />
            <rect x={x + 1} y={y - 38} width={2.5} height={38} fill="#1c100a" opacity={0.08} />
            <path d={`M${x} ${y - 54} c 5 6 5 11 0 13 c -5 -2 -5 -7 0 -13 z`} fill="#f6b73c" />
            <path d={`M${x} ${y - 48} c 2 3 2 5 0 6 c -2 -1 -2 -3 0 -6 z`} fill="#fff4cc" />
          </g>,
        );
      });
      ringPoints(ctx, cx, cy, R, r, 9, 0.82).forEach(([x, y], i) => items.push(<Rosette key={`d${i}`} ctx={ctx} x={x} y={y - 2} s={0.75} color={lighten(accent, 0.55)} />));
      scatter(20, 0.5).forEach(([x, y], i) =>
        items.push(<rect key={`sp${i}`} x={r1(x)} y={r1(y)} width={5} height={1.8} rx={0.9} fill={["#7cc3e8", "#f6c343", "#ffffff", accent][i % 4]} transform={`rotate(${Math.round(ctx.rand() * 180)} ${r1(x)} ${r1(y)})`} />),
      );
      break;
    case "hearts":
      ringPoints(ctx, cx, cy, R, r, 5, 0.55).forEach(([x, y], i) => items.push(<Heart key={i} ctx={ctx} x={x} y={y - 9} s={1.1} color={i % 2 ? accent : lighten(accent, 0.25)} />));
      break;
    default:
      break;
  }
  return <g>{items}</g>;
}

/** Band of a cylinder side, between two heights (e.g. ribbons or crumbs). */
function SideBand({ cx = 200, y1, y2, R, r, fill, opacity = 1 }: { cx?: number; y1: number; y2: number; R: number; r: number; fill: string; opacity?: number }) {
  return (
    <path
      d={`M${cx - R} ${y1} L${cx - R} ${y2} A${R} ${r} 0 0 0 ${cx + R} ${y2} L${cx + R} ${y1} A${R} ${r} 0 0 1 ${cx - R} ${y1} Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}

function BeadBorder({ ctx, cx = 200, cy, R, r, color, size = 5, count = 16 }: { ctx: Ctx; cx?: number; cy: number; R: number; r: number; color: string; size?: number; count?: number }) {
  return (
    <g>
      {frontArc(cx, cy, R, r, count, 0.02).map(([x, y], i) => (
        <Sphere key={i} ctx={ctx} x={x} y={y} r={size} color={color} />
      ))}
    </g>
  );
}

/** Glossy ganache drip hanging from the front edge of a cylinder's top. */
function Drip({ ctx, cx = 200, top, R, r, color }: { ctx: Ctx; cx?: number; top: number; R: number; r: number; color: string }) {
  const depths = [16, 30, 12, 24, 36, 14, 26, 18, 32, 12, 22];
  const n = depths.length;
  const edgeY = (x: number) => top + r * Math.sqrt(Math.max(0, 1 - ((x - cx) / R) ** 2));
  const w = (2 * R) / n;
  const gid = newId(ctx, "drip");
  let d = `M${cx - R} ${top} `;
  for (let i = 0; i < n; i++) {
    const x0 = cx - R + i * w;
    const xc = x0 + w / 2;
    const dw = w * 0.28;
    const depth = depths[i] * (R / 94);
    d += `L${r1(xc - dw)} ${r1(edgeY(xc - dw) + 2)} L${r1(xc - dw)} ${r1(edgeY(xc - dw) + depth)} A${r1(dw)} ${r1(dw)} 0 0 0 ${r1(xc + dw)} ${r1(edgeY(xc + dw) + depth)} L${r1(xc + dw)} ${r1(edgeY(xc + dw) + 2)} `;
    d += `L${r1(x0 + w)} ${r1(edgeY(x0 + w) + 4)} `;
  }
  d += `L${cx + R} ${top} A${R} ${r} 0 0 0 ${cx - R} ${top} Z`;
  return (
    <g>
      <defs>
        <Linear id={gid} stops={[[0, darken(color, 0.25)], [0.35, lighten(color, 0.18)], [0.65, color], [1, darken(color, 0.3)]]} />
      </defs>
      <path d={d} fill={`url(#${gid})`} />
      <ellipse cx={cx} cy={top} rx={R} ry={r} fill={color} />
      <ellipse cx={cx - R * 0.22} cy={top - r * 0.15} rx={R * 0.5} ry={r * 0.35} fill="#ffffff" opacity={0.14} />
      <path d={`M${cx - R * 0.6} ${top + r * 0.75} q ${R * 0.3} ${r * 0.35} ${R * 0.6} ${r * 0.25}`} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  );
}

/* ── Product kinds ───────────────────────────────────────────────────────── */

type KindProps = { ctx: Ctx; spec: ArtSpec };

function RoundCake({ ctx, spec }: KindProps) {
  const top = 150;
  const bottom = 238;
  const R = 96;
  const r = 17;
  const band = spec.layer ?? darken(spec.base, 0.2);
  return (
    <g>
      <CakeStand ctx={ctx} />
      <Cylinder ctx={ctx} top={top} bottom={bottom} R={R} r={r} side={darken(spec.base, 0.04)} face={lighten(spec.base, 0.1)} />
      <SideBand y1={194} y2={203} R={R} r={r} fill={band} opacity={0.9} />
      <SideBand y1={194} y2={196} R={R} r={r} fill="#ffffff" opacity={0.25} />
      <BeadBorder ctx={ctx} cy={bottom - 4} R={R} r={r} color={lighten(spec.base, 0.2)} size={5.5} count={18} />
      <Toppings ctx={ctx} topping={spec.topping ?? "none"} cy={top} R={R} r={r} accent={spec.accent} base={spec.base} />
    </g>
  );
}

function DripCake({ ctx, spec }: KindProps) {
  const top = 146;
  const bottom = 238;
  const R = 94;
  const r = 17;
  return (
    <g>
      <CakeStand ctx={ctx} />
      <Cylinder ctx={ctx} top={top} bottom={bottom} R={R} r={r} side={spec.base} face={spec.base} />
      {spec.layer && <SideBand y1={204} y2={212} R={R} r={r} fill={spec.layer} opacity={0.5} />}
      <Drip ctx={ctx} top={top} R={R} r={r} color={spec.accent} />
      <BeadBorder ctx={ctx} cy={bottom - 4} R={R} r={r} color={darken(spec.accent, 0.02)} size={5} count={18} />
      <Toppings ctx={ctx} topping={spec.topping ?? "none"} cy={top} R={R} r={r} accent={lighten(spec.accent, 0.1)} base={spec.base} />
    </g>
  );
}

/** Two-tier designer cake. `layer` adds a chocolate drip to the top tier. */
function TieredCake({ ctx, spec }: KindProps) {
  const side = darken(spec.base, 0.03);
  const face = lighten(spec.base, 0.15);
  const tiers = [
    { top: 176, bottom: 238, R: 92, r: 16 },
    { top: 112, bottom: 176, R: 62, r: 11 },
  ];
  const roses = spec.topping === "flowers";
  const decor: ReactNode[] = [];
  if (roses) {
    const cascade: [number, number, number][] = [
      [238, 116, 1.25],
      [222, 130, 0.95],
      [252, 150, 1.05],
      [240, 168, 1.3],
      [270, 186, 1.1],
      [284, 208, 1.25],
      [262, 224, 0.95],
    ];
    cascade.forEach(([x, y, s], i) => {
      decor.push(<Leaf key={`l${i}`} ctx={ctx} x={x - 15} y={y + 2} s={0.85} rotate={150 + i * 12} />);
      decor.push(<Rose key={i} ctx={ctx} x={x} y={y} s={s} color={i % 3 === 1 ? lighten(spec.accent, 0.25) : spec.accent} />);
    });
    // baby's breath
    for (let i = 0; i < 16; i++) {
      const [x, y] = cascade[i % cascade.length];
      decor.push(<circle key={`b${i}`} cx={r1(x - 14 + ctx.rand() * 28)} cy={r1(y - 12 + ctx.rand() * 20)} r={1.4} fill="#ffffff" />);
    }
  } else {
    const patches: [number, number][] = [
      [168, 136],
      [222, 148],
      [196, 160],
      [140, 200],
      [250, 210],
      [196, 220],
      [168, 212],
    ];
    patches.forEach(([x, y], i) => decor.push(<GoldFlake key={i} ctx={ctx} x={x} y={y} s={1.3} rotate={i * 40} />));
    decor.push(<Rose key="f" ctx={ctx} x={200} y={102} s={1.5} color="#fbf3e6" />);
    decor.push(<Leaf key="fl" ctx={ctx} x={208} y={104} s={0.9} rotate={-20} />);
  }
  return (
    <g>
      <CakeStand ctx={ctx} />
      {tiers.map((t, i) => (
        <g key={i}>
          <Cylinder ctx={ctx} top={t.top} bottom={t.bottom} R={t.R} r={t.r} side={side} face={face} />
          <SideBand y1={t.bottom - 9} y2={t.bottom - 2} R={t.R} r={t.r} fill={ref(ctx, "gold")} />
          <BeadBorder ctx={ctx} cy={t.top + 1} R={t.R - 2} r={t.r - 1} color={lighten(spec.base, 0.4)} size={3.6} count={i === 0 ? 18 : 13} />
          {i === 1 && spec.layer && <Drip ctx={ctx} top={t.top} R={t.R} r={t.r} color={spec.layer} />}
        </g>
      ))}
      {decor}
    </g>
  );
}

function HeartCake({ ctx, spec }: KindProps) {
  const heart = "M0 -42 C -22 -96 -118 -84 -106 -8 C -98 42 -32 72 0 104 C 32 72 98 42 106 -8 C 118 -84 22 -96 0 -42 Z";
  const sideColor = spec.layer ?? darken(spec.base, 0.15);
  const steps = 18;
  const topId = newId(ctx, "heartTop");
  const layers: ReactNode[] = [];
  for (let i = steps; i >= 1; i--) {
    const shade = i < 3 ? spec.base : i > steps - 3 ? darken(sideColor, 0.15) : sideColor;
    layers.push(<path key={i} d={heart} transform={`translate(200 ${150 + i * 2.4}) scale(0.92 0.5)`} fill={shade} stroke={shade} strokeWidth={4} />);
  }
  const beads: ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const t = (i / 26) * Math.PI * 2;
    const hx = 16 * Math.sin(t) ** 3;
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    beads.push(<Sphere key={i} ctx={ctx} x={200 + hx * 5.6} y={154 + hy * 2.9} r={3.4} color={lighten(spec.base, 0.35)} />);
  }
  return (
    <g>
      <Board ctx={ctx} y={236} rx={140} ry={26} />
      <defs>
        <Radial id={topId} cx={0.45} cy={0.4} r={0.7} stops={[[0, lighten(spec.base, 0.35)], [1, spec.base]]} />
      </defs>
      {layers}
      {/* red velvet crumb at the base */}
      <path d={heart} transform="translate(200 193) scale(0.93 0.5)" fill="none" stroke={darken(sideColor, 0.1)} strokeWidth={6} strokeDasharray="2 3" opacity={0.6} />
      <path d={heart} transform="translate(200 150) scale(0.92 0.5)" fill={`url(#${topId})`} />
      {beads}
      <Toppings ctx={ctx} topping={spec.topping ?? "none"} cy={152} R={60} r={18} accent={spec.accent} base={spec.base} />
      <Rose ctx={ctx} x={200} y={142} s={1.5} color={spec.layer ?? "#b3122e"} />
      <Leaf ctx={ctx} x={208} y={146} s={0.8} rotate={-10} />
    </g>
  );
}

function PhotoCake({ ctx, spec }: KindProps) {
  const side = darken(spec.base, 0.06);
  const face = lighten(spec.base, 0.2);
  const frontId = newId(ctx, "front");
  const beads = (y: number, x0: number, x1: number, n: number, color: string, size: number) =>
    Array.from({ length: n }, (_, i) => <Sphere key={`${y}-${i}`} ctx={ctx} x={x0 + ((x1 - x0) * i) / (n - 1)} y={y} r={size} color={color} />);
  const balloons: [number, number, string][] = [
    [150, 140, "#f28aa0"],
    [176, 134, "#f6c343"],
    [206, 138, "#7cc3e8"],
    [234, 132, "#e07436"],
    [258, 142, "#b58be0"],
  ];
  return (
    <g>
      <ContactShadow ctx={ctx} y={258} rx={150} ry={10} strength={0.3} />
      <path d="M58 236 L342 236 L330 254 L70 254 Z" fill={ref(ctx, "goldH")} />
      <path d="M86 214 L314 214 L342 236 L58 236 Z" fill={ref(ctx, "gold")} />
      <defs>
        <Linear id={frontId} stops={[[0, darken(side, 0.12)], [0.3, lighten(side, 0.12)], [0.75, side], [1, darken(side, 0.18)]]} />
      </defs>
      <rect x={90} y={168} width={220} height={58} fill={`url(#${frontId})`} />
      <path d="M118 120 L282 120 L310 168 L90 168 Z" fill={face} />
      {/* the printed photo */}
      <path d="M132 127 L268 127 L289 162 L111 162 Z" fill="#dff0f8" />
      <path d="M111 162 L132 127 L268 127 L289 162 Z" fill="none" stroke={spec.accent} strokeWidth={3} strokeLinejoin="round" />
      {balloons.map(([x, y, color], i) => (
        <g key={i}>
          <path d={`M${x} ${y + 9} q -3 6 1 12`} stroke="#9a8f80" strokeWidth={0.7} fill="none" />
          <ellipse cx={x} cy={y} rx={8} ry={10} fill={color} />
          <ellipse cx={x} cy={y} rx={8} ry={10} fill={ref(ctx, "shade")} />
        </g>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={`cf${i}`} x={r1(122 + ctx.rand() * 156)} y={r1(130 + ctx.rand() * 28)} width={3} height={1.6} fill={["#f28aa0", "#f6c343", "#7cc3e8", "#e07436"][i % 4]} transform={`rotate(${Math.round(ctx.rand() * 180)} 200 145)`} opacity={0.85} />
      ))}
      {beads(168, 94, 306, 22, lighten(spec.base, 0.3), 4.6)}
      {beads(222, 96, 304, 22, spec.accent, 4.4)}
      <path d="M118 120 L282 120" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
    </g>
  );
}

function MiniCake({ ctx, spec }: KindProps) {
  const R = 64;
  const r = 12;
  const top = 168;
  const bottom = 232;
  return (
    <g>
      <Plate ctx={ctx} y={238} rx={98} ry={17} />
      <Cylinder ctx={ctx} top={top} bottom={bottom} R={R} r={r} side={darken(spec.base, 0.04)} face={lighten(spec.base, 0.12)} />
      {spec.layer && <SideBand y1={198} y2={206} R={R} r={r} fill={spec.layer} />}
      <BeadBorder ctx={ctx} cy={top + 1} R={R - 2} r={r - 1} color={lighten(spec.base, 0.35)} size={4} count={13} />
      <BeadBorder ctx={ctx} cy={bottom - 3} R={R} r={r} color={lighten(spec.base, 0.22)} size={4} count={13} />
      <Toppings ctx={ctx} topping={spec.topping ?? "none"} cy={top} R={R} r={r} accent={spec.accent} base={spec.base} />
    </g>
  );
}

function NanoCakes({ ctx, spec }: KindProps) {
  const cakes = [
    { cx: 146, base: spec.base },
    { cx: 254, base: lighten(spec.base, 0.35) },
  ];
  return (
    <g>
      <ContactShadow ctx={ctx} y={252} rx={140} ry={8} strength={0.3} />
      <rect x={66} y={228} width={268} height={22} rx={11} fill={ctx.dark ? ref(ctx, "gold") : ref(ctx, "porcelain")} />
      <rect x={66} y={244} width={268} height={6} rx={3} fill="#1c100a" opacity={0.06} />
      {cakes.map(({ cx, base }, i) => (
        <g key={i}>
          <Cylinder ctx={ctx} cx={cx} top={180} bottom={230} R={46} r={9} side={darken(base, 0.04)} face={lighten(base, 0.12)} />
          <BeadBorder ctx={ctx} cx={cx} cy={181} R={44} r={8} color={lighten(base, 0.35)} size={3.3} count={10} />
          <BeadBorder ctx={ctx} cx={cx} cy={226} R={46} r={9} color={spec.accent} size={3} count={11} />
          {spec.topping === "sprinkles" && <Toppings ctx={ctx} topping="sprinkles" cx={cx} cy={180} R={46} r={9} accent={spec.accent} base={base} />}
          <line x1={cx} y1={176} x2={cx} y2={146} stroke="#c69a2c" strokeWidth={1.6} />
          <Heart ctx={ctx} x={cx} y={130} s={2.4} color={i === 0 ? spec.accent : lighten(spec.accent, 0.2)} />
        </g>
      ))}
    </g>
  );
}

function Pastries({ ctx, spec }: KindProps) {
  const layer = spec.layer ?? lighten(spec.base, 0.6);
  const xs = [118, 200, 282];
  const colors = [spec.base, lighten(spec.base, 0.25), darken(spec.base, 0.08)];
  return (
    <g>
      <ContactShadow ctx={ctx} y={256} rx={150} ry={9} strength={0.3} />
      <path d="M44 240 L356 240 L344 256 L56 256 Z" fill={ctx.dark ? ref(ctx, "goldH") : ref(ctx, "porcelainH")} />
      <path d="M64 222 L336 222 L356 240 L44 240 Z" fill={ctx.dark ? ref(ctx, "gold") : ref(ctx, "porcelain")} />
      {xs.map((x, i) => {
        const top = colors[i];
        const fid = newId(ctx, "pf");
        return (
          <g key={i}>
            <defs>
              <Linear id={fid} stops={[[0, darken(layer, 0.08)], [0.4, lighten(layer, 0.2)], [1, darken(layer, 0.1)]]} />
            </defs>
            <path d={`M${x - 36} 228 L${x + 36} 228 L${x + 32} 236 L${x - 32} 236 Z`} fill="#f2e4cf" />
            <rect x={x - 34} y={176} width={68} height={52} fill={`url(#${fid})`} />
            {[0, 1, 2].map((k) => (
              <rect key={k} x={x - 34} y={184 + k * 15} width={68} height={6} fill={top} opacity={0.92} />
            ))}
            <path d={`M${x - 34} 176 L${x + 34} 176 L${x + 24} 162 L${x - 24} 162 Z`} fill={lighten(top, 0.12)} />
            {/* glaze drips */}
            <path d={`M${x - 34} 176 L${x + 34} 176 L${x + 34} 181 q -4 6 -8 0 q -6 8 -12 0 q -5 5 -10 0 q -6 7 -12 0 q -5 6 -10 0 q -3 4 -6 0 Z`} fill={top} />
            <Rosette ctx={ctx} x={x} y={160} s={1.05} color={lighten(top, 0.55)} />
            <Sphere ctx={ctx} x={x} y={150} r={4.8} color={spec.topping === "chocolate" ? spec.accent : "#c8102e"} />
            {spec.topping === "sprinkles" &&
              [0, 1, 2, 3, 4].map((k) => (
                <rect
                  key={k}
                  x={x - 18 + k * 8}
                  y={166 + (k % 2) * 3}
                  width={5}
                  height={2}
                  rx={1}
                  fill={["#7cc3e8", "#f6c343", "#ffffff", "#9ad19a", spec.accent][k]}
                  transform={`rotate(${Math.round(ctx.rand() * 160)} ${x - 18 + k * 8} ${166 + (k % 2) * 3})`}
                />
              ))}
          </g>
        );
      })}
    </g>
  );
}

function Cookie({ ctx, x, y, rx, ry, spec }: { ctx: Ctx; x: number; y: number; rx: number; ry: number; spec: ArtSpec }) {
  const gid = newId(ctx, "cookie");
  const bits: ReactNode[] = [];
  const count = spec.topping === "sprinkles" ? 16 : 9;
  for (let i = 0; i < count; i++) {
    const angle = ctx.rand() * Math.PI * 2;
    const dist = Math.sqrt(ctx.rand()) * 0.72;
    const cx = x + rx * dist * Math.cos(angle);
    const cy = y + ry * dist * Math.sin(angle);
    const rot = Math.round(ctx.rand() * 180);
    if (spec.topping === "nuts") {
      bits.push(<ellipse key={i} cx={r1(cx)} cy={r1(cy)} rx={4} ry={1.8} fill={spec.accent} stroke={lighten(spec.accent, 0.3)} strokeWidth={0.4} transform={`rotate(${rot} ${r1(cx)} ${r1(cy)})`} />);
    } else if (spec.topping === "sprinkles") {
      bits.push(<rect key={i} x={r1(cx)} y={r1(cy)} width={4} height={1.6} rx={0.8} fill={spec.accent} opacity={0.95} transform={`rotate(${rot} ${r1(cx)} ${r1(cy)})`} />);
    } else {
      bits.push(
        <g key={i}>
          <path d={`M${r1(cx - 4)} ${r1(cy + 1)} q 2 -5 5 -4 q 4 1 3 5 q -4 2 -8 -1 z`} fill={spec.accent} />
          <ellipse cx={r1(cx - 0.5)} cy={r1(cy - 1.8)} rx={1.4} ry={0.7} fill="#ffffff" opacity={0.35} />
        </g>,
      );
    }
  }
  return (
    <g>
      <defs>
        <Radial id={gid} cx={0.45} cy={0.4} r={0.62} stops={[[0, lighten(spec.base, 0.18)], [0.7, spec.base], [1, darken(spec.base, 0.18)]]} />
      </defs>
      <ellipse cx={x} cy={y + 6} rx={rx} ry={ry} fill={darken(spec.base, 0.28)} />
      <ellipse cx={x} cy={y + 3} rx={rx} ry={ry} fill={darken(spec.base, 0.14)} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${gid})`} />
      <path
        d={`M${x - rx * 0.45} ${y - 2} q ${rx * 0.2} 4 ${rx * 0.4} 0 M${x + rx * 0.08} ${y + ry * 0.35} q ${rx * 0.15} -3 ${rx * 0.35} 1 M${x - rx * 0.1} ${y - ry * 0.5} q ${rx * 0.1} 2 ${rx * 0.25} 0`}
        stroke={darken(spec.base, 0.22)}
        strokeWidth={1.1}
        fill="none"
        opacity={0.55}
      />
      {bits}
    </g>
  );
}

function Cookies({ ctx, spec }: KindProps) {
  return (
    <g>
      <Plate ctx={ctx} y={236} rx={150} ry={26} brass={spec.background === "saffron"} />
      {[0, 1, 2, 3].map((i) => (
        <Cookie key={i} ctx={ctx} x={200 + (i % 2 ? 5 : -4)} y={212 - i * 15} rx={56} ry={17} spec={spec} />
      ))}
      <Cookie ctx={ctx} x={106} y={234} rx={44} ry={13} spec={spec} />
      <Cookie ctx={ctx} x={294} y={236} rx={44} ry={13} spec={spec} />
    </g>
  );
}

function Namkeen({ ctx, spec }: KindProps) {
  const pieces: ReactNode[] = [];
  const palette = [spec.base, spec.base, lighten(spec.base, 0.25), spec.accent, "#c98b4b", "#6b8e23", darken(spec.base, 0.15), "#e9c27f"];
  // pieces fill a mound that rises above the bowl rim
  for (let i = 0; i < 230; i++) {
    const x = 96 + ctx.rand() * 208;
    const t = (x - 200) / 104;
    const moundTop = 178 - 34 * Math.max(0, 1 - t * t);
    const y = moundTop + ctx.rand() * (190 - moundTop);
    const color = palette[i % palette.length];
    const rot = Math.round(ctx.rand() * 180);
    pieces.push(
      i % 3 === 0 ? (
        <rect key={i} x={r1(x)} y={r1(y)} width={9} height={2.4} rx={1.2} fill={color} transform={`rotate(${rot} ${r1(x)} ${r1(y)})`} />
      ) : (
        <circle key={i} cx={r1(x)} cy={r1(y)} r={r1(2 + ctx.rand() * 2.4)} fill={color} />
      ),
    );
  }
  const bowlId = newId(ctx, "bowl");
  return (
    <g>
      <ContactShadow ctx={ctx} y={258} rx={110} ry={9} strength={0.32} />
      <defs>
        <Linear id={bowlId} stops={[[0, "#7a5718"], [0.28, "#e9cd78"], [0.5, "#c69a2c"], [0.8, "#a77d20"], [1, "#6b4f1c"]]} />
      </defs>
      <ellipse cx={200} cy={252} rx={50} ry={9} fill={ref(ctx, "goldH")} />
      <path d="M86 182 C 92 236 140 256 200 256 C 260 256 308 236 314 182 Z" fill={`url(#${bowlId})`} />
      <path d="M100 190 C 108 228 146 244 178 248 C 140 234 118 214 112 190 Z" fill="#ffffff" opacity={0.22} />
      <path d="M120 222 C 160 240 240 240 280 222" stroke="#5c3f12" strokeOpacity={0.35} strokeWidth={1} fill="none" />
      <ellipse cx={200} cy={182} rx={114} ry={20} fill={darken(spec.base, 0.35)} />
      <path d={`M96 184 Q 200 120 304 184 Z`} fill={darken(spec.base, 0.15)} />
      {pieces}
      <ellipse cx={200} cy={182} rx={114} ry={20} fill="none" stroke="#f3dc8c" strokeWidth={3} />
      <path d="M86 182 A114 20 0 0 0 314 182" fill="none" stroke="#fff3c4" strokeOpacity={0.6} strokeWidth={1.2} />
      {[
        [96, 262],
        [312, 258],
        [326, 266],
        [80, 268],
        [300, 270],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.8} fill={palette[i + 2]} />
      ))}
    </g>
  );
}

function GiftBox({ ctx, spec }: KindProps) {
  const box = spec.base;
  const ribbon = spec.accent;
  const boxId = newId(ctx, "box");
  const cookieSpec: ArtSpec = { kind: "cookies", base: "#b07a4f", accent: "#2b160c", topping: "chips" };
  return (
    <g>
      <ContactShadow ctx={ctx} y={252} rx={120} ry={10} strength={0.35} />
      <defs>
        <Linear id={boxId} stops={[[0, lighten(box, 0.12)], [0.65, box], [1, darken(box, 0.35)]]} />
      </defs>
      <rect x={110} y={140} width={180} height={108} fill={`url(#${boxId})`} />
      <rect x={100} y={118} width={200} height={28} fill={lighten(box, 0.1)} />
      <rect x={100} y={146} width={200} height={6} fill="#000000" opacity={0.2} />
      <rect x={188} y={118} width={24} height={130} fill={ref(ctx, "goldH")} />
      <rect x={100} y={127} width={200} height={10} fill={ref(ctx, "gold")} />
      <path d="M200 118 C 170 86 138 96 158 116 Z" fill={ref(ctx, "gold")} />
      <path d="M200 118 C 230 86 262 96 242 116 Z" fill={ref(ctx, "gold")} />
      <path d="M200 118 C 176 100 166 106 172 116 Z M200 118 C 224 100 234 106 228 116 Z" fill="#000000" opacity={0.18} />
      <Sphere ctx={ctx} x={200} y={118} r={9} color={ribbon} />
      <circle cx={200} cy={196} r={26} fill="none" stroke={ribbon} strokeWidth={1.5} />
      <circle cx={200} cy={196} r={21} fill={lighten(box, 0.1)} stroke={ribbon} strokeWidth={0.8} />
      <text x={200} y={203} textAnchor="middle" fontFamily="Georgia, serif" fontSize={19} fill={ribbon} fontStyle="italic">
        Mr.C
      </text>
      <Cookie ctx={ctx} x={98} y={244} rx={40} ry={12} spec={cookieSpec} />
      <Cookie ctx={ctx} x={304} y={246} rx={38} ry={11} spec={{ ...cookieSpec, base: "#f0d9a8", accent: "#7fa650", topping: "nuts" }} />
    </g>
  );
}

function MithaiCake({ ctx, spec }: KindProps) {
  const top = 150;
  const bottom = 238;
  const R = 96;
  const r = 17;
  const crumbs: ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const x = 200 - R + 4 + ctx.rand() * (2 * R - 8);
    const edge = r * Math.sqrt(Math.max(0, 1 - ((x - 200) / R) ** 2));
    const y = bottom - 22 + edge + ctx.rand() * 16;
    crumbs.push(<circle key={i} cx={r1(x)} cy={r1(y)} r={r1(1.3 + ctx.rand() * 1.7)} fill={i % 5 === 0 ? "#d4410f" : i % 4 ? "#8fb357" : "#c9a227"} />);
  }
  return (
    <g>
      {spec.background === "saffron" || spec.background === "gold" ? <Board ctx={ctx} y={240} rx={136} ry={23} /> : <CakeStand ctx={ctx} />}
      <Cylinder ctx={ctx} top={top} bottom={bottom} R={R} r={r} side={darken(spec.base, 0.03)} face={lighten(spec.base, 0.12)} />
      {frontArc(200, top + 22, R, r, 9, 0.06).map(([x, y], i) => (
        <path key={i} d={`M${r1(x - 10)} ${r1(y - 6)} q 10 14 20 0`} stroke={ref(ctx, "goldH")} strokeWidth={2.2} fill="none" />
      ))}
      {frontArc(200, top + 31, R, r, 9, 0.06).map(([x, y], i) => (
        <Sphere key={`p${i}`} ctx={ctx} x={x} y={y} r={2.6} color="#d4ab4a" />
      ))}
      {crumbs}
      <BeadBorder ctx={ctx} cy={top + 1} R={R - 3} r={r - 1} color={lighten(spec.base, 0.4)} size={4.5} count={18} />
      {spec.topping === "berries" ? (
        <g>
          {ringPoints(ctx, 200, top, R, r, 7, 0.6).map(([x, y], i) => (
            <g key={i}>
              <Sphere ctx={ctx} x={x} y={y - 8} r={10} color={spec.accent} />
              <rect x={r1(x - 4)} y={r1(y - 19)} width={4} height={1.8} rx={0.9} fill="#8fb357" transform={`rotate(-30 ${r1(x - 4)} ${r1(y - 19)})`} />
              <rect x={r1(x + 1)} y={r1(y - 18)} width={3.4} height={1.2} fill="#e6e3dc" />
            </g>
          ))}
          <Sphere ctx={ctx} x={200} y={top - 9} r={12} color={spec.accent} />
        </g>
      ) : (
        <Toppings ctx={ctx} topping={spec.topping ?? "none"} cy={top} R={R} r={r} accent={spec.accent} base={spec.base} />
      )}
    </g>
  );
}

function renderKind(ctx: Ctx, spec: ArtSpec): ReactNode {
  const props = { ctx, spec };
  switch (spec.kind) {
    case "round":
      return <RoundCake {...props} />;
    case "drip":
      return <DripCake {...props} />;
    case "tiered":
      return <TieredCake {...props} />;
    case "heart":
      return <HeartCake {...props} />;
    case "photo":
      return <PhotoCake {...props} />;
    case "mithai":
      return <MithaiCake {...props} />;
    case "mini":
      return <MiniCake {...props} />;
    case "nano":
      return <NanoCakes {...props} />;
    case "pastry":
      return <Pastries {...props} />;
    case "cookies":
      return <Cookies {...props} />;
    case "namkeen":
      return <Namkeen {...props} />;
    case "giftbox":
      return <GiftBox {...props} />;
  }
}

/* ── Public components ───────────────────────────────────────────────────── */

function makeCtx(seed: string, background: ArtBackground, instance = ""): Ctx {
  return {
    uid: `art-${`${seed}${instance && `-${instance}`}`.replace(/[^a-zA-Z0-9-]/g, "")}`,
    rand: seededRandom(seed),
    dark: background === "cocoa",
    counter: { value: 0 },
  };
}

interface ArtSvgProps {
  className?: string;
  /** Accessible name. Leave empty for decorative use. */
  title?: string;
  /** "slice" fills and crops (e.g. round thumbnails); "meet" shows everything. */
  fit?: "meet" | "slice";
}

/**
 * One product, drawn on its own backdrop (400×300).
 * `instance` tells apart identical copies of one drawing on the same page:
 * the drawing stays the same, only its SVG ids change.
 */
export function ProductArt({
  spec,
  seed,
  instance,
  className,
  title,
  fit = "meet",
}: ArtSvgProps & { spec: ArtSpec; seed: string; instance?: string }) {
  const background = spec.background ?? "cream";
  const ctx = makeCtx(seed, background, instance);
  return (
    <svg
      viewBox="24 28 352 264"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      preserveAspectRatio={fit === "slice" ? "xMidYMid slice" : "xMidYMid meet"}
    >
      <SharedDefs uid={ctx.uid} background={background} />
      <Backdrop ctx={ctx} width={400} height={300} tableY={226} background={background} />
      {renderKind(ctx, spec)}
    </svg>
  );
}

export interface SceneItem {
  spec: ArtSpec;
  /** Top-left offset and scale of the item's 400×300 drawing space. */
  x: number;
  y: number;
  scale: number;
}

/** Several products composed into one scene (used by the homepage hero). */
export function ArtScene({
  items,
  width,
  height,
  tableY,
  background = "cream",
  seed,
  className,
  title,
  fit = "slice",
  children,
}: ArtSvgProps & {
  items: SceneItem[];
  width: number;
  height: number;
  tableY: number;
  background?: ArtBackground;
  seed: string;
  /** Extra SVG drawn between the backdrop and the items (e.g. a cloth). */
  children?: ReactNode;
}) {
  const ctx = makeCtx(seed, background);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      preserveAspectRatio={fit === "slice" ? "xMidYMid slice" : "xMidYMid meet"}
    >
      <SharedDefs uid={ctx.uid} background={background} />
      <Backdrop ctx={ctx} width={width} height={height} tableY={tableY} background={background} />
      {children}
      {items.map((item, i) => (
        <g key={i} transform={`translate(${item.x} ${item.y}) scale(${item.scale})`}>
          {renderKind(ctx, item.spec)}
        </g>
      ))}
    </svg>
  );
}
