import { compareDigits } from "@/lib/lessons/chunking";
import { normalizeText, shuffle } from "@/lib/lessons/text";

export type TrainingLevel = "Beginner" | "Intermediate" | "Advanced" | "Expert";
export type Random = () => number;

/** What every exercise reports when it ends. */
export interface TrainingResult {
  correct: number;
  total: number;
  /** Small, JSON-safe details stored with the session. */
  details: Record<string, number | string | boolean>;
}

export const percent = (correct: number, total: number): number =>
  total > 0 ? Math.round((correct / total) * 100) : 0;

/* ---------- Visual memory: remember which squares lit up ---------- */

export const VISUAL_LEVELS: Record<
  TrainingLevel,
  { size: number; lit: number; viewMs: number; rounds: number }
> = {
  Beginner: { size: 3, lit: 3, viewMs: 3000, rounds: 3 },
  Intermediate: { size: 4, lit: 5, viewMs: 3500, rounds: 3 },
  Advanced: { size: 5, lit: 7, viewMs: 4000, rounds: 3 },
  Expert: { size: 5, lit: 10, viewMs: 3000, rounds: 4 },
};

export function pickCells(size: number, count: number, random: Random = Math.random): number[] {
  const all = Array.from({ length: size * size }, (_, i) => i);
  return shuffle(all, random)
    .slice(0, Math.min(count, all.length))
    .sort((a, b) => a - b);
}

/** Each correct square counts; each wrong square cancels one, so tapping everything scores 0. */
export function scoreCells(selected: readonly number[], target: readonly number[]) {
  const chosen = new Set(selected);
  const goal = new Set(target);
  const hits = [...chosen].filter((c) => goal.has(c)).length;
  const falseAlarms = chosen.size - hits;
  return { hits, falseAlarms, correct: Math.max(0, hits - falseAlarms), total: goal.size };
}

/* ---------- Sequence memory: digits shown one by one, typed back ---------- */

export const SEQUENCE_LEVELS: Record<
  TrainingLevel,
  { lengths: number[]; reverse: boolean; stepMs: number }
> = {
  Beginner: { lengths: [4, 5, 6], reverse: false, stepMs: 800 },
  Intermediate: { lengths: [5, 6, 7], reverse: false, stepMs: 700 },
  Advanced: { lengths: [5, 6, 7], reverse: true, stepMs: 700 },
  Expert: { lengths: [7, 8, 9], reverse: true, stepMs: 600 },
};

export function makeSequence(length: number, random: Random = Math.random): string {
  let out = "";
  for (let i = 0; i < length; i++) out += Math.floor(random() * 10);
  return out;
}

/** Digit-by-digit, in the right position. Reverse rounds expect the digits backwards. */
export function scoreSequence(answer: string, sequence: string, reverse: boolean) {
  const expected = reverse ? [...sequence].reverse().join("") : sequence;
  const check = compareDigits(answer, expected);
  return { expected, correct: check.correct, total: expected.length, exact: check.exact };
}

/* ---------- Word memory: study a list, then write what you remember ---------- */

