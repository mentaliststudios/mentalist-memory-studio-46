import type { Rng, SkillLevel } from "./observation";

export interface CalcQuestion {
  text: string;
  answer: number;
}

export const CALC_QUESTIONS = 10;

const int = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));

export function makeCalcQuestion(level: SkillLevel, rng: Rng): CalcQuestion {
  const kind = Math.floor(rng() * 3); // 0 add, 1 subtract, 2 multiply
  const [low, high] = level === "easy" ? [2, 20] : level === "medium" ? [10, 99] : [100, 999];
  if (kind === 2 && level !== "easy") {
    const [a, b] =
      level === "medium" ? [int(rng, 2, 10), int(rng, 2, 10)] : [int(rng, 11, 25), int(rng, 2, 9)];
    return { text: `${a} × ${b}`, answer: a * b };
  }
  const a = int(rng, low, high);
  const b = int(rng, low, high);
  if (kind === 1 || kind === 2) {
    const [big, small] = a >= b ? [a, b] : [b, a];
    return { text: `${big} − ${small}`, answer: big - small };
  }
  return { text: `${a} + ${b}`, answer: a + b };
}

export function buildCalc(level: SkillLevel, rng: Rng = Math.random): CalcQuestion[] {
  return Array.from({ length: CALC_QUESTIONS }, () => makeCalcQuestion(level, rng));
}

/** Accepts whole numbers only; anything else (empty, 3.5, "abc") is simply wrong. */
export function isCorrect(question: CalcQuestion, input: string): boolean {
  const text = input.trim();
  return /^-?\d+$/.test(text) && Number(text) === question.answer;
}
