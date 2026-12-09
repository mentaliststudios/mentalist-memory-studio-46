/**
 * Verbal items. English lives here; es/pt are in messages/content.*.ts as `iq.q<ID>…`.
 * ids 1–8 are reasoning puzzles, ids 101–106 are "In what way are … alike?" (similarities).
 */
export interface VerbalQuestion {
  id: number;
  group: "similarities" | "logic";
  /** 1 (easy) to 6 (hard). */
  weight: number;
  prompt: string;
  options: [string, string, string, string];
  /** Index of the correct option. */
  answer: number;
}

export const VERBAL_QUESTIONS: VerbalQuestion[] = [
  {
    id: 101,
    group: "similarities",
    weight: 1,
    prompt: "In what way are an apple and a banana alike?",
    options: [
      "Both grow underground",
      "Both are sweet drinks",
      "Both are fruits",
      "Both are metals",
    ],
    answer: 2,
  },
  {
    id: 102,
    group: "similarities",
    weight: 2,
    prompt: "In what way are a clock and a ruler alike?",
    options: [
      "Both are used to measure",
      "Both are used to cut",
      "Both are used to cook",
      "Both are used to paint",
    ],
    answer: 0,
  },
  {
    id: 103,
    group: "similarities",
    weight: 3,
    prompt: "In what way are a river and a road alike?",
    options: [
      "Both are always straight",
      "Both are paths along which things travel",
      "Both are made by people",
      "Both freeze in winter",
    ],
    answer: 1,
  },
  {
    id: 104,
    group: "similarities",
    weight: 4,
    prompt: "In what way are a poem and a symphony alike?",
    options: [
      "Both are written with words",
      "Both need a stage",
      "Both are played on instruments",
      "Both are forms of artistic expression",
    ],
    answer: 3,
  },
  {
    id: 105,
    group: "similarities",
    weight: 5,
    prompt: "In what way are a democracy and a monarchy alike?",
    options: [
      "Both are systems of government",
      "Both have a king",
      "Both choose leaders by lottery",
      "Both forbid voting",
    ],
    answer: 0,
  },
  {
    id: 106,
    group: "similarities",
    weight: 6,
    prompt: "In what way are praise and punishment alike?",
    options: [
      "Both are physical",
      "Both are illegal",
      "Both are ways of influencing behaviour",
      "Both are rewards",
    ],
    answer: 2,
  },
  {
    id: 1,
    group: "logic",
    weight: 2,
    prompt: "All roses are flowers. Some flowers fade quickly. Which statement must be true?",
    options: [
      "All roses fade quickly",
      "Roses are flowers",
      "Some roses fade quickly",
      "No flowers are roses",
    ],
    answer: 1,
  },
  {
    id: 2,
    group: "logic",
    weight: 1,
    prompt: "A book is to reading as a fork is to…",
    options: ["Cooking", "Writing", "Eating", "Kitchen"],
    answer: 2,
  },
  {
    id: 3,
    group: "logic",
    weight: 2,
    prompt: "Tom is taller than Ana. Ana is taller than Leo. Who is the shortest?",
    options: ["Leo", "Ana", "Tom", "Not enough information"],
    answer: 0,
  },
  {
    id: 4,
    group: "logic",
    weight: 2,
    prompt: "Which one does not belong with the others?",
    options: ["Piano", "Guitar", "Violin", "Hammer"],
    answer: 3,
  },
  {
    id: 5,
    group: "logic",
    weight: 4,
    prompt:
      "If 3 machines make 3 items in 3 minutes, how long do 100 machines need to make 100 items?",
    options: ["100 minutes", "33 minutes", "1 minute", "3 minutes"],
    answer: 3,
  },
  {
    id: 6,
    group: "logic",
    weight: 3,
    prompt: "Today is Wednesday. Which day was it 10 days ago?",
    options: ["Saturday", "Monday", "Friday", "Sunday"],
    answer: 3,
  },
  {
    id: 7,
    group: "logic",
    weight: 5,
    prompt:
      "A pen and an eraser cost 1.10 together. The pen costs 1.00 more than the eraser. How much is the eraser?",
    options: ["0.10", "0.15", "0.05", "0.01"],
    answer: 2,
  },
  {
    id: 8,
    group: "logic",
    weight: 2,
    prompt: "If A = 1, B = 2, C = 3 and so on, what is E + B?",
    options: ["6", "8", "7", "9"],
    answer: 2,
  },
];
