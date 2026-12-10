import {
  Castle,
  Layers,
  House,
  Lightbulb,
  Sparkles,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import type { MessageKey } from "@/lib/i18n";

export type NavigationPath =
  | "/dashboard"
  | "/memory-palace"
  | "/techniques"
  | "/training"
  | "/flashcards"
  | "/assistant"
  | "/progress";

export interface NavigationEntry {
  /** Translation keys; the label is resolved at render time in the active language. */
  titleKey: MessageKey;
  /** Short label for the mobile bottom navigation. */
  shortKey: MessageKey;
  to: NavigationPath;
  icon: LucideIcon;
}

export const primaryNavigation: NavigationEntry[] = [
  { titleKey: "nav.dashboard", shortKey: "nav.short.dashboard", to: "/dashboard", icon: House },
  { titleKey: "nav.palace", shortKey: "nav.short.palace", to: "/memory-palace", icon: Castle },
  {
    titleKey: "nav.techniques",
    shortKey: "nav.short.techniques",
    to: "/techniques",
    icon: Lightbulb,
  },
  { titleKey: "nav.training", shortKey: "nav.short.training", to: "/training", icon: Target },
  {
    titleKey: "nav.flashcards",
    shortKey: "nav.short.flashcards",
    to: "/flashcards",
    icon: Layers,
  },
  { titleKey: "nav.assistant", shortKey: "nav.short.assistant", to: "/assistant", icon: Sparkles },
  { titleKey: "nav.progress", shortKey: "nav.short.progress", to: "/progress", icon: TrendingUp },
];
