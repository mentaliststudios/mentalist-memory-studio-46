import { normalizeText } from "./text";

/** Active Recall practice: answer before you look; what you miss comes back in the same session. */
export interface RecallFact {
  question: string;
  answer: string;
  /** Other accepted spellings. */
  accept?: string[];
}

export const RECALL_FACTS: RecallFact[] = [
  { question: "What is the capital of Australia?", answer: "Canberra" },
  { question: "What is the chemical symbol for gold?", answer: "Au" },
  { question: "Which planet is the largest in our solar system?", answer: "Jupiter" },
  { question: "In what year did humans first land on the Moon?", answer: "1969" },
  {
    question: "Who wrote Don Quixote?",
    answer: "Miguel de Cervantes",
    accept: ["Cervantes"],
  },
];

export function isCorrectAnswer(answer: string, fact: RecallFact): boolean {
  const typed = normalizeText(answer);
  if (!typed) return false;
  return [fact.answer, ...(fact.accept ?? [])].some((ok) => normalizeText(ok) === typed);
}

export interface RecallState {
  /** Indexes still to ask, in order. */
  queue: number[];
  /** Indexes answered right on the first try. */
  firstTry: number[];
  /** Indexes missed at least once. */
  missed: number[];
}

export function startRecall(total: number): RecallState {
  return { queue: Array.from({ length: total }, (_, i) => i), firstTry: [], missed: [] };
}

/**
 * Records an answer for the front of the queue. A miss goes to the back so it returns later in
 * the same session; a hit leaves the queue.
 */
export function answerRecall(state: RecallState, correct: boolean): RecallState {
  const [current, ...rest] = state.queue;
  if (current === undefined) return state;
  const seenBefore = state.missed.includes(current);
  if (correct) {
    return {
      queue: rest,
      firstTry: seenBefore ? state.firstTry : [...state.firstTry, current],
      missed: state.missed,
    };
  }
  return {
    queue: [...rest, current],
    firstTry: state.firstTry,
    missed: seenBefore ? state.missed : [...state.missed, current],
  };
}
