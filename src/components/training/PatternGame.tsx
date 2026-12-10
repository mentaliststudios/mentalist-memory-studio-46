import { useEffect, useState } from "react";

import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import {
  combine,
  makePath,
  PATTERN_LEVELS,
  scorePath,
  type TrainingLevel,
  type TrainingResult,
} from "@/lib/training/exercises";
import { patternTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "show" | "recall" | "result";

/** Tiles light up one at a time. Tap them back in the same order. */
export function PatternGame({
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
  const cfg = tier ? patternTier(tier) : PATTERN_LEVELS[level];
  const [round, setRound] = useState(0);
  const [paths] = useState(() => cfg.lengths.map((n) => makePath(cfg.size, n)));
  const [phase, setPhase] = useState<Phase>("ready");
  const [step, setStep] = useState(0);
  const [taps, setTaps] = useState<number[]>([]);
  const [parts, setParts] = useState<{ correct: number; total: number }[]>([]);

  const path = paths[round] ?? [];

  // Light one tile, then go dark for a moment so repeated shapes are clearly separate.
  useEffect(() => {
    if (phase !== "show") return;
    const id = window.setTimeout(() => {
      if (step + 1 >= path.length) setPhase("recall");
      else setStep(step + 1);
    }, cfg.stepMs);
    return () => window.clearTimeout(id);
  }, [phase, step, path.length, cfg.stepMs]);

  const result = scorePath(taps, path);

  const tap = (cell: number) => {
    if (phase !== "recall") return;
    const next = [...taps, cell];
    setTaps(next);
    if (next.length >= path.length) {
      const score = scorePath(next, path);
      setParts((all) => [...all, { correct: score.correct, total: score.total }]);
      setPhase("result");
    }
  };

  const nextRound = () => {
    if (round === cfg.lengths.length - 1) {
      onFinish(combine(parts, { gridSize: cfg.size }));
      return;
    }
    setTaps([]);
    setStep(0);
    setRound(round + 1);
    setPhase("ready");
  };

  return (
    <div className="space-y-4">
      <StudyProgress
        current={round + 1}
        total={cfg.lengths.length}
        label={t("tr.roundPath", { n: round + 1, total: cfg.lengths.length, count: path.length })}
      />
      <div className="grid place-items-center gap-4 rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {t("tr.p.ready", { count: path.length })}
            </p>
            <Button onClick={() => setPhase("show")}>{t("tr.p.start")}</Button>
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-label={t("tr.p.grid")}
              className="grid gap-2"
              style={{ gridTemplateColumns: `repeat(${cfg.size}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: cfg.size * cfg.size }, (_, cell) => {
                const lit = phase === "show" && path[step] === cell;
                const order = path.flatMap((c, i) => (c === cell ? [i + 1] : []));
                const tapped = taps.includes(cell);
                return (
                  <button
                    key={cell}
                    type="button"
                    disabled={phase !== "recall"}
                    aria-label={t(lit ? "tr.v.cellLit" : "tr.v.cell", {
                      row: Math.floor(cell / cfg.size) + 1,
                      col: (cell % cfg.size) + 1,
                    })}
                    onClick={() => tap(cell)}
                    className={cn(
                      "grid size-14 place-items-center rounded-xl border-2 text-xs font-extrabold transition-colors duration-100 sm:size-16",
                      lit ? "border-primary bg-primary shadow-glow" : "border-border bg-card",
                      phase === "recall" && "active:border-primary active:bg-primary/40",
                      phase === "result" && order.length > 0 && "border-primary/60 text-foreground",
                      phase === "result" && tapped && order.length === 0 && "border-destructive/60",
                    )}
                  >
                    {phase === "result" ? order.join(",") : null}
                  </button>
                );
              })}
            </div>
            <p aria-live="polite" className="min-h-5 text-sm font-bold text-foreground">
              {phase === "show" ? t("tr.p.watch") : null}
              {phase === "recall" ? t("tr.p.tap", { done: taps.length, count: path.length }) : null}
              {phase === "result"
                ? result.exact
                  ? t("tr.s.perfect")
                  : t("tr.p.partial", { correct: result.correct, total: result.total })
                : null}
            </p>
          </>
        )}
      </div>
      {phase === "result" ? (
        <div className="flex justify-end">
          <Button onClick={nextRound}>
            {round === cfg.lengths.length - 1 ? t("tr.seeResults") : t("tr.nextRound")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
