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
  "visual-association": {
    techniqueId: "visual-association",
    title: "Visual Association",
    steps: [
      {
        title: "Turn facts into pictures",
        caption:
          "Your brain holds pictures far better than abstract words. Take a fact like “the capital of Australia is Canberra”. A name on its own is slippery, so we will give it a picture.",
        durationMs: 9000,
      },
      {
        title: "Hear a sound-alike",
        caption:
          "Listen to the word for something you can see. “Canberra” sounds like “can” plus “bear”. Both are things you can picture, and that is all you need.",
        durationMs: 9000,
      },
      {
        title: "Make it big, odd and alive",
        caption:
          "Now build one scene: a kangaroo, for Australia, dancing the can-can on a giant tin can while a bear claps along. Exaggerate, add motion and emotion. The stranger the picture, the stronger the memory.",
        durationMs: 11000,
      },
      {
        title: "Follow the chain back",
        caption:
          "Later, the cue brings it all back. Australia, kangaroo, can and bear, Canberra. You are not memorizing a word; you are replaying a scene you made yourself.",
        durationMs: 10000,
      },
      {
        title: "Try it with your own facts",
        caption:
          "Pick something you want to remember, find a sound-alike, and picture one wild scene. Place it at a stop in your palace and test your recall.",
        durationMs: 8000,
      },
    ],
    cta: { label: "Place a memory", to: "/memory-palace" },
  },
  "active-recall": {
    techniqueId: "active-recall",
    title: "Active Recall",
    steps: [
      {
        title: "Pulling beats rereading",
        caption:
          "Rereading feels easy, which is why it fools us. Pulling an answer out of your own head feels harder, and that effort is exactly what strengthens the memory.",
        durationMs: 9000,
      },
      {
        title: "Answer before you look",
        caption:
          "Take a question like “What is the capital of Australia?” and try to answer it first, even if you are not sure. Say it or type it. The attempt is the training.",
        durationMs: 9000,
      },
      {
        title: "Check, then be honest",
        caption:
          "Now reveal the answer and rate yourself honestly: forgot, hard, good or easy. A generous rating only hides what you still need to practice.",
        durationMs: 9000,
      },
      {
        title: "Misses come back sooner",
        caption:
          "What you forgot returns within minutes. What you knew returns after a day, then a few days, then a week or more. Each success earns a longer gap, so you review less and remember more.",
        durationMs: 10000,
      },
      {
        title: "Test your own memories",
        caption:
          "Add a question and answer to any memory in your palace. Mentalist will quiz you on it and schedule each review at the right time.",
        durationMs: 8000,
      },
    ],
    cta: { label: "Go to my palaces", to: "/memory-palace" },
  },
};
