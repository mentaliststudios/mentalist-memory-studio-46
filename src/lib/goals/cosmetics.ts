import { DIVISION_COLORS } from "@/lib/training/division";

import { createLocalStore } from "./store";

/** What the person has done so far; every title and frame unlocks from these. */
export interface IdentityStats {
  streakBest: number;
  divisionBest: number;
  achievements: number;
  level: number;
  chestsOpened: number;
}

export interface Cosmetic {
  id: string;
  /** Unlocked from the stats; null means event-only (given out later, not earned from stats). */
  unlocked: ((s: IdentityStats) => boolean) | null;
}

export const TITLES: Cosmetic[] = [
  { id: "newcomer", unlocked: () => true },
  { id: "spark", unlocked: (s) => s.streakBest >= 7 },
  { id: "ember", unlocked: (s) => s.streakBest >= 30 },
  { id: "flame", unlocked: (s) => s.streakBest >= 100 },
  { id: "eternal", unlocked: (s) => s.streakBest >= 365 },
  { id: "adept", unlocked: (s) => s.level >= 10 },
  { id: "master", unlocked: (s) => s.level >= 25 },
  { id: "collector", unlocked: (s) => s.achievements >= 25 },
  { id: "archivist", unlocked: (s) => s.achievements >= 60 },
  { id: "goldmind", unlocked: (s) => s.divisionBest >= 2 },
  { id: "sapphiremind", unlocked: (s) => s.divisionBest >= 4 },
  { id: "diamondmind", unlocked: (s) => s.divisionBest >= 7 },
  { id: "hunter", unlocked: (s) => s.chestsOpened >= 50 },
  // Event titles: unique and rare, given out in future events.
  { id: "founder", unlocked: null },
  { id: "pioneer", unlocked: null },
];

export const FRAMES: Cosmetic[] = [
  { id: "none", unlocked: () => true },
  { id: "streak7", unlocked: (s) => s.streakBest >= 7 },
  { id: "streak30", unlocked: (s) => s.streakBest >= 30 },
  { id: "streak100", unlocked: (s) => s.streakBest >= 100 },
  { id: "streak365", unlocked: (s) => s.streakBest >= 365 },
  ...[1, 2, 3, 4, 5, 6, 7].map((i) => ({
    id: `div${i}`,
    unlocked: (s: IdentityStats) => s.divisionBest >= i,
  })),
];

const FRAME_COLOR: Record<string, string> = {
  streak7: "#fb923c",
  streak30: "#facc15",
  streak100: "#ff3b4f",
  streak365: "#f0abfc",
};

/** Ring colour of a frame id; null for no frame. */
export function frameColor(id: string): string | null {
  if (id === "none") return null;
  const div = /^div([1-7])$/.exec(id);
  if (div) return DIVISION_COLORS[Number(div[1])] ?? null;
  return FRAME_COLOR[id] ?? null;
}

export const isUnlocked = (list: Cosmetic[], id: string, s: IdentityStats) =>
  list.find((c) => c.id === id)?.unlocked?.(s) ?? false;

export interface Equipped {
  title: string;
  frame: string;
}

export const EMPTY_EQUIPPED: Equipped = { title: "newcomer", frame: "none" };

export function parseEquipped(raw: unknown): Equipped {
  const r = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const title = TITLES.some((c) => c.id === r.title) ? (r.title as string) : EMPTY_EQUIPPED.title;
  const frame = FRAMES.some((c) => c.id === r.frame) ? (r.frame as string) : EMPTY_EQUIPPED.frame;
  return { title, frame };
}

export const equippedStore = createLocalStore<Equipped>(
  "mentalist-equipped",
  EMPTY_EQUIPPED,
  parseEquipped,
);

/** Streak Society: permanent membership tiers by best streak. */
export const SOCIETY = [30, 100, 365] as const;

export function societyTier(streakBest: number): { index: number; next: number | null } {
  let index = -1;
  SOCIETY.forEach((d, i) => {
    if (streakBest >= d) index = i;
  });
  return { index, next: SOCIETY[index + 1] ?? null };
}
