import { useQuery } from "@tanstack/react-query";
import { Check, Plus, Target, X } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trainingCategories } from "@/config/training";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { activityQuery } from "@/lib/data/activity";
import { myProfileQuery } from "@/lib/data/profile";
import { dayKey } from "@/lib/data/stats";
import {
  GOAL_KINDS,
  MAX_GOALS,
  MAX_TARGET,
  addGoal,
  clampTarget,
  customGoalsStore,
  removeGoal,
} from "@/lib/goals/custom";
import { useI18n } from "@/lib/i18n/preferences";
import { currentWeekValues, type ChallengeKind } from "@/lib/training/weekly";
import { cn } from "@/lib/utils";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/** Goals the person sets for themselves each week. They live on this device. */
export function CustomGoalsCard() {
  const { t } = useI18n();
  const user = useSessionUser();
  const { data: activity } = useQuery(activityQuery(user.id));
  const { data: profile } = useQuery(myProfileQuery(user.id));
  const timeZone = profile?.timezone ?? "UTC";
  const [goals, setGoals] = customGoalsStore.useValue();
  const [kind, setKind] = useState<ChallengeKind>("sessions");
  const [target, setTarget] = useState("5");

  const values = useMemo(
    () =>
      currentWeekValues(
        activity?.sessions ?? [],
        trainingCategories.map((c) => c.id),
        timeZone,
        dayKey(new Date(), timeZone),
      ),
    [activity, timeZone],
  );

  const onAdd = (event: FormEvent) => {
    event.preventDefault();
    setGoals(addGoal(goals, kind, Number(target), newId()));
  };
  const label = (k: ChallengeKind, n: number) => t(`wk.goal.${k}` as "wk.goal.days", { n });

  return (
    <section aria-labelledby="cg-title" className="panel space-y-4 p-4 md:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
          <Target className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="cg-title" className="text-xl font-extrabold text-foreground">
            {t("cg.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("cg.desc")}</p>
        </div>
      </div>

      {goals.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("cg.empty")}</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {goals.map((goal) => {
            const value = Math.min(values[goal.kind], goal.target);
            const done = values[goal.kind] >= goal.target;
            return (
              <li
                key={goal.id}
                className={cn(
                  "space-y-2 rounded-xl border-2 bg-card px-3 py-2",
                  done ? "border-border opacity-80" : "border-primary",
                )}
              >
                <p className="flex items-start justify-between gap-2 text-sm font-bold text-foreground">
                  <span className="flex items-center gap-1.5">
                    {done ? <Check className="size-4 text-primary" aria-hidden="true" /> : null}
                    {label(goal.kind, goal.target)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGoals(removeGoal(goals, goal.id))}
                    aria-label={t("cg.remove")}
                    className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </p>
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={goal.target}
                  aria-valuenow={value}
                  aria-label={label(goal.kind, goal.target)}
                  className="h-2 overflow-hidden rounded-full bg-surface-2"
                >
                  <div
                    className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                    style={{ transform: `scaleX(${value / goal.target})` }}
                  />
                </div>
                <p className="text-xs font-semibold text-muted-foreground">
                  {t("wk.progress", { value, target: goal.target })}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      {goals.length < MAX_GOALS ? (
        <form onSubmit={onAdd} className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <label htmlFor="cg-kind" className="text-xs font-bold text-muted-foreground">
              {t("cg.kind")}
            </label>
            <select
              id="cg-kind"
              value={kind}
              onChange={(e) => {
                const next = e.target.value as ChallengeKind;
                setKind(next);
                setTarget(String(clampTarget(next, Number(target))));
              }}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm font-semibold text-foreground"
            >
              {GOAL_KINDS.map((k) => (
                <option key={k} value={k}>
                  {label(k, 0).replace(/\b0\b/, "…")}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="cg-target" className="text-xs font-bold text-muted-foreground">
              {t("cg.target")}
            </label>
            <Input
              id="cg-target"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_TARGET[kind]}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="w-24"
            />
          </div>
          <Button type="submit" variant="soft">
            <Plus aria-hidden="true" /> {t("cg.add")}
          </Button>
        </form>
      ) : (
        <p className="text-xs text-muted-foreground">{t("cg.full", { n: MAX_GOALS })}</p>
      )}
      <p className="text-xs text-muted-foreground">{t("cg.note")}</p>
    </section>
  );
}
