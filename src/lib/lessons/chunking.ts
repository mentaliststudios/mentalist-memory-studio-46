/** Chunking practice: see digits briefly, then type them back, with and without grouping. */
export interface ChunkRound {
  length: number;
  /** Group sizes shown to the learner, or null to show the digits as one long run. */
  sizes: number[] | null;
  viewMs: number;
}

export const CHUNK_PLAN: ChunkRound[] = [
  { length: 7, sizes: null, viewMs: 5000 },
  { length: 7, sizes: [3, 4], viewMs: 5000 },
  { length: 10, sizes: [3, 3, 4], viewMs: 6000 },
  { length: 12, sizes: [4, 4, 4], viewMs: 7000 },
];

export function makeDigits(length: number, random: () => number = Math.random): string {
  let out = "";
  for (let i = 0; i < length; i++) out += Math.floor(random() * 10);
  return out;
}

export function chunkDigits(digits: string, sizes: number[] | null): string[] {
  if (!sizes) return [digits];
  const groups: string[] = [];
  let at = 0;
  for (const size of sizes) {
    groups.push(digits.slice(at, at + size));
    at += size;
  }
  return groups;
}

export type DigitState = "ok" | "wrong" | "missing";

export interface DigitCheck {
  states: DigitState[];
  correct: number;
  exact: boolean;
}

export function compareDigits(answer: string, expected: string): DigitCheck {
  const typed = answer.replace(/\D/g, "");
  const states = [...expected].map<DigitState>((digit, i) => {
    const got = typed[i];
    if (got === undefined) return "missing";
    return got === digit ? "ok" : "wrong";
  });
  return {
    states,
    correct: states.filter((s) => s === "ok").length,
    exact: typed === expected,
  };
}
