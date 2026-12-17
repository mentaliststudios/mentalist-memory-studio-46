import { int, placeAnswer, type ChoiceItem, type Rng } from "./types";

/**
 * Quantitative reasoning (Gq): short number problems that need reasoning, not formulas.
 * Each template turns random parameters into a whole-number answer. The wording lives in the
 * language files under `iq.qt.<template>`, using {a}, {b}, {c}, {d} for the parameters.
 */
interface Template {
  /** Template number, used for the wording key. */
  id: number;
  /** Difficulty 1 (easy) to 6 (hard). */
  level: number;
  make: (rng: Rng) => { params: number[]; answer: number; traps: number[] };
}

const TEMPLATES: Template[] = [
  {
    // a pens cost b; how much do c pens cost?
    id: 1,
    level: 1,
    make: (rng) => {
      const a = int(rng, 2, 6);
      const unit = int(rng, 2, 9);
      const c = a * int(rng, 2, 5);
      return { params: [a, a * unit, c], answer: c * unit, traps: [c + unit, a * unit + c] };
    },
  },
  {
    // a km in b hours; how many km in c hours?
    id: 2,
    level: 2,
    make: (rng) => {
      const b = int(rng, 2, 5);
      const speed = int(rng, 30, 90);
      const c = b + int(rng, 2, 4);
      return { params: [b * speed, b, c], answer: speed * c, traps: [b * speed + c, speed + c] };
    },
  },
  {
    // tank of a liters is p% full; how many liters?
    id: 3,
    level: 2,
    make: (rng) => {
      const a = 20 * int(rng, 5, 20);
      const p = [25, 50, 75][int(rng, 0, 2)];
      return { params: [a, p], answer: (a * p) / 100, traps: [a - p, a / 10] };
    },
  },
  {
    // sum of three consecutive numbers is a; the largest?
    id: 4,
    level: 3,
    make: (rng) => {
      const n = int(rng, 8, 60);
      return { params: [3 * n + 3], answer: n + 2, traps: [n + 1, n + 3, n] };
    },
  },
  {
    // number x times a minus b is c; x?
    id: 5,
    level: 3,
    make: (rng) => {
      const a = int(rng, 3, 9);
      const b = int(rng, 4, 30);
      const x = int(rng, 4, 20);
      return { params: [a, b, a * x - b], answer: x, traps: [x + b, a * x - b + a] };
    },
  },
  {
    // average of four numbers is m; three are x, y, z; the fourth?
    id: 6,
    level: 4,
    make: (rng) => {
      const m = int(rng, 20, 45);
      const x = m + int(rng, -6, 6);
      const y = m + int(rng, -6, 6);
      const z = m + int(rng, -6, 6);
      const fourth = 4 * m - x - y - z;
      return { params: [m, x, y, z], answer: fourth, traps: [m, 2 * m - x, fourth + 4] };
    },
  },
  {
    // a machines make u items in t hours; how many do m2 machines make in t2 hours?
    id: 7,
    level: 4,
    make: (rng) => {
      const machines = int(rng, 2, 5);
      const hours = int(rng, 2, 5);
      const rate = int(rng, 3, 8);
      const machines2 = machines * int(rng, 2, 3);
      const hours2 = hours + int(rng, 1, 3);
      return {
        params: [machines, machines * hours * rate, hours, machines2, hours2],
        answer: machines2 * hours2 * rate,
        traps: [machines * hours2 * rate, machines2 * hours * rate, machines2 * rate],
      };
    },
  },
  {
    // price a is cut by 20%, then that price is cut by 25%; final price?
    id: 8,
    level: 5,
    make: (rng) => {
      const a = 20 * int(rng, 5, 25);
      return { params: [a], answer: (a * 3) / 5, traps: [a * 0.55, a * 0.5, (a * 4) / 5 - a / 4] };
    },
  },
  {
    // Ana is a years older than Bia; in n years the sum of their ages is s; Bia now?
    id: 9,
    level: 6,
    make: (rng) => {
      const bia = int(rng, 6, 30);
      const a = int(rng, 2, 9);
      const n = int(rng, 2, 8);
      const s = 2 * bia + a + 2 * n;
      return { params: [a, n, s], answer: bia, traps: [bia + n, bia + a, (s - a) / 2] };
    },
  },
];

const byLevel = (level: number) => TEMPLATES.filter((t) => t.level === level);

/** One item at the given difficulty. Levels without a template borrow the nearest easier one. */
export function makeQuantItem(level: number, rng: Rng): ChoiceItem {
  let pool = byLevel(level);
  for (let l = level - 1; pool.length === 0 && l >= 1; l--) pool = byLevel(l);
  const template = pool[Math.floor(rng() * pool.length)];
  const { params, answer, traps } = template.make(rng);
  const wrong = [
    ...new Set(
      [...traps, answer + 1, answer - 1, answer + 10, answer + 2].map((n) => Math.round(n)),
    ),
  ]
    .filter((n) => n !== answer && n > 0)
    .slice(0, 3);
  // Rare edge case: not enough distinct wrong numbers. Pad with further offsets.
  for (let k = 3; wrong.length < 3; k++) {
    if (answer + k !== answer && !wrong.includes(answer + k)) wrong.push(answer + k);
  }
  const placed = placeAnswer(String(answer), wrong.map(String), rng);
  return {
    id: `q${template.id}-${params.join("_")}`,
    domain: "quant",
    weight: level,
    stem: { kind: "quant", template: template.id, params },
    options: placed.options.map((text) => ({ kind: "text", text })),
    answer: placed.answer,
  };
}

/** Levels of the quantitative part: two items at the middle levels so the part has 8 questions. */
export const QUANT_LEVELS = [1, 2, 2, 3, 3, 4, 5, 6];

export function makeQuantItems(rng: Rng, levels: readonly number[] = QUANT_LEVELS): ChoiceItem[] {
  return levels.map((level) => makeQuantItem(level, rng));
}
