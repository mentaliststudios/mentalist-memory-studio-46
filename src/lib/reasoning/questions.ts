import { LOGIC_QUESTIONS } from "@/config/reasoning";

export type QuestionKind = "numbers" | "shapes" | "logic";
export const QUESTION_KINDS: QuestionKind[] = ["numbers", "shapes", "logic"];

/** A random source in [0, 1). Injectable so tests are repeatable. */
export type Rng = () => number;

export interface Question {
  kind: QuestionKind;
  id: string;
  /** Numbers or shapes shown before the "?" (numbers/shapes only). */
  sequence?: string[];
  /** Logic only: the id in LOGIC_QUESTIONS, used for translation keys. */
  logicId?: number;
  options: string[];
  /** Index of the correct option. */
  answer: number;
}

export const QUESTIONS_PER_KIND = 4;

const int = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));

export function shuffle<T>(items: T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Puts the right answer among wrong ones, in random order. Wrong ones are de-duplicated. */
function withDistractors(
  correct: string,
  wrong: string[],
  rng: Rng,
): { options: string[]; answer: number } {
  const unique = [...new Set(wrong)].filter((value) => value !== correct).slice(0, 3);
  const options = shuffle([correct, ...unique], rng);
  return { options, answer: options.indexOf(correct) };
}

/** Number rules, easy (0) to hard (3). Each returns 6 terms; the sixth is the answer. */
const NUMBER_RULES: ((rng: Rng) => number[])[] = [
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
    // Two interleaved steps: +a, +b, +a, +b, …
    const start = int(rng, 1, 15);
    const a = int(rng, 2, 6);
    const b = int(rng, 7, 12);
    const out = [start];
    for (let i = 1; i < 6; i++) out.push(out[i - 1] + (i % 2 ? a : b));
    return out;
  },
  (rng) => {
    if (rng() < 0.5) {
      // Growing steps: +1, +2, +3, …
      const start = int(rng, 1, 15);
      const out = [start];
      for (let i = 1; i < 6; i++) out.push(out[i - 1] + i);
      return out;
    }
    // Each term is the sum of the previous two.
    const a = int(rng, 1, 5);
    const b = int(rng, 1, 5);
    const out = [a, b];
    for (let i = 2; i < 6; i++) out.push(out[i - 1] + out[i - 2]);
    return out;
  },
];

export function makeNumberQuestion(difficulty: number, rng: Rng): Question {
  const rule = NUMBER_RULES[Math.min(difficulty, NUMBER_RULES.length - 1)];
  const terms = rule(rng);
  const answer = terms[5];
  const gap = Math.max(1, Math.abs(terms[5] - terms[4]));
  const { options, answer: index } = withDistractors(
    String(answer),
    [
      String(answer + 1),
      String(answer - 1),
      String(answer + gap),
      String(answer - gap),
      String(answer + 2),
      String(answer + 10),
    ],
    rng,
  );
  return {
    kind: "numbers",
    id: `n${difficulty}-${terms.join("_")}`,
    sequence: terms.slice(0, 5).map(String),
    options,
    answer: index,
  };
}

const SHAPES = ["●", "■", "▲", "◆", "★", "✚"];

export function makeShapeQuestion(difficulty: number, rng: Rng): Question {
  const pool = shuffle(SHAPES, rng);
  let sequence: string[];
  let answer: string;
  const wrong: string[] = [];

  if (difficulty >= 2 && rng() < 0.5) {
    // The same shape repeated one more time on each step: ▲, ▲▲, ▲▲▲, …
    const shape = pool[0];
    const n = int(rng, 1, 2);
    sequence = [1, 2, 3].map((k) => shape.repeat(k + n - 1));
    answer = shape.repeat(3 + n);
    wrong.push(
      shape.repeat(2 + n),
      shape.repeat(4 + n),
      shape.repeat(1 + n),
      pool[1].repeat(3 + n),
    );
  } else {
    // A short cycle that repeats; the next shape is the one that comes round again.
    const period = difficulty >= 1 ? 3 : 2;
    const cycle = pool.slice(0, period);
    const length = period === 2 ? 5 : 5 + int(rng, 0, 1);
    const all = Array.from({ length: length + 1 }, (_, i) => cycle[i % period]);
    sequence = all.slice(0, length);
    answer = all[length];
    wrong.push(...pool.filter((shape) => shape !== answer));
  }
  const { options, answer: index } = withDistractors(answer, wrong, rng);
  return {
    kind: "shapes",
    id: `s${difficulty}-${sequence.join("")}`,
    sequence,
    options,
    answer: index,
  };
}

/** 4 questions of each kind, getting a little harder, mixed so the kinds alternate. */
export function buildTest(rng: Rng = Math.random): Question[] {
  const numbers = Array.from({ length: QUESTIONS_PER_KIND }, (_, i) => makeNumberQuestion(i, rng));
  const shapes = Array.from({ length: QUESTIONS_PER_KIND }, (_, i) => makeShapeQuestion(i, rng));
  const logic = shuffle(LOGIC_QUESTIONS, rng)
    .slice(0, QUESTIONS_PER_KIND)
    .map<Question>((q) => ({
      kind: "logic",
      id: `l${q.id}`,
      logicId: q.id,
      options: [...q.options],
      answer: q.answer,
    }));
  const out: Question[] = [];
  for (let i = 0; i < QUESTIONS_PER_KIND; i++) out.push(numbers[i], shapes[i], logic[i]);
  return out;
}

export type Band = "warmup" | "solid" | "sharp" | "exceptional";

export interface TestScore {
  correct: number;
  total: number;
  percent: number;
  band: Band;
  byKind: Record<QuestionKind, { correct: number; total: number }>;
}

export function bandFor(percent: number): Band {
  if (percent >= 85) return "exceptional";
  if (percent >= 60) return "sharp";
  if (percent >= 35) return "solid";
  return "warmup";
}

/** `answers[i]` is the chosen option index for question i, or null when skipped. */
export function scoreTest(questions: Question[], answers: (number | null)[]): TestScore {
  const byKind: TestScore["byKind"] = {
    numbers: { correct: 0, total: 0 },
    shapes: { correct: 0, total: 0 },
    logic: { correct: 0, total: 0 },
  };
  let correct = 0;
  questions.forEach((question, i) => {
    byKind[question.kind].total += 1;
    if (answers[i] === question.answer) {
      byKind[question.kind].correct += 1;
      correct += 1;
    }
  });
  const total = questions.length;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  return { correct, total, percent, band: bandFor(percent), byKind };
}
