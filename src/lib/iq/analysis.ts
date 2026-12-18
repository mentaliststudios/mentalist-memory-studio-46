import type { DomainScore } from "./build";
import type { Domain } from "./types";

export type Tier = "low" | "mid" | "high";
export const tierOf = (index: number): Tier => (index < 40 ? "low" : index < 70 ? "mid" : "high");

export type Composite = "reasoning" | "verbal" | "spatial" | "memory" | "speed";

/** Which test parts feed each broad ability. */
const COMPOSITES: Record<Composite, readonly Domain[]> = {
  reasoning: ["fluid", "quant"],
  verbal: ["verbal"],
  spatial: ["spatial"],
  memory: ["memory", "recall"],
  speed: ["speed"],
};

export interface CompositeScore {
  composite: Composite;
  index: number;
  tier: Tier;
}

export type Shape = "balanced" | "peaked" | "uneven";

export interface Analysis {
  composites: CompositeScore[];
  strongest: Composite;
  weakest: Composite;
  /** Highest minus lowest broad ability. */
  spread: number;
  shape: Shape;
  /** Parts with a note and a tier, in test order. */
  domains: { domain: Domain; index: number; tier: Tier }[];
  /** The two weakest parts, lowest first: where practice pays off most. */
  focus: Domain[];
}

/** Turns the part scores into broad abilities, a profile shape and where to practise. */
export function analyze(scores: readonly DomainScore[]): Analysis | null {
  if (scores.length === 0) return null;
  const byDomain = new Map(scores.map((s) => [s.domain, s.index]));
  const composites: CompositeScore[] = [];
  for (const [composite, domains] of Object.entries(COMPOSITES) as [
    Composite,
    readonly Domain[],
  ][]) {
    const values = domains.flatMap((d) => (byDomain.has(d) ? [byDomain.get(d) as number] : []));
    if (values.length === 0) continue;
    const index = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    composites.push({ composite, index, tier: tierOf(index) });
  }
  const sorted = [...composites].sort((a, b) => b.index - a.index);
  const top = sorted[0] as CompositeScore;
  const bottom = sorted[sorted.length - 1] as CompositeScore;
  const spread = top.index - bottom.index;
  const mean = composites.reduce((a, c) => a + c.index, 0) / composites.length;
  const shape: Shape = spread <= 15 ? "balanced" : top.index - mean >= 15 ? "peaked" : "uneven";
  return {
    composites,
    strongest: top.composite,
    weakest: bottom.composite,
    spread,
    shape,
    domains: scores.map((s) => ({ domain: s.domain, index: s.index, tier: tierOf(s.index) })),
    focus: [...scores]
      .sort((a, b) => a.index - b.index)
      .slice(0, 2)
      .map((s) => s.domain),
  };
}