export const WORD_POOL = [
  "lantern",
  "violin",
  "maple",
  "comet",
  "harbor",
  "pillow",
  "anchor",
  "button",
  "meadow",
  "candle",
  "pepper",
  "ladder",
  "marble",
  "orchid",
  "saddle",
  "thunder",
  "walnut",
  "falcon",
  "blanket",
  "compass",
  "dolphin",
  "feather",
  "glacier",
  "hammer",
  "island",
  "jungle",
  "kettle",
  "lemon",
  "magnet",
  "needle",
  "oyster",
  "pencil",
  "quartz",
  "ribbon",
  "spider",
  "tunnel",
  "velvet",
  "window",
  "yogurt",
  "zipper",
  "umbrella",
  "castle",
  "mirror",
  "rainbow",
  "carrot",
  "bridge",
  "cloud",
  "dragonfly",
  "elephant",
  "fountain",
  "garden",
  "guitar",
  "helmet",
  "honey",
  "iceberg",
  "jacket",
  "key",
  "kite",
  "lamp",
  "lighthouse",
  "mountain",
  "mushroom",
  "necklace",
  "ocean",
  "parrot",
  "peach",
  "penguin",
  "pyramid",
  "rabbit",
  "river",
  "rocket",
  "sailboat",
  "scissors",
  "shadow",
  "snowman",
  "sunflower",
  "sword",
  "telescope",
  "tiger",
  "tractor",
  "turtle",
  "vase",
  "volcano",
  "waterfall",
  "whale",
  "wizard",
  "bucket",
  "bottle",
  "bread",
  "broom",
  "butterfly",
  "cactus",
  "camera",
  "canoe",
  "cheese",
  "clock",
  "coconut",
  "crown",
  "diamond",
  "door",
  "drum",
  "eagle",
  "envelope",
  "flag",
  "fork",
  "frog",
  "giraffe",
  "globe",
  "hat",
  "hedgehog",
  "horse",
  "kangaroo",
  "knight",
  "leaf",
  "library",
  "lion",
  "map",
  "medal",
  "moon",
  "nest",
  "notebook",
  "onion",
  "owl",
  "paintbrush",
  "palm",
  "pearl",
  "piano",
  "pineapple",
  "pirate",
  "planet",
  "pumpkin",
  "puzzle",
  "rose",
  "saw",
  "scarf",
  "seashell",
  "shield",
  "shovel",
  "snail",
  "snow",
  "sofa",
  "spoon",
  "star",
  "strawberry",
  "suitcase",
  "sun",
  "swan",
  "table",
  "teapot",
  "tent",
  "tomato",
  "tower",
  "train",
  "treasure",
  "trumpet",
  "unicorn",
  "violet",
  "watch",
  "wheel",
  "windmill",
  "wolf",
  "zebra",
  "accordion",
  "bell",
  "candy",
  "chimney",
  "cookie",
  "desert",
  "fireplace",
  "flute",
  "ghost",
  "hammock",
];

export const WORD_LEVELS: Record<
  TrainingLevel,
  { count: number; studyMs: number; backward: boolean; rounds: number }
> = {
  Beginner: { count: 6, studyMs: 20000, backward: false, rounds: 2 },
  Intermediate: { count: 8, studyMs: 20000, backward: false, rounds: 2 },
  Advanced: { count: 8, studyMs: 20000, backward: true, rounds: 2 },
  Expert: { count: 12, studyMs: 25000, backward: true, rounds: 3 },
};

export function pickWords(
  count: number,
  random: Random = Math.random,
  pool: readonly string[] = WORD_POOL,
): string[] {
  return shuffle(pool, random).slice(0, count);
}

export function parseWords(text: string): string[] {
  const seen = new Set<string>();
  for (const part of text.split(/[\n,;]+|\s+/)) {
    const word = normalizeText(part);
    if (word) seen.add(word);
  }
  return [...seen];
}

/**
 * Forward rounds count every studied word you wrote, in any order.
 * Backward rounds need the last word first: a word counts only in its reversed position.
 */
export function scoreWords(text: string, words: readonly string[], backward: boolean) {
  const typed = backward
    ? text
        .split(/[\n,;]+|\s+/)
        .map(normalizeText)
        .filter(Boolean)
    : parseWords(text);
  const expected = (backward ? [...words].reverse() : [...words]).map(normalizeText);
  const correct = backward
    ? expected.filter((word, i) => typed[i] === word).length
    : expected.filter((word) => typed.includes(word)).length;
  return { correct, total: words.length };
}

/* ---------- Association challenge: unrelated pairs, cue -> partner ---------- */

export interface Pair {
  cue: string;
  partner: string;
}

