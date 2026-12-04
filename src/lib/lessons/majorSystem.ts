/** The Major System: digits become consonant sounds, and sounds become words you can picture. */
export const DIGIT_SOUNDS: Record<string, string> = {
  "0": "S, Z",
  "1": "T, D",
  "2": "N",
  "3": "M",
  "4": "R",
  "5": "L",
  "6": "J, SH, CH",
  "7": "K, G",
  "8": "F, V",
  "9": "P, B",
};

const LETTER_DIGIT: Record<string, string> = {
  s: "0",
  z: "0",
  t: "1",
  d: "1",
  n: "2",
  m: "3",
  r: "4",
  l: "5",
  j: "6",
  k: "7",
  c: "7",
  g: "7",
  q: "7",
  f: "8",
  v: "8",
  p: "9",
  b: "9",
};

/** Digits for a simple word: vowels, w, h, y are ignored; "sh" and "ch" count as one sound. */
export function majorDigits(word: string): string {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  let out = "";
  for (let i = 0; i < w.length; i++) {
    const pair = w.slice(i, i + 2);
    if (pair === "sh" || pair === "ch") {
      out += "6";
      i++;
      continue;
    }
    const digit = LETTER_DIGIT[w[i]!];
    if (digit && w[i] !== w[i - 1]) out += digit;
  }
  return out;
}

export const WORDS: { word: string; digits: string }[] = [
  { word: "moon", digits: "32" },
  { word: "door", digits: "14" },
  { word: "cap", digits: "79" },
  { word: "rain", digits: "42" },
  { word: "sun", digits: "02" },
  { word: "cat", digits: "71" },
  { word: "leaf", digits: "58" },
  { word: "fish", digits: "86" },
  { word: "nail", digits: "25" },
  { word: "sheep", digits: "69" },
];

export interface QuizQuestion {
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

/** Rotate so the right answer is not always first (deterministic, so it can be tested). */
const rotate = <T>(items: T[], by: number): T[] =>
  items.map((_, i) => items[(i + by) % items.length]!);

const pickOthers = <T>(all: T[], not: T, count: number, offset: number): T[] => {
  const pool = all.filter((x) => x !== not);
  return Array.from({ length: count }, (_, i) => pool[(offset + i * 2) % pool.length]!);
};

export function buildQuiz(): QuizQuestion[] {
  const soundDigits = ["3", "7", "9", "6"];
  const allSounds = Object.values(DIGIT_SOUNDS);
  const sounds = soundDigits.map<QuizQuestion>((digit, i) => {
    const answer = DIGIT_SOUNDS[digit]!;
    return {
      prompt: `Which sound goes with the digit ${digit}?`,
      options: rotate([answer, ...pickOthers(allSounds, answer, 3, i)], i + 1),
      answer,
      explain: `${digit} = ${answer}`,
    };
  });

  const allDigits = WORDS.map((w) => w.digits);
  const allWords = WORDS.map((w) => w.word);
  const toNumber = WORDS.slice(0, 3).map<QuizQuestion>((w, i) => ({
    prompt: `Which number does “${w.word}” stand for?`,
    options: rotate([w.digits, ...pickOthers(allDigits, w.digits, 3, i + 1)], i + 2),
    answer: w.digits,
    explain: `${w.word} → ${[...w.digits].map((d) => DIGIT_SOUNDS[d]).join(" · ")} → ${w.digits}`,
  }));
  const toWord = WORDS.slice(3, 6).map<QuizQuestion>((w, i) => ({
    prompt: `Which word stands for ${w.digits}?`,
    options: rotate([w.word, ...pickOthers(allWords, w.word, 3, i + 1)], i + 1),
    answer: w.word,
    explain: `${w.digits} → ${[...w.digits].map((d) => DIGIT_SOUNDS[d]).join(" · ")} → ${w.word}`,
  }));
  return [...sounds.slice(0, 2), ...toNumber, ...sounds.slice(2), ...toWord];
}
