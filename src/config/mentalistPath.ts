import {
  Brain,
  Calculator,
  Clapperboard,
  Eye,
  EyeOff,
  Layers,
  MessageCircle,
  Scale,
  Users,
  type LucideIcon,
} from "lucide-react";

export type PathStageId = "mind" | "people" | "stage";

export type PathSkillId =
  | "observation"
  | "calc"
  | "think"
  | "memory"
  | "cold"
  | "choice"
  | "suggest"
  | "misdirect"
  | "stagecraft";

export interface PathSkill {
  id: PathSkillId;
  icon: LucideIcon;
  stage: PathStageId;
}

/** The mentalist's craft in three stages: sharpen the mind, understand people, then perform. */
export const pathSkills: PathSkill[] = [
  { id: "observation", icon: Eye, stage: "mind" },
  { id: "memory", icon: Layers, stage: "mind" },
  { id: "calc", icon: Calculator, stage: "mind" },
  { id: "think", icon: Brain, stage: "mind" },
  { id: "cold", icon: Users, stage: "people" },
  { id: "choice", icon: Scale, stage: "people" },
  { id: "suggest", icon: MessageCircle, stage: "people" },
  { id: "misdirect", icon: EyeOff, stage: "stage" },
  { id: "stagecraft", icon: Clapperboard, stage: "stage" },
];

export const pathStages: PathStageId[] = ["mind", "people", "stage"];
