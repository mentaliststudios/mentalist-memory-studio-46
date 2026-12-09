import { int, placeAnswer, type ChoiceItem, type Rng } from "./types";

/** Number-series rules, easy (0) to hard (5). Each returns 6 terms; the sixth is the answer. */
const RULES: ((rng: Rng) => number[])[] = [
  (rng) => {
    const start = int(rng, 1, 20);
    const step = int(rng, 2, 9);
    return Array.from({ length: 6 }, (_, i) => start + step * i);
  },
  (rng) => {
    const start = int(rng, 1, 4);
    const ratio = int(rng, 2, 3);
    return Array.from({ length: 6 }, (_, i) => start * ratio ** i);
  },
  (rng) => {
    // Two steps taking turns: +a, +b, +a, +b, …
    const a = int(rng, 2, 6);
    const b = int(rng, 7, 12);
    const out = [int(rng, 1, 15)];
    for (let i = 1; i < 6; i++) out.push(out[i - 1] + (i % 2 ? a : b));
    return out;
  },
  (rng) => {
    if (rng() < 0.5) {
      // The step itself grows: +1, +2, +3, …
      const out = [int(rng, 1, 15)];
      for (let i = 1; i < 6; i++) out.push(out[i - 1] + i);
      return out;
    }
    // Each term is the sum of the two before it.
    const out = [int(rng, 1, 5), int(rng, 1, 5)];
    for (let i = 2; i < 6; i++) out.push(out[i - 1] + out[i - 2]);
    return out;
  },
  (rng) => {
    // Squares with a constant added: (n+s)² + k
    const s = int(rng, 0, 3);
    const k = int(rng, -3, 5);
    return Array.from({ length: 6 }, (_, i) => (i + 1 + s) ** 2 + k);
  },
  (rng) => {
    // Two interleaved series: one adds a fixed step, the other doubles.
    const step = int(rng, 3, 9);
    const base = int(rng, 1, 12);
    const second = int(rng, 1, 4);
    return Array.from({ length: 6 }, (_, i) =>
      i % 2 === 0 ? base + step * (i / 2) : second * 2 ** ((i - 1) / 2),
    );
  },
];

export function makeSeriesItem(level: number, rng: Rng): ChoiceItem {
  const terms = RULES[Math.min(Math.max(level, 1), RULES.length) - 1](rng);
  const answer = terms[5];
  const gap = Math.max(1, Math.abs(terms[5] - terms[4]));
  const candidates = [
    answer + 1,
    answer - 1,
    answer + gap,
    answer - gap,
    answer + 2,
    answer + 10,
    answer - 2,
  ];
  const wrong = [...new Set(candidates)]
    .filter((n) => n !== answer)
    .slice(0, 3)
    .map(String);
  const placed = placeAnswer(String(answer), wrong, rng);
  return {
    id: `n${level}-${terms.join("_")}`,
    domain: "fluid",
    weight: level,
    stem: { kind: "series", terms: terms.slice(0, 5).map(String) },
    options: placed.options.map((text) => ({ kind: "text", text })),
    answer: placed.answer,
  };
}