export const ASSOCIATION_POOL: Pair[] = [
  { cue: "Kangaroo", partner: "Pocket watch" },
  { cue: "Spoon", partner: "Thunder" },
  { cue: "Lighthouse", partner: "Banana" },
  { cue: "Piano", partner: "Glacier" },
  { cue: "Scarf", partner: "Rocket" },
  { cue: "Cactus", partner: "Violin" },
  { cue: "Anchor", partner: "Pancake" },
  { cue: "Telescope", partner: "Sandwich" },
  { cue: "Bicycle", partner: "Volcano" },
  { cue: "Pillow", partner: "Dragon" },
  { cue: "Compass", partner: "Lemon" },
  { cue: "Ladder", partner: "Octopus" },
  { cue: "Penguin", partner: "Trombone" },
  { cue: "Moon", partner: "Spaghetti" },
  { cue: "Zebra", partner: "Umbrella" },
  { cue: "Castle", partner: "Sneaker" },
  { cue: "Robot", partner: "Pineapple" },
  { cue: "Whale", partner: "Chandelier" },
  { cue: "Tiger", partner: "Typewriter" },
  { cue: "Snowman", partner: "Guitar" },
  { cue: "Pirate", partner: "Toothbrush" },
  { cue: "Elephant", partner: "Balloon" },
  { cue: "Rainbow", partner: "Hammer" },
  { cue: "Dinosaur", partner: "Teapot" },
  { cue: "Mermaid", partner: "Calculator" },
  { cue: "Lion", partner: "Paintbrush" },
  { cue: "Giraffe", partner: "Suitcase" },
  { cue: "Mountain", partner: "Donut" },
  { cue: "Frog", partner: "Crown" },
  { cue: "Candle", partner: "Submarine" },
  { cue: "Knight", partner: "Pizza" },
  { cue: "Dolphin", partner: "Clock" },
  { cue: "Cloud", partner: "Fork" },
  { cue: "Bear", partner: "Skateboard" },
  { cue: "Camel", partner: "Microphone" },
  { cue: "Astronaut", partner: "Carrot" },
  { cue: "Turtle", partner: "Lamp" },
  { cue: "Kite", partner: "Cheese" },
  { cue: "Snail", partner: "Helmet" },
  { cue: "Fox", partner: "Telephone" },
  { cue: "Parrot", partner: "Sofa" },
  { cue: "Bridge", partner: "Strawberry" },
  { cue: "Swan", partner: "Wrench" },
  { cue: "Cow", partner: "Rollercoaster" },
  { cue: "Tractor", partner: "Flamingo" },
  { cue: "Mushroom", partner: "Bell" },
  { cue: "Jellyfish", partner: "Bookshelf" },
  { cue: "Train", partner: "Pumpkin" },
  { cue: "Peacock", partner: "Frying pan" },
  { cue: "Koala", partner: "Bathtub" },
  { cue: "Eagle", partner: "Cookie" },
  { cue: "Moose", partner: "Watermelon" },
  { cue: "Ladybug", partner: "Drum" },
  { cue: "Seahorse", partner: "Radio" },
  { cue: "Gorilla", partner: "Tulip" },
];

export const ASSOCIATION_LEVELS: Record<
  TrainingLevel,
  { pairs: number; studyMs: number; rounds: number }
> = {
  Beginner: { pairs: 4, studyMs: 20000, rounds: 2 },
  Intermediate: { pairs: 6, studyMs: 25000, rounds: 2 },
  Advanced: { pairs: 8, studyMs: 30000, rounds: 2 },
  Expert: { pairs: 11, studyMs: 40000, rounds: 3 },
};

export function pickPairs(
  count: number,
  random: Random = Math.random,
  pool: readonly Pair[] = ASSOCIATION_POOL,
): Pair[] {
  return shuffle(pool, random).slice(0, count);
}

/** Sums round results into one session result. */
export function combine(
  parts: { correct: number; total: number }[],
  details: TrainingResult["details"] = {},
): TrainingResult {
  return {
    correct: parts.reduce((s, p) => s + p.correct, 0),
    total: parts.reduce((s, p) => s + p.total, 0),
    details: { ...details, rounds: parts.length },
  };
}

/* ---------- Pattern path: tiles light up one by one, tap them in the same order ---------- */

export const PATTERN_LEVELS: Record<
  TrainingLevel,
  { size: number; lengths: number[]; stepMs: number }
> = {
  Beginner: { size: 3, lengths: [3, 4, 5], stepMs: 750 },
  Intermediate: { size: 3, lengths: [4, 5, 6], stepMs: 650 },
  Advanced: { size: 3, lengths: [5, 6, 7], stepMs: 550 },
  Expert: { size: 4, lengths: [6, 7, 8, 9], stepMs: 480 },
};

