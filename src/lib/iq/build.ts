import { VERBAL_QUESTIONS } from "@/config/reasoning";

import { makeMatrixItem } from "./matrix";
import { makeQuantItems } from "./quant";
import { makeRotationItem } from "./rotation";
import { makeSeriesItem } from "./series";
import {
  domainsFor,
  shuffle,
  type ChoiceItem,
  type Domain,
  type Rng,
  type TestMode,
} from "./types";

export const LEVELS = [1, 2, 3, 4, 5, 6];
/** How many of the 4 logic puzzles from the verbal bank go into a test. */
export const LOGIC_PER_TEST = 4;

/** The test in the order it is taken: each part has its items from easy to hard. */
export function buildChoiceParts(
  rng: Rng = Math.random,
  mode: TestMode = "quick",
): Record<"verbal" | "fluid" | "quant" | "spatial", ChoiceItem[]> {
  const full = mode === "full";
  const perLevel = full ? 2 : 1;
  const verbalItem = (q: (typeof VERBAL_QUESTIONS)[number]): ChoiceItem => ({
    id: `v${q.id}`,
    domain: "verbal",
    weight: q.weight,
    stem: { kind: "verbal", id: q.id },
    options: q.options.map((text) => ({ kind: "text", text })),
    answer: q.answer,
  });
  // One similarity per difficulty step, drawn from a bigger bank so tests differ.
  const similarities = LEVELS.flatMap((weight) => {
    const pool = VERBAL_QUESTIONS.filter((q) => q.group === "similarities" && q.weight === weight);
    return shuffle(pool, rng).slice(0, perLevel).map(verbalItem);
  });
  const logic = shuffle(
    VERBAL_QUESTIONS.filter((q) => q.group === "logic"),
    rng,
  )
    .slice(0, full ? LOGIC_PER_TEST + 2 : LOGIC_PER_TEST)
    .map(verbalItem);
  const byWeight = (a: ChoiceItem, b: ChoiceItem) => a.weight - b.weight;
  return {
    verbal: [...similarities, ...logic].sort(byWeight),
    fluid: [
      ...LEVELS.flatMap((level) =>
        Array.from({ length: perLevel }, () => makeMatrixItem(level, rng)),
      ),
      ...LEVELS.map((level) => makeSeriesItem(level, rng)),
    ],
    quant: full ? makeQuantItems(rng) : [],
    spatial: LEVELS.flatMap((level) =>
      Array.from({ length: perLevel }, () => makeRotationItem(level, rng)),
    ),
  };
}

export interface DomainScore {
  domain: Domain;
  /** 0–100 on the practice scale. */
  index: number;
}

export type Band = "warmup" | "solid" | "sharp" | "exceptional";

export interface AssessmentScore {
  domains: DomainScore[];
  overall: number;
  band: Band;
  strongest: Domain;
  weakest: Domain;
}

/**
 * Choice items are corrected for guessing: picking at random earns about 0, so a score
 * of 0 on this scale means "no better than chance" rather than "got something right by luck".
 * `answers[i]` is the chosen option for items[i], or null when skipped.
 */
export function choiceIndex(items: ChoiceItem[], answers: (number | null)[]): number {
  let earned = 0;
  let max = 0;
  let chance = 0;
  items.forEach((item, i) => {
    max += item.weight;
    chance += item.weight / item.options.length;
    if (answers[i] === item.answer) earned += item.weight;
  });
  if (max <= chance) return 0;
  return clamp(Math.round(((earned - chance) / (max - chance)) * 100));
}

/** Open-answer items (digit memory) have no guessing to correct for. */
export function weightedIndex(results: { weight: number; correct: boolean }[]): number {
  const max = results.reduce((sum, r) => sum + r.weight, 0);
  const earned = results.reduce((sum, r) => sum + (r.correct ? r.weight : 0), 0);
  return max ? clamp(Math.round((earned / max) * 100)) : 0;
}

const clamp = (n: number) => Math.max(0, Math.min(100, n));

export function bandFor(overall: number): Band {
  if (overall >= 80) return "exceptional";
  if (overall >= 55) return "sharp";
  if (overall >= 30) return "solid";
  return "warmup";
}

export function summarize(
  indices: Partial<Record<Domain, number>>,
  mode: TestMode = "quick",
): AssessmentScore {
  const domains = domainsFor(mode).map((domain) => ({ domain, index: indices[domain] ?? 0 }));
  const overall = Math.round(domains.reduce((sum, d) => sum + d.index, 0) / domains.length);
  const sorted = [...domains].sort((a, b) => b.index - a.index);
  return {
    domains,
    overall,
    band: bandFor(overall),
    strongest: sorted[0].domain,
    weakest: sorted[sorted.length - 1].domain,
  };
}
