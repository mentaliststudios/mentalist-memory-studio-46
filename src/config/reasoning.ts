/** Verbal-logic questions. English lives here; es/pt are in messages/content.*.ts as `iq.q<N>…`. */
export interface LogicQuestion {
  id: number;
  prompt: string;
  options: [string, string, string, string];
  /** Index of the correct option. */
  answer: number;
}

export const LOGIC_QUESTIONS: LogicQuestion[] = [
  {
    id: 1,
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
    prompt: "A book is to reading as a fork is to…",
    options: ["Cooking", "Writing", "Eating", "Kitchen"],
    answer: 2,
  },
  {
    id: 3,
    prompt: "Tom is taller than Ana. Ana is taller than Leo. Who is the shortest?",
    options: ["Leo", "Ana", "Tom", "Not enough information"],
    answer: 0,
  },
  {
    id: 4,
    prompt: "Which one does not belong with the others?",
    options: ["Piano", "Guitar", "Violin", "Hammer"],
    answer: 3,
  },
  {
    id: 5,
    prompt:
      "If 3 machines make 3 items in 3 minutes, how long do 100 machines need to make 100 items?",
    options: ["100 minutes", "33 minutes", "1 minute", "3 minutes"],
    answer: 3,
  },
  {
    id: 6,
    prompt: "Today is Wednesday. Which day was it 10 days ago?",
    options: ["Saturday", "Monday", "Friday", "Sunday"],
    answer: 3,
  },
  {
    id: 7,
    prompt:
      "A pen and an eraser cost 1.10 together. The pen costs 1.00 more than the eraser. How much is the eraser?",
    options: ["0.10", "0.15", "0.05", "0.01"],
    answer: 2,
  },
  {
    id: 8,
    prompt: "If A = 1, B = 2, C = 3 and so on, what is E + B?",
    options: ["6", "8", "7", "9"],
    answer: 2,
  },
];
