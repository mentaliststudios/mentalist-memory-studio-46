import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, Check, Flame } from "lucide-react";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { trainingCategories, type TrainingCategoryId } from "@/config/training";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { activityQuery } from "@/lib/data/activity";
import { myProfileQuery } from "@/lib/data/profile";
import { dayKey } from "@/lib/data/stats";
import { trainingText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { completedDailyDays, dailyDoneOn, dailyPlan, dailyStreak } from "@/lib/training/daily";
import { highestTierCleared } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

interface DailyWorkoutProps {
  onStart: (categoryId: TrainingCategoryId, tier: number) => void;
}

/** Today's three games (same for everyone), with progress and the daily streak. */
export function DailyWorkout({ onStart }: DailyWorkoutProps) {
  const { t, tt } = useI18n();
  const user = useSessionUser();
  const { data: activity } = useQuery(activityQuery(user.id));
  const { data: profile } = useQuery(myProfileQuery(user.id));
  const timeZone = profile?.timezone ?? "UTC";

  const view = useMemo(() => {
    const sessions = activity?.sessions ?? [];
    const ids = trainingCategories.map((c) => c.id);
    const today = dayKey(new Date(), timeZone);
    const items = dailyPlan(
      today,
      ids,
      (id) => highestTierCleared(sessions, id),
      dailyDoneOn(sessions, today, timeZone),
    );
    const streak = dailyStreak(completedDailyDays(sessions, ids, timeZone), today);
    return { items, streak, done: items.filter((i) => i.done).length };
  }, [activity, timeZone]);

  const allDone = view.done === view.items.length;

  return (
    <section aria-labelledby="daily-title" className="panel space-y-4 p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
            <CalendarCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="daily-title" className="text-xl font-extrabold text-foreground">
              {t("tr.daily.title")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("tr.daily.desc")}</p>
          </div>
        </div>
        <div className="text-right text-sm font-bold">
          <p className="text-foreground">
            {t("tr.daily.progress", { done: view.done, total: view.items.length })}
          </p>
          <p className="flex items-center justify-end gap-1 text-primary">
            <Flame className="size-4" aria-hidden="true" />
            {t("tr.daily.streak", { n: view.streak })}
          </p>
        </div>
      </div>

      <ul className="grid gap-2 sm:grid-cols-3">
        {view.items.map((item) => {
          const category = trainingCategories.find((c) => c.id === item.categoryId);
          if (!category) return null;
          const text = trainingText(tt, category);
          return (
            <li
              key={item.categoryId}
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl border-2 bg-card px-3 py-2",
                item.done ? "border-border opacity-80" : "border-primary",
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <category.icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-foreground">
                    {text.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {t("tr.tier", { n: item.tier })}
                  </span>
                </span>
              </span>
              {item.done ? (
                <span className="flex items-center gap-1 text-xs font-bold text-primary">
                  <Check className="size-4" aria-hidden="true" />
                  {t("tr.daily.done")}
                </span>
              ) : (
                <Button
                  size="sm"
                  onClick={() => onStart(item.categoryId as TrainingCategoryId, item.tier)}
                >
                  {t("tr.daily.play")}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {allDone ? (
        <p className="text-sm font-bold text-primary" role="status">
          {t("tr.daily.allDone")}
        </p>
      ) : null}
    </section>
  );
}
