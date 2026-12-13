import { Sparkles } from "lucide-react";

import { useI18n } from "@/lib/i18n/preferences";
import type { LevelInfo } from "@/lib/achievements";

/** Level, rank and progress toward the next level. */
export function LevelCard({ info }: { info: LevelInfo }) {
  const { t } = useI18n();
  const percent = Math.min(100, Math.round((info.into / info.span) * 100));
  return (
    <section
      aria-label={t("ach.levelAria", { level: info.level })}
      className="panel flex items-center gap-4 p-5"
    >
      <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary/15 font-display text-3xl font-extrabold text-primary shadow-glow">
        {info.level}
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
          <Sparkles className="size-4 text-primary" aria-hidden="true" />
          {t(`ach.rank.${info.rank}` as "ach.rank.0")}
        </p>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={info.span}
          aria-valuenow={info.into}
          aria-label={t("ach.toNext", { level: info.level + 1 })}
          className="h-2.5 overflow-hidden rounded-full bg-surface-2"
        >
          <div
            className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${percent / 100})` }}
          />
        </div>
        <p className="text-xs font-semibold text-muted-foreground">
          {t("ach.xp", { into: info.into, span: info.span, next: info.level + 1 })}
        </p>
        <p className="text-xs font-semibold text-primary">
          {info.nextRankLevel === null
            ? t("ach.topTitle")
            : t("ach.nextTitle", {
                title: t(`ach.rank.${info.rank + 1}` as "ach.rank.0"),
                level: info.nextRankLevel,
              })}
        </p>
      </div>
    </section>
  );
}
