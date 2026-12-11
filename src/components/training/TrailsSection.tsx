import { Check, Lock, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { trails } from "@/config/trails";
import { trainingCategories, type TrainingCategoryId } from "@/config/training";
import type { CompletedSession } from "@/lib/data/activity";
import { trainingText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { trailState } from "@/lib/training/trails";
import { cn } from "@/lib/utils";

interface Props {
  sessions: readonly CompletedSession[];
  onPlay: (categoryId: TrainingCategoryId, tier: number) => void;
}

/** Guided programs: clear each step in order to finish the trail. */
export function TrailsSection({ sessions, onPlay }: Props) {
  const { t, tt } = useI18n();
  return (
    <section aria-labelledby="trails-title" className="space-y-4">
      <div>
        <h2 id="trails-title" className="text-xl font-extrabold text-foreground md:text-2xl">
          {t("trail.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("trail.desc")}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {trails.map((trail) => {
          const state = trailState(trail, sessions);
          return (
            <article key={trail.id} className="panel space-y-3 p-4 md:p-5">
              <div>
                <h3 className="text-lg font-extrabold text-foreground">
                  {t(`trail.${trail.id}.name` as "trail.kickstart.name")}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t(`trail.${trail.id}.desc` as "trail.kickstart.desc")}
                </p>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={state.steps.length}
                aria-valuenow={state.doneCount}
                aria-label={t("trail.progress", {
                  done: state.doneCount,
                  total: state.steps.length,
                })}
                className="h-1.5 overflow-hidden rounded-full bg-surface-2"
              >
                <div
                  className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                  style={{ transform: `scaleX(${state.doneCount / state.steps.length})` }}
                />
              </div>
              <p className="text-xs font-bold text-muted-foreground">
                {state.complete
                  ? t("trail.complete")
                  : t("trail.progress", { done: state.doneCount, total: state.steps.length })}
              </p>
              <ol className="space-y-1.5">
                {state.steps.map((step, i) => {
                  const category = trainingCategories.find((c) => c.id === step.category);
                  if (!category) return null;
                  const name = trainingText(tt, category).name;
                  const locked = !step.done && !step.current;
                  return (
                    <li
                      key={i}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-sm",
                        step.current ? "border-primary bg-primary/5" : "border-border bg-card",
                        locked && "opacity-60",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {step.done ? (
                          <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        ) : locked ? (
                          <Lock
                            className="size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                        ) : (
                          <Play className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        )}
                        <span className="truncate font-bold text-foreground">
                          {i + 1}. {name}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {t("tr.tier", { n: step.tier })}
                        </span>
                      </span>
                      {step.current ? (
                        <Button size="sm" onClick={() => onPlay(step.category, step.tier)}>
                          {t("tr.daily.play")}
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </article>
          );
        })}
      </div>
    </section>
  );
}
