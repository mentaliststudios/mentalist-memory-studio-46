import type { TrainingCategoryId } from "@/config/training";

export interface TrailStep {
  category: TrainingCategoryId;
  /** Climb tier that must be cleared (70% or more) to finish the step. */
  tier: number;
}

export interface Trail {
  id: "kickstart" | "numbers" | "words";
  steps: TrailStep[];
}

/** Guided programs: each step is a Climb tier to clear, in order. Progress comes from saved sessions. */
export const trails: Trail[] = [
  {
    id: "kickstart",
    steps: [
      { category: "visual", tier: 1 },
      { category: "sequence", tier: 1 },
      { category: "words", tier: 2 },
      { category: "match", tier: 2 },
      { category: "association", tier: 2 },
      { category: "pattern", tier: 3 },
      { category: "names", tier: 3 },
    ],
  },
  {
    id: "numbers",
    steps: [
      { category: "sequence", tier: 2 },
      { category: "pattern", tier: 3 },
      { category: "sequence", tier: 4 },
      { category: "visual", tier: 4 },
      { category: "pattern", tier: 5 },
      { category: "sequence", tier: 6 },
      { category: "sequence", tier: 8 },
    ],
  },
  {
    id: "words",
    steps: [
      { category: "words", tier: 3 },
      { category: "missing", tier: 3 },
      { category: "association", tier: 4 },
      { category: "names", tier: 4 },
      { category: "words", tier: 6 },
      { category: "association", tier: 7 },
      { category: "words", tier: 9 },
    ],
  },
];
