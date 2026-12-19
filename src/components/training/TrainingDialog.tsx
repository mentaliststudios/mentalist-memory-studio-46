import { MascotSays } from "@/components/common/MascotSays";
import { groupForScore } from "@/lib/mascot";
import { useQuery } from "@tanstack/react-query";
import { Coins, Zap } from "lucide-react";
import { useMemo, useState, type ComponentType } from "react";

import { CodesGame } from "@/components/training/CodesGame";
import { CountGame } from "@/components/training/CountGame";
import { ReverseGame } from "@/components/training/ReverseGame";
import { AssociationGame } from "@/components/training/AssociationGame";
import { MatchGame } from "@/components/training/MatchGame";
import { MissingGame } from "@/components/training/MissingGame";
import { NamesGame } from "@/components/training/NamesGame";
import { StoryGame } from "@/components/training/StoryGame";
import { OrderGame } from "@/components/training/OrderGame";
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
import { bestByLevel, CLEAR_PERCENT, recommendedLevel, starsFor } from "@/lib/training/mastery";
import { coinsEarned } from "@/lib/goals/coins";
import { dailyLabel } from "@/lib/training/daily";
import { highestTierCleared, nextTier, tierLabel } from "@/lib/training/tiers";
import { useSaveTraining } from "@/lib/data/training";
import { trainingText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { percent, type TrainingLevel, type TrainingResult } from "@/lib/training/exercises";
import { cn } from "@/lib/utils";

type Game = ComponentType<{
  level: TrainingLevel;
  tier?: number;
  onFinish: (result: TrainingResult) => void;
}>;

const games: Record<TrainingCategoryId, Game> = {
  visual: VisualGame,
  sequence: SequenceGame,
  words: WordsGame,
  association: AssociationGame,
  pattern: PatternGame,
  names: NamesGame,
  match: MatchGame,
  missing: MissingGame,
  order: OrderGame,
  codes: CodesGame,
  story: StoryGame,
  count: CountGame,
  reverse: ReverseGame,
};

interface TrainingDialogProps {
  categoryId: TrainingCategoryId | null;
  onClose: () => void;
  /** Opens straight into today's Daily workout game at this tier. */
  daily?: { tier: number };
  /** Opens straight into a Climb tier (a trail step). */
  trail?: { tier: number };
}

type Stage =
  | { name: "level" }
  | { name: "play"; level: TrainingLevel; tier?: number; daily?: boolean; startedAt: Date }
  | {
      name: "done";
      level: TrainingLevel;
      /** Set when this was a Climb mode run. */
      tier?: number;
      daily?: boolean;
      startedAt: Date;
      result: TrainingResult;
      /** The best score at this level before this run (undefined = first time). */
      previousBest: number | undefined;
    };

/** Level picker, the exercise, then a summary. A finished session is saved to progress. */
export function TrainingDialog({ categoryId, onClose, daily, trail }: TrainingDialogProps) {
  const { t, tt } = useI18n();
  const user = useSessionUser();
  const save = useSaveTraining(user.id);
  const [stage, setStage] = useState<Stage>(() =>
    daily
      ? { name: "play", level: "Beginner", tier: daily.tier, daily: true, startedAt: new Date() }
      : trail
        ? { name: "play", level: "Beginner", tier: trail.tier, startedAt: new Date() }
        : { name: "level" },
  );
  const [run, setRun] = useState(0);
  const { data: activity } = useQuery(activityQuery(user.id));
  const best = useMemo(
    () => (activity && categoryId ? bestByLevel(activity.sessions, categoryId) : {}),
    [activity, categoryId],
  );
  const next = recommendedLevel(best);
  const cleared = useMemo(
    () => (activity && categoryId ? highestTierCleared(activity.sessions, categoryId) : 0),
    [activity, categoryId],
  );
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

  /** What is stored as the difficulty: a fixed level, "Tier N" (Climb) or "Daily N". */
  const savedLabel = (level: TrainingLevel, tier?: number, isDaily?: boolean) =>
    tier ? (isDaily ? dailyLabel(tier) : tierLabel(tier)) : level;

  const finish = (
    level: TrainingLevel,
    startedAt: Date,
    result: TrainingResult,
    tier?: number,
    isDaily?: boolean,
  ) => {
    setStage({
      name: "done",
      level,
      tier,
      daily: isDaily,
      startedAt,
      result,
      previousBest: best[level],
    });
    if (categoryId) {
      save.mutate({
        activityKey: categoryId,
        level: savedLabel(level, tier, isDaily),
        startedAt,
        result,
      });
    }
  };

  const startClimb = (tier: number) => {
    save.reset();
    setRun((n) => n + 1);
    setStage({ name: "play", level: "Beginner", tier, startedAt: new Date() });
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
            <button
              type="button"
              onClick={() => startClimb(nextTier(cleared))}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-xl border-2 border-primary bg-rose px-4 py-3 text-left transition-colors",
                "hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25",
              )}
            >
              <span>
                <span className="block font-extrabold text-foreground">{t("tr.climb.title")}</span>
                <span className="block text-sm text-muted-foreground">{t("tr.climb.desc")}</span>
              </span>
              <span className="shrink-0 text-right text-sm font-bold text-primary">
                {t("tr.climb.start", { n: nextTier(cleared) })}
                <span className="block text-xs font-medium text-muted-foreground">
                  {cleared ? t("tr.climb.best", { n: cleared }) : t("tr.climb.none")}
                </span>
              </span>
            </button>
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
            tier={stage.tier}
            onFinish={(result) =>
              finish(stage.level, stage.startedAt, result, stage.tier, stage.daily)
            }
          />
        ) : null}

        {stage.name === "done" ? (
          <div className="animate-rise space-y-4">
            <p className="text-lg font-extrabold text-foreground">
              {t("tr.result", {
                pct: percent(stage.result.correct, stage.result.total),
                correct: stage.result.correct,
                total: stage.result.total,
                level: stage.tier
                  ? t("tr.tier", { n: stage.tier })
                  : tt(`level.${stage.level}`, stage.level),
              })}
            </p>
            {stage.daily ? (
              <p className="text-sm font-bold text-primary">{t("tr.daily.saved")}</p>
            ) : stage.tier ? (
              <p className="text-sm font-bold text-primary">
                {percent(stage.result.correct, stage.result.total) >= CLEAR_PERCENT
                  ? t("tr.climb.up", { n: stage.tier })
                  : t("tr.climb.miss", { pct: CLEAR_PERCENT })}
              </p>
            ) : (
              <p className="text-sm font-bold text-primary">
                {stage.previousBest === undefined
                  ? t("tr.firstTime")
                  : percent(stage.result.correct, stage.result.total) > stage.previousBest
                    ? t("tr.newBest", { prev: stage.previousBest })
                    : t("tr.yourBest", { best: stage.previousBest })}
              </p>
            )}
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {save.isPending
                ? t("tr.saving")
                : save.isError
                  ? t("tr.saveFail")
                  : save.isSuccess
                    ? t("tr.savedOk")
                    : ""}
            </p>
            <MascotSays
              group={groupForScore(stage.result.correct, stage.result.total)}
              seed={String(stage.startedAt.getTime())}
              mood={
                stage.result.total > 0 && stage.result.correct / stage.result.total >= 0.8
                  ? "cheer"
                  : "happy"
              }
            />
            {save.isSuccess ? (
              <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-foreground animate-rise">
                <span className="flex items-center gap-1 rounded-lg bg-primary/15 px-2.5 py-1">
                  <Zap className="size-4 text-primary" aria-hidden="true" />
                  {t("cel.xp", {
                    n: 20 + Math.floor((Date.now() - stage.startedAt.getTime()) / 60000),
                  })}
                </span>
                <span className="flex items-center gap-1 rounded-lg bg-primary/15 px-2.5 py-1">
                  <Coins className="size-4 text-primary" aria-hidden="true" />
                  {t("cel.coins", {
                    n: coinsEarned(
                      [{ total_items: stage.result.total, correct_items: stage.result.correct }],
                      0,
                      0,
                    ),
                  })}
                </span>
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {save.isError ? (
                <Button
                  variant="outline"
                  onClick={() =>
                    categoryId &&
                    save.mutate({
                      activityKey: categoryId,
                      level: savedLabel(stage.level, stage.tier, stage.daily),
                      startedAt: stage.startedAt,
                      result: stage.result,
                    })
                  }
                >
                  {t("tr.retry")}
                </Button>
              ) : null}
              {stage.tier && !stage.daily ? (
                <Button
                  onClick={() =>
                    startClimb(
                      percent(stage.result.correct, stage.result.total) >= CLEAR_PERCENT
                        ? stage.tier! + 1
                        : stage.tier!,
                    )
                  }
                  disabled={save.isPending}
                >
                  {percent(stage.result.correct, stage.result.total) >= CLEAR_PERCENT
                    ? t("tr.climb.next", { n: stage.tier + 1 })
                    : t("tr.climb.retry", { n: stage.tier })}
                </Button>
              ) : null}
              <Button variant={stage.tier && !stage.daily ? "soft" : "default"} onClick={close}>
                {t("pal.rc.done")}
              </Button>
              {stage.tier || stage.daily ? null : (
                <Button variant="soft" onClick={reset}>
                  {t("tr.again")}
                </Button>
              )}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
