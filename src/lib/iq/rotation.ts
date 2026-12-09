import { int, placeAnswer, shuffle, type ChoiceItem, type Grid, type Rng } from "./types";

/** Mental rotation, in the spirit of the visual-spatial subtests: which shape is the same one, turned? */

export function rotate90(grid: Grid): Grid {
  const n = grid.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => grid[n - 1 - c][r]),
  );
}

export function mirror(grid: Grid): Grid {
  return grid.map((row) => [...row].reverse());
}

/** Exact picture of the grid, used to compare two grids. */
export const keyOf = (grid: Grid) =>
  grid.map((row) => row.map((v) => (v ? "1" : "0")).join("")).join("/");

function rotations(grid: Grid): Grid[] {
  const out = [grid];
  for (let i = 1; i < 4; i++) out.push(rotate90(out[i - 1]));
  return out;
}

/** The same shape however it is turned (but a mirror image is a different shape). */
export const sameWhenTurned = (a: Grid, b: Grid) => rotations(a).some((g) => keyOf(g) === keyOf(b));

function growShape(size: number, cells: number, rng: Rng): Grid {
  const grid: Grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  let r = int(rng, 0, size - 1);
  let c = int(rng, 0, size - 1);
  grid[r][c] = true;
  let count = 1;
  let guard = 0;
  while (count < cells && guard++ < 500) {
    const filled: [number, number][] = [];
    grid.forEach((row, y) => row.forEach((v, x) => v && filled.push([y, x])));
    [r, c] = filled[int(rng, 0, filled.length - 1)];
    const [dr, dc] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ][int(rng, 0, 3)];
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < size && nc >= 0 && nc < size && !grid[nr][nc]) {
      grid[nr][nc] = true;
      count++;
    }
  }
  return grid;
}

/** A neighbour of the shape: one cell moved to a different place, still touching the rest. */
function moveOneCell(grid: Grid, rng: Rng): Grid {
  const size = grid.length;
  const filled: [number, number][] = [];
  grid.forEach((row, y) => row.forEach((v, x) => v && filled.push([y, x])));
  for (let attempt = 0; attempt < 60; attempt++) {
    const [y, x] = filled[int(rng, 0, filled.length - 1)];
    const next = grid.map((row) => [...row]);
    next[y][x] = false;
    const ny = int(rng, 0, size - 1);
    const nx = int(rng, 0, size - 1);
    const touches = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].some(([dy, dx]) => next[ny + dy]?.[nx + dx]);
    if (!next[ny][nx] && touches && (ny !== y || nx !== x)) {
      next[ny][nx] = true;
      return next;
    }
  }
  return mirror(grid);
}

const LEVELS: { size: number; cells: number }[] = [
  { size: 4, cells: 5 },
  { size: 4, cells: 6 },
  { size: 4, cells: 7 },
  { size: 5, cells: 7 },
  { size: 5, cells: 8 },
  { size: 5, cells: 9 },
];

export function makeRotationItem(level: number, rng: Rng): ChoiceItem {
  const { size, cells } = LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1];
  for (let attempt = 0; attempt < 200; attempt++) {
    const base = growShape(size, cells, rng);
    // The shape must not look the same as its own mirror image, or "mirrored" would be a right answer.
    if (sameWhenTurned(base, mirror(base))) continue;
    // ...and it must look different after any turn, or the answer would look identical to the question.
    if (
      rotations(base)
        .slice(1)
        .some((g) => keyOf(g) === keyOf(base))
    )
      continue;

    const turn = (grid: Grid, times: number) => {
      let out = grid;
      for (let i = 0; i < times; i++) out = rotate90(out);
      return out;
    };
    const correct = turn(base, int(rng, 1, 3));
    const wrong: Grid[] = [];
    const taken = new Set([keyOf(correct)]);
    const add = (grid: Grid) => {
      if (!taken.has(keyOf(grid)) && !sameWhenTurned(base, grid)) {
        taken.add(keyOf(grid));
        wrong.push(grid);
      }
    };
    const mirrored = mirror(base);
    for (const times of shuffle([0, 1, 2, 3], rng)) add(turn(mirrored, times));
    for (let i = 0; i < 6; i++) add(turn(moveOneCell(base, rng), int(rng, 0, 3)));
    if (wrong.length < 3) continue;

    const placed = placeAnswer(correct, wrong.slice(0, 3), rng);
    return {
      id: `r${level}-${keyOf(base)}`,
      domain: "spatial",
      weight: level,
      stem: { kind: "shape", grid: base },
      options: placed.options.map((grid) => ({ kind: "shape", grid })),
      answer: placed.answer,
    };
  }
  throw new Error("Could not build a rotation item");
}
