import { useEffect, useMemo, useState } from "react";

import { Countdown } from "@/components/training/Countdown";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { wordPool } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import type { TrainingLevel, TrainingResult } from "@/lib/training/exercises";
import { CODES_LEVELS, makeCodesRound } from "@/lib/training/extra";
import { codesTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "study" | "ask";

/** Learn word-and-number pairs, then pick the number that went with each word. */
export function CodesGame({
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
  const cfg = tier ? codesTier(tier) : CODES_LEVELS[level];
  const pool = useMemo(() => wordPool(tt), [tt]);
  const [rounds] = useState(() =>
    Array.from({ length: cfg.rounds }, () => makeCodesRound(cfg.pairs, pool)),
  );
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [right, setRight] = useState(0);

  const current = rounds[round];

  useEffect(() => {
    if (phase !== "study") return;
    const id = window.setTimeout(() => setPhase("ask"), cfg.studyMs);
    return () => window.clearTimeout(id);
  }, [phase, cfg.studyMs]);

  if (!current) return null;
  const question = current.questions[index];
  const lastQuestion = index === current.questions.length - 1;
  const lastRound = round === rounds.length - 1;
  const total = rounds.length * cfg.pairs;

  const pick = (option: string) => {
    if (chosen !== null || !question) return;
    setChosen(option);
    if (option === question.answer) setRight((n) => n + 1);
  };

  const next = () => {
    if (!lastQuestion) {
      setIndex(index + 1);
      setChosen(null);
      return;
    }
    if (lastRound) {
      onFinish({ correct: right, total, details: { pairs: cfg.pairs } });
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
        label={t("tr.co.round", { n: round + 1, total: rounds.length })}
      />
      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {t("tr.co.ready", { count: cfg.pairs, sec: Math.round(cfg.studyMs / 1000) })}
            </p>
            <Button onClick={() => setPhase("study")}>{t("tr.co.show")}</Button>
          </div>
        ) : null}
        {phase === "study" ? (
          <div className="w-full space-y-4">
            <ul className="grid gap-2 sm:grid-cols-2">
              {current.pairs.map((pair) => (
                <li
                  key={pair.word}
                  className="flex items-center justify-between rounded-lg bg-card px-3 py-1.5 text-sm font-bold text-foreground shadow-soft"
                >
                  <span>{pair.word}</span>
                  <span className="font-display text-lg text-primary">{pair.code}</span>
                </li>
              ))}
            </ul>
            <Countdown ms={cfg.studyMs} />
          </div>
        ) : null}
        {phase === "ask" && question ? (
          <div className="w-full space-y-3">
            <p className="text-sm font-bold text-foreground" aria-live="polite">
              {t("tr.co.question", { word: question.word })}
            </p>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={t("tr.co.options")}>
              {question.options.map((option) => {
                const isAnswer = option === question.answer;
                const picked = chosen === option;
                return (
                  <li key={option}>
                    <button
                      type="button"
                      disabled={chosen !== null}
                      onClick={() => pick(option)}
                      className={cn(
                        "w-full rounded-xl border-2 bg-card px-3 py-2.5 font-display text-lg font-bold text-foreground transition-colors",
                        chosen === null && "border-border hover:border-primary",
                        chosen !== null && isAnswer && "border-primary bg-primary/15",
                        picked && !isAnswer && "border-destructive bg-destructive/20",
                        chosen !== null && !isAnswer && !picked && "border-border opacity-60",
                      )}
                    >
                      {option}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p aria-live="polite" className="min-h-5 text-sm font-bold text-foreground">
              {chosen === null
                ? ""
                : chosen === question.answer
                  ? t("tr.co.correct")
                  : t("tr.co.wrong", { code: question.answer })}
            </p>
          </div>
        ) : null}
      </div>
      {phase === "ask" && chosen !== null ? (
        <div className="flex justify-end">
          <Button onClick={next}>
            {lastQuestion && lastRound ? t("tr.seeResults") : t("tr.co.next")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
