import { SKILL_LEVELS, type SkillLevel } from "./observation";

export const SKILLS_STORAGE_KEY = "mentalist-skills";
export type SkillId = "observation" | "calc";
export const SKILL_IDS: SkillId[] = ["observation", "calc"];

/** Best score in percent, per skill and level. */
export type SkillBest = Record<SkillId, Partial<Record<SkillLevel, number>>>;

export const emptyBest = (): SkillBest => ({ observation: {}, calc: {} });

const isPercent = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 100;

export function parseBest(raw: string | null): SkillBest {
  const out = emptyBest();
  if (!raw) return out;
  try {
    const value = JSON.parse(raw) as Record<string, Record<string, unknown>> | null;
    for (const id of SKILL_IDS) {
      for (const level of SKILL_LEVELS) {
        const best = value?.[id]?.[level];
        if (isPercent(best)) out[id][level] = best;
      }
    }
  } catch {
    // corrupted storage is treated as "nothing played yet"
  }
  return out;
}

export function recordBest(
  best: SkillBest,
  skill: SkillId,
  level: SkillLevel,
  percent: number,
): { best: SkillBest; isNew: boolean } {
  const old = best[skill][level];
  const isNew = old !== undefined && percent > old;
  if (old !== undefined && old >= percent) return { best, isNew: false };
  return { best: { ...best, [skill]: { ...best[skill], [level]: percent } }, isNew };
}

export function loadBest(): SkillBest {
  try {
    return parseBest(localStorage.getItem(SKILLS_STORAGE_KEY));
  } catch {
    return emptyBest();
  }
}

export function saveBest(best: SkillBest): void {
  try {
    localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(best));
  } catch {
    // Storage can be blocked: the result is still shown for this visit.
  }
}
