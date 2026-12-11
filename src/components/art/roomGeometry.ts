/** Isometric room line art as plain data: easy to test and to render as SVG polygons. */
export type RoomId =
  | "bedroom"
  | "living-room"
  | "kitchen"
  | "office"
  | "hallway"
  | "bathroom"
  | "garden"
  | "classroom";
export type Tone = "wall" | "floor" | "rug" | "top" | "left" | "right" | "glow";
export interface Shape {
  tone: Tone;
  points: string;
}

type Pt = [number, number, number];

// Floor is a unit square (x, y in 0..1); z is height as a fraction of the wall (0..1).
const OX = 120;
const OY = 84;
const SX = 86;
const SY = 43;
const SZ = 78;

const project = ([x, y, z]: Pt) =>
  `${(OX + SX * (x - y)).toFixed(1)},${(OY + SY * (x + y) - SZ * z).toFixed(1)}`;
const poly = (tone: Tone, ...pts: Pt[]): Shape => ({ tone, points: pts.map(project).join(" ") });

/** A box seen from the front: its left face, right face and top. */
function box(x: number, y: number, w: number, d: number, h: number, z = 0): Shape[] {
  const t = z + h;
  return [
    poly("left", [x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]),
    poly("right", [x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]),
    poly("top", [x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]),
  ];
}
/** Flat rectangle on the floor. */
const rug = (x0: number, y0: number, x1: number, y1: number) =>
  poly("rug", [x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]);
/** Rectangle on the right wall (plane y = 0). */
const wallR = (x0: number, x1: number, z0: number, z1: number) =>
  poly("glow", [x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]);
/** Rectangle on the left wall (plane x = 0). */
const wallL = (y0: number, y1: number, z0: number, z1: number) =>
  poly("glow", [0, y0, z0], [0, y1, z0], [0, y1, z1], [0, y0, z1]);

const shell: Shape[] = [
  poly("floor", [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]),
  poly("wall", [0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]),
  poly("wall", [0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]),
];

// Each list is ordered back to front so nearer furniture paints over farther pieces.
const contents: Record<RoomId, Shape[]> = {
  bedroom: [
    wallR(0.35, 0.75, 0.4, 0.82),
    wallL(0.35, 0.65, 0.5, 0.8),
    rug(0.4, 0.3, 0.92, 0.9),
    ...box(0.04, 0.8, 0.14, 0.14, 0.2),
    ...box(0.03, 0.26, 0.55, 0.46, 0.15),
    ...box(0.05, 0.3, 0.12, 0.14, 0.06, 0.15),
    ...box(0.05, 0.54, 0.12, 0.14, 0.06, 0.15),
  ],
  "living-room": [
    wallR(0.3, 0.7, 0.4, 0.82),
    ...box(0.0, 0.12, 0.12, 0.6, 0.78),
    rug(0.3, 0.3, 0.85, 0.85),
    ...box(0.22, 0.02, 0.5, 0.08, 0.38),
    ...box(0.22, 0.02, 0.5, 0.3, 0.18),
    ...box(0.34, 0.52, 0.3, 0.24, 0.12),
    ...box(0.86, 0.06, 0.05, 0.05, 0.6),
  ],
  kitchen: [
    wallR(0.25, 0.55, 0.5, 0.82),
    ...box(0.8, 0.02, 0.17, 0.2, 0.78),
    ...box(0.02, 0.02, 0.76, 0.2, 0.28),
    ...box(0.02, 0.24, 0.2, 0.7, 0.28),
    rug(0.4, 0.4, 0.9, 0.9),
    ...box(0.5, 0.52, 0.3, 0.3, 0.24),
    ...box(0.46, 0.88, 0.1, 0.1, 0.12),
    ...box(0.78, 0.88, 0.1, 0.1, 0.12),
  ],
  office: [
    wallR(0.3, 0.7, 0.4, 0.82),
    ...box(0.0, 0.3, 0.1, 0.6, 0.72),
    rug(0.35, 0.3, 0.9, 0.9),
    ...box(0.25, 0.02, 0.55, 0.3, 0.26),
    ...box(0.46, 0.1, 0.2, 0.05, 0.22, 0.26),
    ...box(0.48, 0.48, 0.17, 0.17, 0.13),
    ...box(0.48, 0.48, 0.17, 0.04, 0.3),
  ],
  hallway: [
    wallL(0.18, 0.45, 0, 0.7),
    wallR(0.5, 0.8, 0, 0.7),
    rug(0.4, 0.08, 0.62, 0.92),
    ...box(0.04, 0.6, 0.12, 0.32, 0.22),
    ...box(0.88, 0.06, 0.05, 0.05, 0.8),
  ],
  bathroom: [
    wallR(0.4, 0.7, 0.45, 0.85),
    ...box(0.0, 0.1, 0.1, 0.8, 0.28),
    rug(0.4, 0.4, 0.8, 0.85),
    ...box(0.5, 0.02, 0.24, 0.16, 0.3),
    ...box(0.84, 0.06, 0.1, 0.1, 0.4),
    ...box(0.8, 0.7, 0.14, 0.14, 0.14),
  ],
  garden: [
    rug(0.3, 0.1, 0.62, 0.95),
    ...box(0.04, 0.04, 0.2, 0.1, 0.08),
    ...box(0.12, 0.7, 0.08, 0.08, 0.7),
    ...box(0.06, 0.64, 0.2, 0.2, 0.08, 0.7),
    ...box(0.7, 0.1, 0.24, 0.1, 0.1),
    ...box(0.72, 0.6, 0.18, 0.08, 0.1),
    ...box(0.8, 0.82, 0.12, 0.12, 0.06),
  ],
  classroom: [
    wallR(0.15, 0.85, 0.35, 0.8),
    ...box(0.3, 0.02, 0.4, 0.08, 0.18),
    rug(0.1, 0.3, 0.9, 0.95),
    ...box(0.1, 0.35, 0.2, 0.14, 0.14),
    ...box(0.4, 0.35, 0.2, 0.14, 0.14),
    ...box(0.7, 0.35, 0.2, 0.14, 0.14),
    ...box(0.1, 0.7, 0.2, 0.14, 0.14),
    ...box(0.4, 0.7, 0.2, 0.14, 0.14),
    ...box(0.7, 0.7, 0.2, 0.14, 0.14),
  ],
};

export const roomShapes = (id: RoomId): Shape[] => [...shell, ...contents[id]];
export const ROOM_IDS = Object.keys(contents) as RoomId[];
