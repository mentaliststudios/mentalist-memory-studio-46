import { useQuery } from "@tanstack/react-query";
import { useMemo, useState, type ComponentType } from "react";

import { AssociationGame } from "@/components/training/AssociationGame";
import { NamesGame } from "@/components/training/NamesGame";
import { PatternGame } from "@/components/training/PatternGame";
import { SequenceGame } from "@/components/training/SequenceGame";
import { VisualGame } from "@/components/training/VisualGame";
import { WordsGame } from "@/components/training/WordsGame";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { difficultyLevels, trainingCategories, type TrainingCategoryId } from "@/config/training";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { Stars } from "@/components/training/Stars";
import { activityQuery } from "@/lib/data/activity";
import { bestByLevel, recommendedLevel, starsFor } from "@/lib/training/mastery";
import { useSaveTraining } from "@/lib/data/training";
import { trainingText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { percent, type TrainingLevel, type TrainingResult } from "@/lib/training/exercises";
import { cn } from "@/lib/utils";

type Game = ComponentType<{
  level: TrainingLevel;
  onFinish: (result: TrainingResult) => void;
}>;

const games: Record<TrainingCategoryId, Game> = {
  visual: VisualGame,
  sequence: SequenceGame,
  words: WordsGame,
  association: AssociationGame,
  pattern: PatternGame,
  names: NamesGame,
};

interface TrainingDialogProps {
  categoryId: TrainingCategoryId | null;
  onClose: () => void;
}

type Stage =
  | { name: "level" }
  | { name: "play"; level: TrainingLevel; startedAt: Date }
  | {
      name: "done";
      level: TrainingLevel;
      startedAt: Date;
      result: TrainingResult;
      /** The best score at this level before this run (undefined = first time). */
      previousBest: number | undefined;
    };

/** Level picker, the exercise, then a summary. A finished session is saved to progress. */
export function TrainingDialog({ categoryId, onClose }: TrainingDialogProps) {
  const { t, tt } = useI18n();
  const user = useSessionUser();
  const save = useSaveTraining(user.id);
  const [stage, setStage] = useState<Stage>({ name: "level" });
  const [run, setRun] = useState(0);
  const { data: activity } = useQuery(activityQuery(user.id));
  const best = useMemo(
    () => (activity && categoryId ? bestByLevel(activity.sessions, categoryId) : {}),
    [activity, categoryId],
  );
  const next = recommendedLevel(best);
  const category = trainingCategories.find((c) => c.id === categoryId);
  const Game = categoryId ? games[categoryId] : undefined;
  const text = category ? trainingText(tt, category) : undefined;

  const reset = () => {
    save.reset();
    setStage({ name: "level" });
  };
  const close = () => {
    reset();
    onClose();
  };

  const finish = (level: TrainingLevel, startedAt: Date, result: TrainingResult) => {
    setStage({ name: "done", level, startedAt, result, previousBest: best[level] });
    if (categoryId) save.mutate({ activityKey: categoryId, level, startedAt, result });
  };

  return (
    <Dialog open={Boolean(category && Game)} onOpenChange={(next) => !next && close()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{text?.name}</DialogTitle>
          <DialogDescription>{text?.description}</DialogDescription>
        </DialogHeader>

        {stage.name === "level" ? (
          <div className="space-y-3">
            <p className="text-sm font-bold text-foreground">{t("tr.how.level")}</p>
            <ul className="grid gap-2">
              {difficultyLevels.map((level) => (
                <li key={level}>
                  <button
                    type="button"
                    onClick={() => {
                      setRun((n) => n + 1);
                      setStage({ name: "play", level, startedAt: new Date() });
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border-2 border-border bg-card px-4 py-3 text-left transition-colors",
                      "hover:border-primary focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-extrabold text-foreground">
                        {tt(`level.${level}`, level)}
                      </span>
                      <Stars
                        count={starsFor(best[level])}
                        label={t("tr.starsAria", { count: starsFor(best[level]), max: 3 })}
                      />
                      {level === next ? (
                        <span className="rounded-md bg-primary/15 px-1.5 py-0.5 text-[11px] font-bold text-primary">
                          {t("tr.recommended")}
                        </span>
                      ) : null}
                    </span>
                    <span className="text-sm text-muted-foreground">{t(`tr.hint.${level}`)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {stage.name === "play" && Game ? (
          <Game
            key={run}
            level={stage.level}
            onFinish={(result) => finish(stage.level, stage.startedAt, result)}
          />
        ) : null}

        {stage.name === "done" ? (
          <div className="animate-rise space-y-4">
            <p className="text-lg font-extrabold text-foreground">
              {t("tr.result", {
                pct: percent(stage.result.correct, stage.result.total),
                correct: stage.result.correct,
                total: stage.result.total,
                level: tt(`level.${stage.level}`, stage.level),
              })}
            </p>
            <p className="text-sm font-bold text-primary">
              {stage.previousBest === undefined
                ? t("tr.firstTime")
                : percent(stage.result.correct, stage.result.total) > stage.previousBest
                  ? t("tr.newBest", { prev: stage.previousBest })
                  : t("tr.yourBest", { best: stage.previousBest })}
            </p>
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {save.isPending
                ? t("tr.saving")
                : save.isError
                  ? t("tr.saveFail")
                  : save.isSuccess
                    ? t("tr.savedOk")
                    : ""}
            </p>
            <div className="flex flex-wrap gap-2">
              {save.isError ? (
                <Button
                  variant="outline"
                  onClick={() =>
                    categoryId &&
                    save.mutate({
                      activityKey: categoryId,
                      level: stage.level,
                      startedAt: stage.startedAt,
                      result: stage.result,
                    })
                  }
                >
                  {t("tr.retry")}
                </Button>
              ) : null}
              <Button onClick={close}>{t("pal.rc.done")}</Button>
              <Button variant="soft" onClick={reset}>
                {t("tr.again")}
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
