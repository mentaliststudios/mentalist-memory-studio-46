import { Brain, Calculator, Eye, Layers } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n/preferences";

const GRID = [
  ["#e5384d", "#3b82f6", "#10b981"],
  ["#f59e0b", "#a855f7", "#e5384d"],
  ["#3b82f6", "#10b981", "#f59e0b"],
];

/** Small static picture of the exercise, only to give an idea of it. */
function Sample({ skill }: { skill: "observation" | "calc" | "think" | "memory" }) {
  if (skill === "observation") {
    return (
      <div aria-hidden="true" className="grid w-24 grid-cols-3 gap-1">
        {GRID.flat().map((color, i) => (
          <span key={i} className="aspect-square rounded-md" style={{ background: color }} />
        ))}
      </div>
    );
  }
  const text =
    skill === "calc" ? "47 + 38 = ?" : skill === "think" ? "2 · 4 · 8 · ?" : "7 · 2 · 9 · 4";
  return (
    <p aria-hidden="true" className="text-2xl font-extrabold text-foreground">
      {text}
    </p>
  );
}

const SKILLS: { id: "observation" | "calc" | "think" | "memory"; icon: LucideIcon }[] = [
  { id: "observation", icon: Eye },
  { id: "calc", icon: Calculator },
  { id: "think", icon: Brain },
  { id: "memory", icon: Layers },
];

/** Previews only: nothing here can be opened yet. The real exercises will arrive later. */
export function SkillsHub() {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">{t("sk.previewNote")}</p>
      <ul className="grid gap-5 lg:grid-cols-2">
        {SKILLS.map(({ id, icon: Icon }) => (
          <li key={id} className="panel space-y-4 p-6">
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-foreground">{t(`sk.${id}.title`)}</h2>
                  <Badge variant="outline">{t("sk.soon")}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{t(`sk.${id}.desc`)}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-xl bg-surface-2 p-4">
              <Sample skill={id} />
              <p className="text-[13px] text-muted-foreground">{t(`sk.${id}.sample`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
