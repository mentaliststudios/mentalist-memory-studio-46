import {
  ArrowDownUp,
  CircleHelp,
  Copy,
  Eye,
  Grid3x3,
  KeyRound,
  Link2,
  Rewind,
  ScanEye,
  BookOpenText,
  ListOrdered,
  Users,
  WholeWord,
  type LucideIcon,
} from "lucide-react";

import type { Accent } from "@/lib/accents";

export type TrainingCategoryId =
  | "visual"
  | "sequence"
  | "words"
  | "association"
  | "pattern"
  | "names"
  | "match"
  | "missing"
  | "order"
  | "codes"
  | "story"
  | "count"
  | "reverse";

export interface TrainingCategory {
  id: TrainingCategoryId;
  name: string;
  description: string;
  skills: string[];
  icon: LucideIcon;
  accent: Accent;
}

export const trainingCategories: TrainingCategory[] = [
  {
    id: "visual",
    name: "Visual Memory",
    description: "Remember positions, colors and shapes after a quick glance.",
    skills: ["Spatial recall", "Attention to detail"],
    icon: Eye,
    accent: "brand",
  },
  {
    id: "sequence",
    name: "Sequence Memory",
    description: "Hold an order in mind — digits, steps and patterns — and play it back.",
    skills: ["Ordering", "Working memory"],
    icon: ListOrdered,
    accent: "mint",
  },
  {
    id: "words",
    name: "Word Memory",
    description: "Study a list of words, then recall as many as you can, forward and backward.",
    skills: ["Verbal recall", "Imagery"],
    icon: WholeWord,
    accent: "sun",
  },
  {
    id: "association",
    name: "Association Challenge",
    description:
      "Pair unrelated ideas with a vivid link, then rebuild the connections from memory.",
    skills: ["Linking", "Creativity"],
    icon: Link2,
    accent: "blush",
  },
  {
    id: "pattern",
    name: "Pattern Path",
    description: "Watch tiles light up one by one, then tap the same path in the same order.",
    skills: ["Spatial sequence", "Focus"],
    icon: Grid3x3,
    accent: "sun",
  },
  {
    id: "names",
    name: "Names and Jobs",
    description: "Meet a few people, remember what each one does, then match names to jobs.",
    skills: ["Names", "Linking"],
    icon: Users,
    accent: "brand",
  },
  {
    id: "match",
    name: "Card Match",
    description: "Flip the cards two at a time and find every pair with as few misses as you can.",
    skills: ["Position memory", "Strategy"],
    icon: Copy,
    accent: "mint",
  },
  {
    id: "missing",
    name: "What's Missing?",
    description: "Study a set of words. One disappears: spot which one it was.",
    skills: ["Observation", "Recall"],
    icon: CircleHelp,
    accent: "blush",
  },
  {
    id: "order",
    name: "Order Up",
    description: "Study words in order, then tap them back in exactly the same order.",
    skills: ["Order memory", "Sequencing"],
    icon: ArrowDownUp,
    accent: "sun",
  },
  {
    id: "codes",
    name: "Number Codes",
    description: "Learn which two-digit code belongs to each word, then recall the codes.",
    skills: ["Pairing", "Number memory"],
    icon: KeyRound,
    accent: "brand",
  },
  {
    id: "story",
    name: "Short Story",
    description: "Read a mini-story, then answer questions about its details.",
    skills: ["Comprehension", "Detail recall"],
    icon: BookOpenText,
    accent: "mint",
  },
  {
    id: "count",
    name: "Flash Count",
    description: "Dots flash on a grid for a moment: say how many you saw.",
    skills: ["Quick perception", "Attention"],
    icon: ScanEye,
    accent: "blush",
  },
  {
    id: "reverse",
    name: "Backwards",
    description: "Study words in order, then tap them from the last to the first.",
    skills: ["Working memory", "Reverse order"],
    icon: Rewind,
    accent: "sun",
  },
];

export const difficultyLevels = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;
