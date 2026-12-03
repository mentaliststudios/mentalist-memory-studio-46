/** Animated, step-by-step lessons for the techniques library. Text is English-first. */

export interface LessonStep {
  title: string;
  /** What the lesson says at this step. Also the script for narration later. */
  caption: string;
  /** How long the step stays on screen while the lesson plays on its own. */
  durationMs: number;
}

export interface Lesson {
  /** Matches a technique id in techniques.ts. */
  techniqueId: string;
  title: string;
  steps: LessonStep[];
  /** Where the last step sends the learner to practice. */
  cta?: { label: string; to: "/memory-palace" };
}

export const lessons: Record<string, Lesson> = {
  "memory-palace": {
    techniqueId: "memory-palace",
    title: "Memory Palace",
    steps: [
      {
        title: "Pick a place you know",
        caption:
          "Start with a place you know by heart, like your home. You could walk through it with your eyes closed, and that is exactly the point.",
        durationMs: 9000,
      },
      {
        title: "Choose a route",
        caption:
          "Decide on one fixed path through it: the entrance, the living room, the kitchen, the bedroom. Each spot along the way is a stop.",
        durationMs: 9000,
      },
      {
        title: "Put a vivid image at each stop",
        caption:
          "Now place what you want to remember at each stop. Say you must buy milk, eggs, apples and fish. Make every image big, odd and funny: a giant milk carton blocking the door, eggs bouncing across the sofa.",
        durationMs: 11000,
      },
      {
        title: "Walk it again to recall",
        caption:
          "To remember the list, walk the route in your mind. At each stop the image is waiting for you: milk, eggs, apples, fish. In order, without effort.",
        durationMs: 10000,
      },
      {
        title: "Now build your own",
        caption:
          "Create your own palace, place a few memories at its stops, and test your recall. Spaced review brings each one back right before you would forget it.",
        durationMs: 8000,
      },
    ],
    cta: { label: "Build my palace", to: "/memory-palace" },
  },
};
