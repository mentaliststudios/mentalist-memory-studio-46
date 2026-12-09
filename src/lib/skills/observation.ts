export type SkillLevel = "easy" | "medium" | "hard";
export const SKILL_LEVELS: SkillLevel[] = ["easy", "medium", "hard"];

/** A random source in [0, 1). Injectable so tests are repeatable. */
export type Rng = () => number;

export interface ObservationConfig {
  size: number;
  showMs: number;
  rounds: number;
}

export const OBSERVATION_LEVELS: Record<SkillLevel, ObservationConfig> = {
  easy: { size: 3, showMs: 5000, rounds: 6 },
  medium: { size: 4, showMs: 5000, rounds: 6 },
  hard: { size: 5, showMs: 4500, rounds: 6 },
};

export const SHAPE_COUNT = 5;
export const COLOR_COUNT = 5;

/** A cell is told apart by BOTH its shape and its colour, so colour is never the only clue. */
export interface Cell {
  shape: number;
  color: number;
}

export function makeScene(size: number, rng: Rng): Cell[] {
  return Array.from({ length: size * size }, () => ({
    shape: Math.floor(rng() * SHAPE_COUNT),
    color: Math.floor(rng() * COLOR_COUNT),
  }));
}

/** Changes exactly one cell (its shape, its colour or both) and says which one. */
export function changeScene(scene: Cell[], rng: Rng): { scene: Cell[]; index: number } {
  const index = Math.floor(rng() * scene.length);
  const old = scene[index];
  let next: Cell;
  do {
    const mode = Math.floor(rng() * 3);
    next = {
      shape: mode !== 1 ? Math.floor(rng() * SHAPE_COUNT) : old.shape,
      color: mode !== 0 ? Math.floor(rng() * COLOR_COUNT) : old.color,
    };
  } while (next.shape === old.shape && next.color === old.color);
  const changed = scene.map((cell, i) => (i === index ? next : cell));
  return { scene: changed, index };
}
