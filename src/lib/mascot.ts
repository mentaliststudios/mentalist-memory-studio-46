export type MascotMood = "happy" | "cheer" | "think" | "sleep" | "wave" | "surprised";

/** Message keys (mascot.<group>.<n>) for each moment; the number of lines per group. */
export const MASCOT_LINES = { daily: 6, great: 4, good: 4, retry: 4, page: 8, welcome: 3 } as const;
export type MascotGroup = keyof typeof MASCOT_LINES;

/** After a session: strong score cheers, middle score encourages, low score reassures. */
export function groupForScore(correct: number, total: number): MascotGroup {
  if (total <= 0) return "good";
  const r = correct / total;
  return r >= 0.8 ? "great" : r >= 0.5 ? "good" : "retry";
}

/** A stable line for a seed (a date, or a session time), so a re-render never changes the text. */
export function lineIndex(group: MascotGroup, seed: string): number {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return (h % MASCOT_LINES[group]) + 1;
}

const hash = (text: string) => {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 100_003;
  return h;
};

/** Nox does not show up on every visit: roughly 4 visits in 10, decided by page, day and visit number. */
export const noxShows = (seed: string) => hash(`show:${seed}`) % 10 < 4;

const MOODS: MascotMood[] = ["happy", "cheer", "think"];
export const noxMood = (seed: string): MascotMood =>
  MOODS[hash(`mood:${seed}`) % MOODS.length] ?? "happy";
