import { Lock } from "lucide-react";

import { accentStyles } from "@/lib/accents";
import type { AchievementState } from "@/lib/achievements";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** Achievement cards with a progress bar toward each locked one. */
export function AchievementGrid({ items }: { items: AchievementState[] }) {
  const { t } = useI18n();
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((a) => (
        <li key={a.id} className="flex items-center gap-3 rounded-2xl bg-card p-4">
          <span className="relative shrink-0">
            <span
              className={cn(
                "grid size-12 place-items-center rounded-2xl",
                !a.earned && "opacity-45 grayscale-[0.4]",
                accentStyles[a.accent].icon,
              )}
            >
              <a.icon className="size-6" aria-hidden="true" />
            </span>
            {a.earned ? null : (
              <span className="absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center rounded-full border-2 border-card bg-foreground text-background">
                <Lock className="size-2.5" aria-hidden="true" />
              </span>
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-foreground">
              {t(`ach.${a.id}` as "ach.first-session")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t(`ach.d.${a.metric}` as "ach.d.sessions", { count: a.target })}
            </p>
            {a.earned ? (
              <p className="mt-1 text-xs font-bold text-primary">{t("pg.earned")}</p>
            ) : (
              <div className="mt-1.5 flex items-center gap-2">
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={a.target}
                  aria-valuenow={a.value}
                  aria-label={t(`ach.${a.id}` as "ach.first-session")}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"
                >
                  <div
                    className="h-full origin-left rounded-full bg-primary"
                    style={{ transform: `scaleX(${a.value / a.target})` }}
                  />
                </div>
                <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                  {a.value}/{a.target}
                </span>
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
