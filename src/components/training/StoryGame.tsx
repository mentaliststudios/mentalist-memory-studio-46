import { useEffect, useState } from "react";

import { Countdown } from "@/components/training/Countdown";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { stories } from "@/config/stories";
import { useI18n } from "@/lib/i18n/preferences";
import type { TrainingLevel, TrainingResult } from "@/lib/training/exercises";
import { makeStoryRounds, STORY_LEVELS } from "@/lib/training/extra";
import { storyTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "read" | "ask";

/** Read a short story for a limited time, then answer multiple-choice questions about it. */
export function StoryGame({
  level,
  tier,
  onFinish,
}: {
  level: TrainingLevel;
  /** Climb mode: when set, the difficulty comes from this tier instead of the level. */
  tier?: number;
  onFinish: (result: TrainingResult) => void;
}) {
  const { t, tt } = useI18n();
  const cfg = tier ? storyTier(tier) : STORY_LEVELS[level];
  const [rounds] = useState(() => makeStoryRounds(stories, cfg.stories));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [right, setRight] = useState(0);

  const current = rounds[round];
  const story = stories.find((s) => s.id === current?.storyId);

  useEffect(() => {
    if (phase !== "read") return;
    const id = window.setTimeout(() => setPhase("ask"), cfg.readMs);
    return () => window.clearTimeout(id);
  }, [phase, cfg.readMs]);

  if (!current || !story) return null;
  const question = current.questions[index];
  const source = question ? story.questions[question.index] : undefined;
  if (!question || !source) return null;

  const key = `story.${story.id}.q${question.index}`;
  const options = question.order.map((original) => ({
    original,
    text: tt(`${key}o${original}`, source.options[original] ?? ""),
  }));
  const lastQuestion = index === current.questions.length - 1;
  const lastRound = round === rounds.length - 1;
  const total = rounds.reduce((sum, r) => sum + r.questions.length, 0);

  const pick = (original: number) => {
    if (chosen !== null) return;
    setChosen(original);
    if (original === 0) setRight((n) => n + 1);
  };

  const next = () => {
    if (!lastQuestion) {
      setIndex(index + 1);
      setChosen(null);
      return;
    }
    if (lastRound) {
      onFinish({ correct: right, total, details: { stories: cfg.stories } });
      return;
    }
    setRound(round + 1);
    setIndex(0);
    setChosen(null);
    setPhase("ready");
  };

  return (
    <div className="space-y-4">
      <StudyProgress
        current={round + 1}
        total={rounds.length}
        label={t("tr.st.round", { n: round + 1, total: rounds.length })}
      />
      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {t("tr.st.ready", { sec: Math.round(cfg.readMs / 1000) })}
            </p>
            <Button onClick={() => setPhase("read")}>{t("tr.st.show")}</Button>
          </div>
        ) : null}
        {phase === "read" ? (
          <div className="w-full space-y-4">
            <p className="text-base leading-relaxed text-foreground">
              {tt(`story.${story.id}.text`, story.text)}
            </p>
            <Countdown ms={cfg.readMs} />
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setPhase("ask")}>
                {t("tr.st.ready2")}
              </Button>
            </div>
          </div>
        ) : null}
        {phase === "ask" ? (
          <div className="w-full space-y-3">
            <p className="text-sm font-bold text-foreground" aria-live="polite">
              {tt(key, source.prompt)}
            </p>
            <ul className="grid gap-2 sm:grid-cols-2" aria-label={t("tr.st.options")}>
              {options.map(({ original, text }) => {
                const isAnswer = original === 0;
                const picked = chosen === original;
                return (
                  <li key={original}>
                    <button
                      type="button"
                      disabled={chosen !== null}
                      onClick={() => pick(original)}
                      className={cn(
                        "w-full rounded-xl border-2 bg-card px-3 py-2.5 text-left text-sm font-bold text-foreground transition-colors",
                        chosen === null && "border-border hover:border-primary",
                        chosen !== null && isAnswer && "border-primary bg-primary/15",
                        picked && !isAnswer && "border-destructive bg-destructive/20",
                        chosen !== null && !isAnswer && !picked && "border-border opacity-60",
                      )}
                    >
                      {text}
                    </button>
                  </li>
                );
              })}
            </ul>
            {chosen !== null ? (
              <p className="text-sm font-semibold text-foreground" aria-live="polite">
                {chosen === 0
                  ? t("tr.st.correct")
                  : t("tr.st.wrong", { answer: tt(`${key}o0`, source.options[0]) })}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
      {phase === "ask" && chosen !== null ? (
        <div className="flex justify-end">
          <Button onClick={next}>
            {lastQuestion && lastRound ? t("tr.seeResults") : t("tr.st.next")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
