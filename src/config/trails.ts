import type { TrainingCategoryId } from "@/config/training";

export interface TrailStep {
  category: TrainingCategoryId;
  /** Climb tier that must be cleared (70% or more) to finish the step. */
  tier: number;
}

export interface Trail {
  id: "kickstart" | "numbers" | "words" | "order" | "codes" | "master";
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
  {
    id: "order",
    steps: [
      { category: "order", tier: 1 },
      { category: "missing", tier: 2 },
      { category: "order", tier: 3 },
      { category: "match", tier: 4 },
      { category: "order", tier: 5 },
      { category: "missing", tier: 6 },
      { category: "order", tier: 8 },
    ],
  },
  {
    id: "codes",
    steps: [
      { category: "codes", tier: 1 },
      { category: "sequence", tier: 3 },
      { category: "codes", tier: 3 },
      { category: "pattern", tier: 4 },
      { category: "codes", tier: 5 },
      { category: "sequence", tier: 7 },
      { category: "codes", tier: 7 },
    ],
  },
  {
    id: "master",
    steps: [
      { category: "visual", tier: 6 },
      { category: "words", tier: 8 },
      { category: "names", tier: 7 },
      { category: "association", tier: 8 },
      { category: "order", tier: 10 },
      { category: "codes", tier: 9 },
      { category: "missing", tier: 10 },
      { category: "pattern", tier: 10 },
    ],
  },
];
