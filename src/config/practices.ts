import type { PhrasePractice } from "@/config/lessons";

/** What "Start method" does for each technique. Methods without an entry show "Practice soon". */
export type Practice =
  | { kind: "route"; to: "/memory-palace"; description: string }
  | { kind: "phrase"; rounds: PhrasePractice[] };

export const practices: Record<string, Practice> = {
  "memory-palace": {
    kind: "route",
    to: "/memory-palace",
    description: "Build a palace and place your memories at its stops.",
  },
  mnemonics: {
    kind: "phrase",
    rounds: [
      {
        prompt: "Treble staff spaces: F, A, C, E. Make a phrase.",
        letters: ["F", "A", "C", "E"],
        placeholder: "Funny Apes Chew Eggs",
      },
      {
        prompt: "Bass staff spaces: A, C, E, G. Make a phrase.",
        letters: ["A", "C", "E", "G"],
        placeholder: "All Cows Eat Grass",
      },
      {
        prompt: "The Great Lakes (Huron, Ontario, Michigan, Erie, Superior): H, O, M, E, S.",
        letters: ["H", "O", "M", "E", "S"],
        placeholder: "Happy Otters Make Everyone Smile",
      },
      {
        prompt: "Order of operations: P, E, M, D, A, S. Make a phrase.",
        letters: ["P", "E", "M", "D", "A", "S"],
        placeholder: "Penguins Eat Many Dull Apple Slices",
      },
    ],
  },
};
