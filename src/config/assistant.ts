import {
  BookOpen,
  Brain,
  CalendarDays,
  Castle,
  Crosshair,
  Flame,
  GraduationCap,
  Hash,
  Mic,
  Moon,
  Orbit,
  Quote,
  Repeat,
  ShoppingCart,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import type { Accent } from "@/lib/accents";

export interface AssistantPrompt {
  text: string;
  icon: LucideIcon;
  accent: Accent;
}

export const suggestedPrompts: AssistantPrompt[] = [
  { text: "Help me memorize the planets.", icon: Orbit, accent: "brand" },
  { text: "Create a mnemonic for this information.", icon: Quote, accent: "blush" },
  { text: "Turn this text into memorable associations.", icon: Sparkles, accent: "mint" },
  { text: "Help me build a Memory Palace.", icon: Castle, accent: "sun" },
  { text: "Help me memorize a long number.", icon: Hash, accent: "brand" },
  { text: "Help me remember people's names.", icon: UserRound, accent: "mint" },
  { text: "Help me learn new vocabulary.", icon: BookOpen, accent: "blush" },
  { text: "Help me memorize a speech.", icon: Mic, accent: "sun" },
  { text: "Help me study for an exam.", icon: GraduationCap, accent: "brand" },
  { text: "Help me remember my shopping list.", icon: ShoppingCart, accent: "mint" },
  { text: "How often should I review?", icon: Repeat, accent: "blush" },
  { text: "How do I stay motivated?", icon: Flame, accent: "sun" },
  { text: "Does sleep help my memory?", icon: Moon, accent: "brand" },
  { text: "Help me concentrate better.", icon: Crosshair, accent: "mint" },
  { text: "Help me remember dates.", icon: CalendarDays, accent: "blush" },
  { text: "Why do I forget things?", icon: Brain, accent: "sun" },
];
