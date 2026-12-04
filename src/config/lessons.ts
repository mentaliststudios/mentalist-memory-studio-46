/** Animated, step-by-step lessons for the techniques library. Text is English-first. */

export interface LessonStep {
  title: string;
  /** What the lesson says at this step. Also the script for narration later. */
  caption: string;
  /** How long the step stays on screen while the lesson plays on its own. */
  durationMs: number;
}

/** A short "try it now" at the end of a lesson: write a phrase that follows the given letters. */
export interface PhrasePractice {
  prompt: string;
  letters: string[];
  placeholder: string;
}

/** Build an acronym from the first letters of a list, in order or rearranged into a word. */
export interface AcronymPractice {
  prompt: string;
  items: string[];
  ordered: boolean;
  placeholder: string;
}

export type PracticeRound = PhrasePractice | AcronymPractice;

export interface Lesson {
  /** Matches a technique id in techniques.ts. */
  techniqueId: string;
  title: string;
  steps: LessonStep[];
  /** Where the last step sends the learner to practice. */
  cta?: { label: string; to: "/memory-palace" };
  /** Shown on the last step in place of the animation. */
  practice?: PracticeRound;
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
  mnemonics: {
    techniqueId: "mnemonics",
    title: "Mnemonics",
    steps: [
      {
        title: "Make dry facts friendlier",
        caption:
          "Some things have no picture and no meaning, like the notes E, G, B, D, F on the lines of the treble staff. Five loose letters are easy to scramble.",
        durationMs: 9000,
      },
      {
        title: "Phrases, rhymes and stories",
        caption:
          "A mnemonic wraps the facts in something your brain loves. It can be a phrase with the same first letters, a rhyme, or a tiny story. “Every Good Boy Does Fine” is all five notes, in order.",
        durationMs: 10000,
      },
      {
        title: "Yours beats borrowed",
        caption:
          "A silly or personal mnemonic sticks better than a famous one. “Every Gorilla Barks During Fireworks” is odd, so it is memorable. Use your own jokes, names and places.",
        durationMs: 10000,
      },
      {
        title: "Say it, then test it",
        caption:
          "Say your mnemonic out loud a few times, then check yourself the next day. Add it to a memory in your palace and spaced review will bring it back at the right time.",
        durationMs: 9000,
      },
      {
        title: "Now you try",
        caption:
          "Here are the lines of the bass staff: G, B, D, F, A. Write a phrase with one word for each letter, in order.",
        durationMs: 8000,
      },
    ],
    cta: { label: "Go to my palaces", to: "/memory-palace" },
    practice: {
      prompt: "Make a phrase for the bass staff lines:",
      letters: ["G", "B", "D", "F", "A"],
      placeholder: "Good Bears Dance For Applause",
    },
  },
  acronyms: {
    techniqueId: "acronyms",
    title: "Acronyms",
    steps: [
      {
        title: "Squeeze a list into one word",
        caption:
          "A long list is hard to hold. An acronym squeezes it into one short word, like HOMES for the Great Lakes: Huron, Ontario, Michigan, Erie, Superior.",
        durationMs: 9000,
      },
      {
        title: "Take the first letter of each item",
        caption:
          "Pull out the first letter of every item. These letters are your cues, and each one points straight back to its item.",
        durationMs: 9000,
      },
      {
        title: "Make it a word you can say",
        caption:
          "Arrange the letters into something easy to say. Sometimes the order already works, like HOMES. Sometimes you add spaces, like ROY G BIV, or rearrange the letters to find a real word.",
        durationMs: 10000,
      },
      {
        title: "Unpack it later",
        caption:
          "To recall the list, say the word and unpack it letter by letter: H, Huron. O, Ontario. M, Michigan. The word is the key, and the letters unlock the list.",
        durationMs: 10000,
      },
      {
        title: "Now you try",
        caption:
          "Build an acronym from this list. Type the first letters in order, spaces are fine.",
        durationMs: 8000,
      },
    ],
    cta: { label: "Go to my palaces", to: "/memory-palace" },
    practice: {
      prompt: "Make an acronym for the steps of staying calm:",
      items: ["Smile", "Think", "Observe", "Plan"],
      ordered: true,
      placeholder: "S T O P",
    },
  },
  "first-letter": {
    techniqueId: "first-letter",
    title: "First-Letter Method",
    steps: [
      {
        title: "When order matters",
        caption:
          "Some lists must be recalled in order, like the planets from the Sun. A word from the first letters is not always possible, but a sentence always is.",
        durationMs: 9000,
      },
      {
        title: "Keep each first letter",
        caption:
          "Take the first letter of every item, in order: M, V, E, M, J, S, U, N. Each letter will start exactly one word of your sentence.",
        durationMs: 9000,
      },
      {
        title: "Build a sentence",
        caption:
          "Write one sentence with one word per letter: My Very Educated Mother Just Served Us Nachos. The sentence carries the order for you.",
        durationMs: 10000,
      },
      {
        title: "Walk the sentence",
        caption:
          "To recall, say the sentence slowly. My, Mercury. Very, Venus. Educated, Earth. Each word unlocks the next item, in the right order.",
        durationMs: 10000,
      },
      {
        title: "Now you try",
        caption:
          "Write a sentence for the compass directions, clockwise: N, E, S, W. One word per letter, in order.",
        durationMs: 8000,
      },
    ],
    cta: { label: "Go to my palaces", to: "/memory-palace" },
    practice: {
      prompt: "Make a sentence for the compass directions, clockwise:",
      letters: ["N", "E", "S", "W"],
      placeholder: "Never Eat Soggy Waffles",
    },
  },
  chunking: {
    techniqueId: "chunking",
    title: "Chunking",
    steps: [
      {
        title: "Your short-term memory is small",
        caption:
          "We can hold only a handful of items at once, roughly four to seven. A phone number of ten separate digits is more than that, which is why it slips away.",
        durationMs: 9000,
      },
      {
        title: "Group the digits",
        caption:
          "Split the number into chunks: 415, 555, 0199. Ten digits become three pieces, and three pieces fit easily.",
        durationMs: 9000,
      },
      {
        title: "Use groups you already know",
        caption:
          "Choose groupings that mean something to you: an area code, a year, a birthday, a pattern. The more familiar a chunk is, the lighter it feels.",
        durationMs: 10000,
      },
      {
        title: "Recall one chunk at a time",
        caption:
          "To remember, say the chunks one after another: four-one-five, five-five-five, zero-one-nine-nine. You are recalling three things, not ten.",
        durationMs: 10000,
      },
      {
        title: "Now you try",
        caption:
          "Four short rounds. See the digits for a few seconds, type them back, and compare how it feels with and without groups.",
        durationMs: 8000,
      },
    ],
    cta: { label: "Go to my palaces", to: "/memory-palace" },
  },
  "number-systems": {
    techniqueId: "number-systems",
    title: "Number Memorization Systems",
    steps: [
      {
        title: "Numbers have no picture",
        caption:
          "A number like 32 is abstract. Your brain holds images far better than digits, so the trick is to turn numbers into pictures.",
        durationMs: 9000,
      },
      {
        title: "Give each digit a sound",
        caption:
          "The Major System gives every digit a consonant sound: 1 is T or D, 2 is N, 3 is M, 4 is R, and so on. Vowels are free, so you can add them wherever you like.",
        durationMs: 11000,
      },
      {
        title: "Add vowels to make a word",
        caption:
          "Take 32: 3 is M and 2 is N. Add a vowel and you get MooN. Now 32 is a picture you can see: a moon.",
        durationMs: 10000,
      },
      {
        title: "Chain the pictures",
        caption:
          "A long number becomes a chain of images: 32 moon, 14 door, 79 cap. Place them along your Memory Palace and walk the route to read the number back.",
        durationMs: 10000,
      },
      {
        title: "Now you try",
        caption:
          "A short quiz on the sounds and words. Take your time: a few rounds and the table starts to feel automatic.",
        durationMs: 8000,
      },
    ],
    cta: { label: "Go to my palaces", to: "/memory-palace" },
  },
};