/** A path of tiles where the same tile never lights twice in a row, so every flash is seen. */
export function makePath(size: number, length: number, random: Random = Math.random): number[] {
  const cells = size * size;
  const path: number[] = [];
  for (let i = 0; i < length; i++) {
    let next = Math.floor(random() * cells);
    if (next === path[i - 1]) next = (next + 1 + Math.floor(random() * (cells - 1))) % cells;
    path.push(next);
  }
  return path;
}

/** One point for each tap that is the right tile in the right position. */
export function scorePath(taps: readonly number[], path: readonly number[]) {
  const correct = path.filter((cell, i) => taps[i] === cell).length;
  return { correct, total: path.length, exact: correct === path.length };
}

/* ---------- Names and jobs: study who does what, then answer by choice ---------- */

export const NAME_POOL = [
  "Ana",
  "Marco",
  "Lena",
  "Omar",
  "Yuki",
  "Sofia",
  "Liam",
  "Chloe",
  "Diego",
  "Maya",
  "Noah",
  "Zara",
  "Hugo",
  "Iris",
  "Leo",
  "Nina",
  "Elena",
  "Tomas",
  "Aisha",
  "Pedro",
  "Clara",
  "Ivan",
  "Laila",
  "Mateo",
  "Rosa",
  "Felix",
  "Nadia",
  "Bruno",
  "Alma",
  "Kenji",
  "Paula",
  "Samir",
  "Eva",
  "Dario",
  "Mila",
  "Jonas",
  "Tessa",
  "Victor",
  "Amira",
  "Lucas",
  "Bea",
  "Rafael",
  "Greta",
  "Ravi",
  "Olga",
  "Theo",
  "Camila",
  "Hana",
  "Ricardo",
  "Sara",
];

export const JOB_POOL = [
  "baker",
  "pilot",
  "teacher",
  "nurse",
  "chef",
  "farmer",
  "painter",
  "singer",
  "doctor",
  "plumber",
  "driver",
  "dancer",
  "writer",
  "tailor",
  "fisher",
  "gardener",
  "carpenter",
  "firefighter",
  "dentist",
  "judge",
  "lawyer",
  "mechanic",
  "musician",
  "photographer",
  "sailor",
  "scientist",
  "soldier",
  "waiter",
  "butcher",
  "cashier",
  "electrician",
  "engineer",
  "actor",
  "architect",
  "barber",
  "cleaner",
  "clown",
  "detective",
  "florist",
  "guard",
  "jeweler",
  "librarian",
  "miner",
  "pharmacist",
  "poet",
  "potter",
  "postman",
  "shepherd",
  "surgeon",
];

export const NAME_LEVELS: Record<
  TrainingLevel,
  { people: number; studyMs: number; rounds: number }
> = {
  Beginner: { people: 3, studyMs: 20000, rounds: 2 },
  Intermediate: { people: 4, studyMs: 25000, rounds: 2 },
  Advanced: { people: 6, studyMs: 35000, rounds: 2 },
  Expert: { people: 8, studyMs: 45000, rounds: 3 },
};

export interface Person {
  name: string;
  job: string;
}

/** People with different names and different jobs, so each answer is unambiguous. */
export function pickPeople(
  count: number,
  random: Random = Math.random,
  jobs: readonly string[] = JOB_POOL,
  names: readonly string[] = NAME_POOL,
): Person[] {
  const n = shuffle(names, random).slice(0, count);
  const j = shuffle(jobs, random).slice(0, count);
  return n.map((name, i) => ({ name, job: j[i] ?? "" }));
}

/** The right job plus other jobs from the list, in random order. */
export function makeOptions(
  answer: string,
  jobs: readonly string[],
  random: Random = Math.random,
  total = 4,
): string[] {
  const others = shuffle(
    jobs.filter((job) => job !== answer),
    random,
  ).slice(0, Math.max(0, total - 1));
  return shuffle([answer, ...others], random);
}
