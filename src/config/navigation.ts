import {
  Castle,
  Eye,
  House,
  Lightbulb,
  Puzzle,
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
  { titleKey: "nav.assistant", shortKey: "nav.short.assistant", to: "/assistant", icon: Sparkles },
  { titleKey: "nav.progress", shortKey: "nav.short.progress", to: "/progress", icon: TrendingUp },
];

export type SecondaryPath = "/skills" | "/iq-test";

export interface SecondaryEntry {
  titleKey: MessageKey;
  to: SecondaryPath;
  icon: LucideIcon;
}

/** Sections that are planned but not built yet; reachable from the sidebar and the account menu. */
export const secondaryNavigation: SecondaryEntry[] = [
  { titleKey: "nav.skills", to: "/skills", icon: Eye },
  { titleKey: "nav.iq", to: "/iq-test", icon: Puzzle },
];
