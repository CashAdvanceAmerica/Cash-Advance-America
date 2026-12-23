/**
 * Cash Advance America shield mark — path data (viewBox 0 0 120 120).
 * Single source for the SVG logo, the extruded 3D emblem and the particle morph.
 * `depth` is the stacking order, back (0) to front (4).
 */
export type MarkLayer = { d: string; fill: "red" | "white" | "gold" | "navy" | "royal" | "star"; depth: number };

const CX = 60;
const n = (v: number) => +v.toFixed(2);

/** Lower edge of a shield with half-width `hw`: vertical at the shoulders, pointed at the base. */
const edge = (x: number, hw: number, shoulder: number, drop: number) =>
  shoulder + drop * Math.pow(Math.max(0, 1 - Math.abs(x - CX) / hw), 0.58);

/** Slice of a shield between x0 and x1, from `top` down to the curved lower edge. */
function slice(x0: number, x1: number, top: number, hw: number, shoulder: number, drop: number) {
  const pts: string[] = [];
  const steps = Math.max(6, Math.ceil((x1 - x0) * 1.5));
  for (let i = 0; i <= steps; i++) {
    const x = x1 - ((x1 - x0) * i) / steps;
    pts.push(`${n(x)} ${n(edge(x, hw, shoulder, drop))}`);
  }
  return `M${n(x0)} ${top} L${n(x1)} ${top} L${pts.join(" L")} Z`;
}

function star(cx: number, cy: number, r: number) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const q = i % 2 ? r * 0.42 : r;
    return `${n(cx + Math.cos(a) * q)} ${n(cy + Math.sin(a) * q)}`;
  });
  return `M${pts.join(" L")} Z`;
}

const STRIPES = 7;
const HW = 39;
const W = (HW * 2) / STRIPES;

export const MARK_LAYERS: MarkLayer[] = [
  { d: slice(CX - 47, CX + 47, 9, 47, 56, 57), fill: "gold", depth: 0 },
  { d: slice(CX - 43, CX + 43, 13, 43, 56, 52), fill: "navy", depth: 1 },
  { d: `M${CX - HW} 17 H${CX + HW} V43 H${CX - HW} Z`, fill: "royal", depth: 2 },
  ...Array.from({ length: STRIPES }, (_, i): MarkLayer => ({
    d: slice(CX - HW + i * W, CX - HW + (i + 1) * W, 46, HW, 56, 47),
    fill: i % 2 ? "white" : "red",
    depth: 2,
  })),
  { d: star(36, 31, 8), fill: "star", depth: 3 },
  { d: star(60, 30, 9.5), fill: "star", depth: 3 },
  { d: star(84, 31, 8), fill: "star", depth: 3 },
  // Rising arrow, with a navy keyline that separates it from the stripes.
  { d: "M32.99 84.88 L47.83 72.65 L58.11 81.9 L80.4 60.72 L86.05 66.67 L91.27 42.4 L66.76 46.37 L72.41 52.31 L57.89 66.1 L48.17 57.35 L25.61 75.92 Z", fill: "navy", depth: 3 },
  { d: "M33.29 81.78 L47.9 69.75 L58.07 78.9 L80.48 57.61 L84.2 61.52 L87.42 46.05 L71.8 48.48 L75.52 52.39 L57.93 69.1 L48.1 60.25 L28.71 76.22 Z", fill: "gold", depth: 4 },
];
