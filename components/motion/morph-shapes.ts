import { EAGLE_LAYERS } from "@/components/brand/eagle-paths";

/**
 * Builds particle target clouds by rasterising 2D artwork into an offscreen
 * canvas and sampling lit pixels (with their colours), or procedurally in 3D.
 * Each shape returns `count` positions (xyz) and colours (rgb), centred and
 * normalised to roughly ±2.2 world units.
 */
export type Cloud = { pos: Float32Array; col: Float32Array };

const PALETTE = {
  white: [0.93, 0.95, 1],
  red: [0.86, 0.2, 0.28],
  gold: [0.9, 0.74, 0.43],
  royal: [0.25, 0.45, 0.85],
};

function rasterCloud(count: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, depth = 0.35): Cloud {
  const S = 220;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  draw(ctx, S);
  const data = ctx.getImageData(0, 0, S, S).data;
  const lit: number[] = [];
  for (let i = 0; i < S * S; i++) if (data[i * 4 + 3] > 128) lit.push(i);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  for (let k = 0; k < count; k++) {
    const i = lit.length ? lit[(Math.random() * lit.length) | 0] : 0;
    const px = (i % S) + Math.random();
    const py = Math.floor(i / S) + Math.random();
    pos[k * 3] = (px / S - 0.5) * 4.6;
    pos[k * 3 + 1] = -(py / S - 0.5) * 4.6;
    pos[k * 3 + 2] = (Math.random() - 0.5) * depth;
    col[k * 3] = data[i * 4] / 255;
    col[k * 3 + 1] = data[i * 4 + 1] / 255;
    col[k * 3 + 2] = data[i * 4 + 2] / 255;
  }
  return { pos, col };
}

const rgb = (c: number[]) => `rgb(${c.map((v) => Math.round(v * 255)).join(",")})`;

export function eagleCloud(count: number) {
  return rasterCloud(count, (ctx, S) => {
    const sc = S / 124;
    ctx.setTransform(sc, 0, 0, sc, 2 * sc, 6 * sc);
    const fills: Record<string, string> = {
      red: rgb(PALETTE.red), white: rgb(PALETTE.white), gold: rgb(PALETTE.gold),
      royal: rgb(PALETTE.royal), eye: rgb(PALETTE.gold), star: rgb(PALETTE.white),
    };
    for (const l of EAGLE_LAYERS) {
      const p = new Path2D(l.d);
      if (l.fill === "navy") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.fill(p);
        ctx.globalCompositeOperation = "source-over";
      } else {
        ctx.fillStyle = fills[l.fill];
        ctx.fill(p);
      }
    }
  });
}

/** Stroke a 24×24 lucide-style icon path at large scale. */
function iconCloud(count: number, paths: string[], colors: number[][]) {
  return rasterCloud(count, (ctx, S) => {
    const sc = S / 26;
    ctx.setTransform(sc, 0, 0, sc, sc, sc);
    ctx.lineWidth = 1.3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    paths.forEach((d, i) => {
      ctx.strokeStyle = rgb(colors[i % colors.length]);
      ctx.stroke(new Path2D(d));
    });
  });
}

export const shieldCloud = (n: number) =>
  iconCloud(n, ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", "m8.5 12 2.5 2.5 5-5"], [PALETTE.white, PALETTE.gold]);

export const lockCloud = (n: number) =>
  iconCloud(n, ["M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z", "M7 11V7a5 5 0 0 1 10 0v4", "M12 15v3"], [PALETTE.white, PALETTE.gold, PALETTE.red]);

export const briefcaseCloud = (n: number) =>
  iconCloud(n, ["M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z", "M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"], [PALETTE.white, PALETTE.red]);

export const gaugeCloud = (n: number) =>
  iconCloud(n, ["M3.5 17a9 9 0 1 1 17 0", "M12 13l4-5", "M12 14a1 1 0 1 0 0-2"], [PALETTE.gold, PALETTE.red, PALETTE.white]);

export const dollarCloud = (n: number) =>
  iconCloud(n, ["M12 2v20", "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"], [PALETTE.gold, PALETTE.white]);

/** Connected-network sphere (fibonacci lattice) — the "clarity" shape. */
export function sphereCloud(count: number): Cloud {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = g * i;
    const R = 1.9 + (Math.random() - 0.5) * 0.12;
    pos[i * 3] = Math.cos(t) * r * R;
    pos[i * 3 + 1] = y * R;
    pos[i * 3 + 2] = Math.sin(t) * r * R;
    const c = i % 7 === 0 ? PALETTE.red : i % 3 === 0 ? PALETTE.gold : PALETTE.white;
    col.set(c, i * 3);
  }
  return { pos, col };
}

/** Loose galaxy swirl used while nothing specific is in view. */
export function galaxyCloud(count: number): Cloud {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const arm = i % 3;
    const d = Math.pow(Math.random(), 0.6) * 3.2;
    const a = d * 1.6 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.6;
    pos[i * 3] = Math.cos(a) * d;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 0.4 * (3.2 - d) * 0.5;
    pos[i * 3 + 2] = Math.sin(a) * d;
    const c = arm === 0 ? PALETTE.red : arm === 1 ? PALETTE.white : PALETTE.royal;
    col.set(c, i * 3);
  }
  return { pos, col };
}

export const SHAPES = {
  galaxy: galaxyCloud,
  eagle: eagleCloud,
  shield: shieldCloud,
  lock: lockCloud,
  briefcase: briefcaseCloud,
  gauge: gaugeCloud,
  dollar: dollarCloud,
  sphere: sphereCloud,
} as const;
export type ShapeName = keyof typeof SHAPES;
