/** Patriot Finance eagle mark — path data (viewBox 0 0 120 100). Shared by the SVG logo and the 3D hero. */
export type EagleLayer = { d: string; fill: "red" | "white" | "gold" | "navy" | "royal" | "eye" | "star"; depth: number };

const star = (x: number, y: number) =>
  `M${x} ${y} l1.4 2.9 3.2 .45 -2.3 2.25 .55 3.2 -2.85 -1.5 -2.85 1.5 .55 -3.2 -2.3 -2.25 3.2 -.45z`;

export const EAGLE_LAYERS: EagleLayer[] = [
  { d: "M12 40 C 24 14 52 4 80 9 C 56 9 32 20 16 42 Z", fill: "red", depth: 0 },
  { d: "M44 70 C 48 58 54 50 62 44 C 72 46 82 54 88 64 C 72 64 58 66 44 70 Z", fill: "royal", depth: 0 },
  { d: "M78 21 C 92 15 106 19 112 28 C 116 35 114 43 108 48 C 108 42 104 38 98 37 C 92 36 86 37 80 38 Z", fill: "gold", depth: 1 },
  { d: "M14 74 C 14 48 30 28 56 21 C 66 18 78 17 88 20 C 92 21 95 23 97 25 C 90 27 85 31 82 36 C 74 36 67 40 62 44 C 55 50 50 58 46 68 Z", fill: "white", depth: 2 },
  { d: "M18 50 C 28 38 44 31 62 30 C 46 35 32 43 21 55 Z", fill: "navy", depth: 3 },
  { d: "M16 62 C 24 53 34 47 46 45 C 36 51 27 57 19 66 Z", fill: "navy", depth: 3 },
  { d: "M30 34 C 40 27 52 24 64 24 C 52 27 42 31 34 37 Z", fill: "navy", depth: 3 },
  { d: "M71 28 C 75 26 80 26 83 28 C 79 29.5 75 30 71 28 Z", fill: "eye", depth: 3 },
  { d: "M68 26 C 74 22.5 81 22.5 86 25 L 85 27 C 80 25 74 25 68 26 Z", fill: "navy", depth: 3 },
  { d: star(56, 54), fill: "star", depth: 1 },
  { d: star(67, 50), fill: "star", depth: 1 },
  { d: star(75, 56), fill: "star", depth: 1 },
  { d: "M8 82 C 34 70 66 62 102 64 C 76 67 50 76 32 90 C 22 88 14 86 8 82 Z", fill: "red", depth: 4 },
  { d: "M14 88 C 38 80 64 74 94 73 C 70 78 50 86 38 96 C 28 94 20 92 14 88 Z", fill: "white", depth: 4 },
];
