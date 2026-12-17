/** A random source in [0, 1). Injectable so tests are repeatable. */
export type Rng = () => number;

export type Domain = "verbal" | "fluid" | "quant" | "spatial" | "memory" | "recall" | "speed";

/**
 * Broad abilities of the Cattell-Horn-Carroll model that professional tests also sample:
 * verbal = Gc, fluid = Gf, quant = Gq, spatial = Gv, memory = Gsm, recall = Glr, speed = Gs.
 */
export const DOMAINS: Domain[] = [
  "verbal",
  "fluid",
  "quant",
  "spatial",
  "memory",
  "recall",
  "speed",
];

/** The quick test samples these five; the full test adds quant and recall. */
export const QUICK_DOMAINS: Domain[] = ["verbal", "fluid", "spatial", "memory", "speed"];

export type TestMode = "quick" | "full";
export const domainsFor = (mode: TestMode): Domain[] => (mode === "full" ? DOMAINS : QUICK_DOMAINS);

/** A figure in a matrix puzzle. Every attribute has three possible values (0, 1, 2). */
export interface Glyph {
  shape: number;
  fill: number;
  size: number;
}

export type Grid = boolean[][];

export type Stem =
  | { kind: "series"; terms: string[] }
  | { kind: "matrix"; cells: (Glyph | null)[] }
  | { kind: "shape"; grid: Grid }
  | { kind: "verbal"; id: number }
  | { kind: "quant"; template: number; params: number[] }
  | { kind: "recall"; symbol: string };

export type Option =
  | { kind: "text"; text: string }
  | { kind: "glyph"; glyph: Glyph }
  | { kind: "shape"; grid: Grid };

/** A multiple-choice item. `weight` (1–6) grows with difficulty. */
export interface ChoiceItem {
  id: string;
  domain: Domain;
  weight: number;
  stem: Stem;
  options: Option[];
  /** Index of the correct option. */
  answer: number;
}

export const int = (rng: Rng, min: number, max: number) =>
  min + Math.floor(rng() * (max - min + 1));

export function shuffle<T>(items: T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Puts the right option among wrong ones in random order. Returns the new answer index. */
export function placeAnswer<T>(correct: T, wrong: T[], rng: Rng): { options: T[]; answer: number } {
  const options = shuffle([correct, ...wrong], rng);
  return { options, answer: options.indexOf(correct) };
}
