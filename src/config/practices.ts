import type { PracticeRound } from "@/config/lessons";

/** What "Start method" does for each technique. Methods without an entry show "Practice soon". */
export type Practice =
  | { kind: "route"; to: "/memory-palace"; description: string }
  | { kind: "rounds"; noun: string; rounds: PracticeRound[] }
  /** A bespoke exercise; its component is registered in PracticeDialog. */
  | { kind: "custom" };

export const practices: Record<string, Practice> = {
  "memory-palace": {
    kind: "route",
    to: "/memory-palace",
    description: "Build a palace and place your memories at its stops.",
  },
  mnemonics: {
    kind: "rounds",
    noun: "mnemonics",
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
  acronyms: {
    kind: "rounds",
    noun: "acronyms",
    rounds: [
      {
        prompt: "Steps of a good routine: make the acronym in order.",
        items: ["Plan", "Act", "Check", "Evaluate"],
        ordered: true,
        placeholder: "P A C E",
      },
      {
        prompt: "Team values. Rearrange the first letters into a word.",
        items: ["Honesty", "Optimism", "Empathy", "Respect"],
        ordered: false,
        placeholder: "HERO",
      },
      {
        prompt: "Warm-up checklist, in order.",
        items: ["Stretch", "Hydrate", "Eat", "Rest", "Prepare"],
        ordered: true,
        placeholder: "S H E R P",
      },
      {
        prompt: "Group goals. Rearrange the first letters into a word.",
        items: ["Memory", "Aim", "Energy", "Trust"],
        ordered: false,
        placeholder: "TEAM",
      },
    ],
  },
  "first-letter": {
    kind: "rounds",
    noun: "sentences",
    rounds: [
      {
        prompt:
          "Colors of the rainbow, in order: Red, Orange, Yellow, Green, Blue, Indigo, Violet.",
        letters: ["R", "O", "Y", "G", "B", "I", "V"],
        placeholder: "Rabbits Often Yawn Greatly But Instantly Vanish",
      },
      {
        prompt: "Taxonomy: Kingdom, Phylum, Class, Order, Family, Genus, Species.",
        letters: ["K", "P", "C", "O", "F", "G", "S"],
        placeholder: "Kind Pandas Chew Oranges For Great Snacks",
      },
      {
        prompt:
          "Layers of the atmosphere: Troposphere, Stratosphere, Mesosphere, Thermosphere, Exosphere.",
        letters: ["T", "S", "M", "T", "E"],
        placeholder: "Tiny Snails Move Through Everything",
      },
      {
        prompt: "Stages of mitosis: Prophase, Metaphase, Anaphase, Telophase.",
        letters: ["P", "M", "A", "T"],
        placeholder: "Pink Mice Always Tango",
      },
    ],
  },
  "visual-association": { kind: "custom" },
  "active-recall": { kind: "custom" },
  chunking: { kind: "custom" },
  "number-systems": { kind: "custom" },
};
