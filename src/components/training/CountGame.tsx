import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { useI18n } from "@/lib/i18n/preferences";
import type { TrainingLevel, TrainingResult } from "@/lib/training/exercises";
import { COUNT_GRID, COUNT_LEVELS, makeCountRound } from "@/lib/training/extra";
import { countTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "flash" | "ask";

/** Dots flash on a grid for a moment; pick how many there were. */
export function CountGame({
  level,
  tier,
  onFinish,
}: {
  level: TrainingLevel;
  /** Climb mode: when set, the difficulty comes from this tier instead of the level. */
  tier?: number;
  onFinish: (result: TrainingResult) => void;
}) {
  const { t } = useI18n();
  const cfg = tier ? countTier(tier) : COUNT_LEVELS[level];
  const [rounds] = useState(() =>
    Array.from({ length: cfg.rounds }, () => makeCountRound(cfg.maxDots)),
  );
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [chosen, setChosen] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const current = rounds[round];

  useEffect(() => {
    if (phase !== "flash") return;
    const id = window.setTimeout(() => setPhase("ask"), cfg.flashMs);
    return () => window.clearTimeout(id);
  }, [phase, cfg.flashMs]);

  if (!current) return null;
  const last = round === rounds.length - 1;

  const pick = (value: number) => {
    if (chosen !== null) return;
    setChosen(value);
    if (value === current.answer) setRight((n) => n + 1);
  };

  const next = () => {
    if (last) {
      onFinish({ correct: right, total: rounds.length, details: { maxDots: cfg.maxDots } });
      return;
    }
    setRound(round + 1);
    setChosen(null);
    setPhase("ready");
  };

  return (
    <div className="space-y-4">
      <StudyProgress
        current={round + 1}
        total={rounds.length}
        label={t("tr.cn.round", { n: round + 1, total: rounds.length })}
      />
      <div className="grid min-h-48 place-items-center rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">{t("tr.cn.ready")}</p>
            <Button onClick={() => setPhase("flash")}>{t("tr.cn.show")}</Button>
          </div>
        ) : null}
        {phase === "flash" ? (
          <div
            className="grid w-full max-w-60 grid-cols-6 gap-1.5"
            role="img"
            aria-label={t("tr.cn.flashing")}
          >
            {Array.from({ length: COUNT_GRID }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "aspect-square rounded-full",
                  current.cells.includes(i) ? "bg-primary" : "bg-card",
                )}
              />
            ))}
          </div>
        ) : null}
        {phase === "ask" ? (
          <div className="w-full space-y-3">
            <p className="text-sm font-bold text-foreground">{t("tr.cn.question")}</p>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={t("tr.cn.options")}>
              {current.options.map((option) => {
                const isAnswer = option === current.answer;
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
                : chosen === current.answer
                  ? t("tr.cn.correct")
                  : t("tr.cn.wrong", { n: current.answer })}
            </p>
          </div>
        ) : null}
      </div>
      {phase === "ask" && chosen !== null ? (
        <div className="flex justify-end">
          <Button onClick={next}>{last ? t("tr.seeResults") : t("tr.cn.next")}</Button>
        </div>
      ) : null}
    </div>
  );
}
