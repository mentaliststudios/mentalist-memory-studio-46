/** Pure layout of the walking map: where each stop sits and the curved road between them. */
export const TRAIL_WIDTH = 320;
const SWING = 96;
const TOP = 44;
const DEFAULT_STEP = 84;
const BOTTOM = 44;

export interface TrailPoint {
  x: number;
  y: number;
}

export interface TrailLayout {
  width: number;
  height: number;
  points: TrailPoint[];
  /** One SVG path per road between stop i and stop i + 1. */
  legs: string[];
}

const round = (n: number) => Math.round(n * 10) / 10;

/**
 * The stops wind down the map like a river: left, right, left, with a steady beat, so the road
 * always bends instead of running straight. Each road is a smooth S-shaped Bézier curve.
 */
export function trailLayout(count: number, step: number = DEFAULT_STEP): TrailLayout {
  const n = Math.max(0, Math.floor(count));
  const points: TrailPoint[] = [];
  for (let i = 0; i < n; i++) {
    // Alternating sides with a slow drift in strength keeps it lively without repeating exactly.
    const swing = SWING * (0.8 + 0.2 * Math.sin(i * 0.7));
    const x = TRAIL_WIDTH / 2 + (i % 2 === 0 ? -swing : swing) * (n === 1 ? 0 : 1);
    points.push({ x: round(x), y: round(TOP + i * step) });
  }
  const legs: string[] = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    // Leaving and arriving straight down makes every road a lazy "S" between the two sides.
    const pull = (p1.y - p0.y) * 0.62;
    legs.push(
      `M${p0.x} ${p0.y}C${p0.x} ${round(p0.y + pull)} ${p1.x} ${round(p1.y - pull)} ${p1.x} ${p1.y}`,
    );
  }
  return {
    width: TRAIL_WIDTH,
    height: TOP + Math.max(0, n - 1) * step + BOTTOM,
    points,
    legs,
  };
}
