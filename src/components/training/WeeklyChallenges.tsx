import { useQuery } from "@tanstack/react-query";
import { Check, Medal } from "lucide-react";
import { useMemo } from "react";

import { trainingCategories } from "@/config/training";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { activityQuery } from "@/lib/data/activity";
import { myProfileQuery } from "@/lib/data/profile";
import { dayKey } from "@/lib/data/stats";
import { useI18n } from "@/lib/i18n/preferences";
import { daysLeftInWeek, summarizeWeekly } from "@/lib/training/weekly";
import { cn } from "@/lib/utils";

/** This week's three goals, with progress, the week badge and the run of cleared weeks. */
export function WeeklyChallenges() {
  const { t } = useI18n();
  const user = useSessionUser();
  const { data: activity } = useQuery(activityQuery(user.id));
  const { data: profile } = useQuery(myProfileQuery(user.id));
  const timeZone = profile?.timezone ?? "UTC";

  const view = useMemo(() => {
    const today = dayKey(new Date(), timeZone);
    const ids = trainingCategories.map((c) => c.id);
    return {
      ...summarizeWeekly(activity?.sessions ?? [], ids, timeZone, today),
      left: daysLeftInWeek(today),
    };
  }, [activity, timeZone]);

  return (
    <section aria-labelledby="weekly-title" className="panel space-y-4 p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-xl",
              view.currentCleared
                ? "bg-primary text-primary-foreground shadow-glow"
                : "bg-rose text-primary",
            )}
          >
            <Medal className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="weekly-title" className="text-xl font-extrabold text-foreground">
              {t("wk.title")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("wk.desc")}</p>
          </div>
        </div>
        <div className="text-right text-sm font-bold">
          <p className="text-foreground">
            {view.left === 1 ? t("wk.lastDay") : t("wk.left", { n: view.left })}
          </p>
          <p className="text-primary">{t("wk.streak", { n: view.weekStreak })}</p>
          <p className="text-xs font-semibold text-muted-foreground">
            {t("wk.total", { n: view.weeksCleared })}
          </p>
        </div>
      </div>

      <ul className="grid gap-2 sm:grid-cols-3">
        {view.current.map((goal) => (
          <li
            key={goal.kind}
            className={cn(
              "space-y-2 rounded-xl border-2 bg-card px-3 py-2",
              goal.done ? "border-border opacity-80" : "border-primary",
            )}
          >
            <p className="flex items-start justify-between gap-2 text-sm font-bold text-foreground">
              <span>{t(`wk.goal.${goal.kind}` as "wk.goal.days", { n: goal.target })}</span>
              {goal.done ? (
                <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
              ) : null}
            </p>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={goal.target}
              aria-valuenow={goal.value}
              aria-label={t(`wk.goal.${goal.kind}` as "wk.goal.days", { n: goal.target })}
              className="h-2 overflow-hidden rounded-full bg-surface-2"
            >
              <div
                className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                style={{ transform: `scaleX(${goal.value / goal.target})` }}
              />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">
              {t("wk.progress", { value: goal.value, target: goal.target })}
            </p>
          </li>
        ))}
      </ul>
      {view.currentCleared ? (
        <p className="text-sm font-bold text-primary" role="status">
          {t("wk.cleared")}
        </p>
      ) : null}
    </section>
  );
}
