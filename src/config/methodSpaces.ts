import type { LetterCheck } from "@/lib/methods/checks";

export interface Example {
  prompt: string;
  answer: string;
  notes?: string;
}

/** What each method's personal area asks for. Palace has its own area, so it is not listed. */
export interface MethodSpace {
  /** "mnemonic": used as "New mnemonic", "Your mnemonics". */
  noun: string;
  plural: string;
  promptLabel: string;
  promptHint?: string;
  promptPlaceholder: string;
  answerLabel: string;
  answerPlaceholder: string;
  notesLabel: string;
  notesPlaceholder: string;
  /** Sentence shown above the prompt while reviewing. */
  reviewLead: string;
  emptyText: string;
  example: Example;
  /** More ready-made ideas the person can add with one tap. */
  extras: Example[];
  check?: LetterCheck;
}

export const methodSpaces: Record<string, MethodSpace> = {
  mnemonics: {
    noun: "mnemonic",
    plural: "mnemonics",
    promptLabel: "What do you need to remember?",
    promptHint: "List the items in order, separated by commas.",
    promptPlaceholder: "Mercury, Venus, Earth, Mars",
    answerLabel: "Your mnemonic phrase",
    answerPlaceholder: "My Very Educated Mother",
    notesLabel: "Picture it (optional)",
    notesPlaceholder: "A wise mother holding a model of the planets",
    reviewLead: "Recall your mnemonic for",
    emptyText:
      "Save the phrases you invent, then review them on a schedule until they are automatic.",
    example: {
      prompt: "Mercury, Venus, Earth, Mars",
      answer: "My Very Educated Mother",
    },
    check: "initials",
    extras: [
      { prompt: "Jupiter, Saturn, Uranus, Neptune", answer: "Just Smart Unicorns Nap" },
      { prompt: "North, East, South, West", answer: "Never Eat Soggy Waffles" },
      {
        prompt: "Parentheses, Exponents, Multiplication, Division",
        answer: "Please Excuse My Dear",
      },
    ],
  },
  acronyms: {
    noun: "acronym",
    plural: "acronyms",
    promptLabel: "What does it stand for?",
    promptHint: "List the items, separated by commas.",
    promptPlaceholder: "Honesty, Optimism, Empathy, Respect",
    answerLabel: "Your acronym",
    answerPlaceholder: "HERO",
    notesLabel: "Where you use it (optional)",
    notesPlaceholder: "Our team values",
    reviewLead: "Recall the acronym for",
    emptyText: "Save your acronyms and bring them back right before you would forget them.",
    example: { prompt: "Honesty, Optimism, Empathy, Respect", answer: "HERO" },
    check: "acronym",
    extras: [
      { prompt: "Read, Evaluate, Apply, Learn", answer: "REAL" },
      { prompt: "Focus, Observe, Connect, Understand, Stay calm", answer: "FOCUS" },
    ],
  },
  "first-letter": {
    noun: "sentence",
    plural: "sentences",
    promptLabel: "What do you need to remember?",
    promptHint: "List the items in order, separated by commas.",
    promptPlaceholder: "Red, Orange, Yellow, Green",
    answerLabel: "Your sentence",
    answerPlaceholder: "Rabbits Often Yawn Greatly",
    notesLabel: "Picture it (optional)",
    notesPlaceholder: "A sleepy rabbit yawning very wide",
    reviewLead: "Recall your sentence for",
    emptyText: "Save the sentences you build from first letters and review them over time.",
    example: { prompt: "Red, Orange, Yellow, Green", answer: "Rabbits Often Yawn Greatly" },
    check: "initials",
    extras: [
      { prompt: "Eggs, Milk, Bread, Rice", answer: "Every Morning Brings Rest" },
      { prompt: "Passport, Wallet, Keys, Phone", answer: "Penguins Wear Kilts Proudly" },
    ],
  },
  chunking: {
    noun: "chunked number",
    plural: "chunked numbers",
    promptLabel: "What is this number for?",
    promptPlaceholder: "My locker code",
    answerLabel: "The number, in groups",
    answerPlaceholder: "24 36 12",
    notesLabel: "Why these groups? (optional)",
    notesPlaceholder: "24 = my age, 36 = shoe size, 12 = month",
    reviewLead: "Recall the number for",
    emptyText: "Save numbers you want to keep, split into groups that mean something to you.",
    example: { prompt: "My locker code", answer: "24 36 12" },
    extras: [
      {
        prompt: "First digits of pi",
        answer: "3 14 159 265",
        notes: "3, then 14 (March 14), then 159 and 265",
      },
      {
        prompt: "Study room code",
        answer: "48 21 63",
        notes: "48 = bus line, 21 = floor, 63 = grandpa's age",
      },
    ],
  },
  "number-systems": {
    noun: "number image",
    plural: "number images",
    promptLabel: "Number",
    promptPlaceholder: "32",
    answerLabel: "Your image word",
    answerPlaceholder: "moon",
    notesLabel: "Picture it (optional)",
    notesPlaceholder: "A glowing moon rising over my street",
    reviewLead: "What image stands for the number",
    emptyText: "Build your own peg list: one image for each number, reviewed until it is instant.",
    example: { prompt: "32", answer: "moon" },
    extras: [
      { prompt: "41", answer: "rat", notes: "r + t" },
      { prompt: "05", answer: "soul", notes: "s + l" },
      { prompt: "10", answer: "toes", notes: "t + s" },
    ],
  },
  "visual-association": {
    noun: "association",
    plural: "associations",
    promptLabel: "What do you need to remember?",
    promptPlaceholder: "Capital of Australia",
    answerLabel: "The answer",
    answerPlaceholder: "Canberra",
    notesLabel: "Your wild scene",
    notesPlaceholder: "A kangaroo dancing the can-can on a giant can while a bear claps",
    reviewLead: "Recall the answer for",
    emptyText: "Save the pictures you invent. Reviewing the scene brings the fact back.",
    example: {
      prompt: "Capital of Australia",
      answer: "Canberra",
      notes: "A kangaroo dancing the can-can on a giant can while a bear claps",
    },
    extras: [
      {
        prompt: "Capital of Canada",
        answer: "Ottawa",
        notes: "An otter drinking water from a giant maple-leaf cup",
      },
      {
        prompt: "Capital of Turkey",
        answer: "Ankara",
        notes: "A turkey driving a car with an anchor in the trunk",
      },
    ],
  },
  "active-recall": {
    noun: "card",
    plural: "cards",
    promptLabel: "Question",
    promptPlaceholder: "What is the capital of Australia?",
    answerLabel: "Answer",
    answerPlaceholder: "Canberra",
    notesLabel: "Hint (optional)",
    notesPlaceholder: "Sounds like “can” + “bear”",
    reviewLead: "Answer from memory",
    emptyText: "Turn what you are learning into questions, then answer them before you look.",
    example: { prompt: "What is the capital of Australia?", answer: "Canberra" },
    extras: [
      { prompt: "In what year did the Berlin Wall fall?", answer: "1989" },
      { prompt: "Which is the largest planet in the solar system?", answer: "Jupiter" },
      {
        prompt: "What is the chemical symbol for gold?",
        answer: "Au",
        notes: "From the Latin “aurum”",
      },
    ],
  },
};

export const METHOD_FIELD_MAX_LENGTH = 300;
