import { useEffect, useState } from "react";

import { Countdown } from "@/components/training/Countdown";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import {
  combine,
  pickCells,
  scoreCells,
  VISUAL_LEVELS,
  type TrainingLevel,
  type TrainingResult,
} from "@/lib/training/exercises";
import { useI18n } from "@/lib/i18n/preferences";
import { visualTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "show" | "recall" | "result";

interface GameProps {
  level: TrainingLevel;
  /** Climb mode: when set, the difficulty comes from this tier instead of the level. */
  tier?: number;
  onFinish: (result: TrainingResult) => void;
}

/** A grid flashes some squares; tap the ones you saw. Wrong taps cancel right ones. */
export function VisualGame({ level, tier, onFinish }: GameProps) {
  const { t } = useI18n();
  const cfg = tier ? visualTier(tier) : VISUAL_LEVELS[level];
  const [round, setRound] = useState(0);
  const [targets, setTargets] = useState(() =>
    Array.from({ length: cfg.rounds }, () => pickCells(cfg.size, cfg.lit)),
  );
  const [phase, setPhase] = useState<Phase>("ready");
  const [picked, setPicked] = useState<number[]>([]);
  const [parts, setParts] = useState<{ correct: number; total: number }[]>([]);

  const target = targets[round] ?? [];
  useEffect(() => {
    if (phase !== "show") return;
    const id = window.setTimeout(() => setPhase("recall"), cfg.viewMs);
    return () => window.clearTimeout(id);
  }, [phase, cfg.viewMs]);

  const score = scoreCells(picked, target);
  const toggle = (cell: number) =>
    setPicked((all) => (all.includes(cell) ? all.filter((c) => c !== cell) : [...all, cell]));

  const check = () => {
    setParts((all) => [...all, { correct: score.correct, total: score.total }]);
    setPhase("result");
  };
  const next = () => {
    if (round === cfg.rounds - 1) {
      onFinish(combine(parts, { gridSize: cfg.size }));
      return;
    }
    setPicked([]);
    setRound(round + 1);
    setPhase("ready");
  };

  return (
    <div className="space-y-4">
      <StudyProgress
        current={round + 1}
        total={cfg.rounds}
        label={t("tr.round", { n: round + 1, total: cfg.rounds })}
      />
      <div className="grid place-items-center gap-4 rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {t("tr.v.ready", { lit: cfg.lit, sec: cfg.viewMs / 1000 })}
            </p>
            <Button onClick={() => setPhase("show")}>{t("tr.v.show")}</Button>
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-label={t("tr.v.grid")}
              className="grid gap-2"
              style={{ gridTemplateColumns: `repeat(${cfg.size}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: cfg.size * cfg.size }, (_, cell) => {
                const isTarget = target.includes(cell);
                const isPicked = picked.includes(cell);
                const lit = phase === "show" ? isTarget : phase === "result" ? isTarget : isPicked;
                const wrong = phase === "result" && isPicked && !isTarget;
                return (
                  <button
                    key={cell}
                    type="button"
                    disabled={phase !== "recall"}
                    aria-pressed={phase === "recall" ? isPicked : undefined}
                    aria-label={t(phase !== "recall" && lit ? "tr.v.cellLit" : "tr.v.cell", {
                      row: Math.floor(cell / cfg.size) + 1,
                      col: (cell % cfg.size) + 1,
                    })}
                    onClick={() => toggle(cell)}
                    className={cn(
                      cfg.size >= 6 ? "size-9 sm:size-12" : "size-12 sm:size-14",
                      "rounded-xl border-2 transition-colors duration-150",
                      lit ? "border-primary bg-primary shadow-glow" : "border-border bg-card",
                      wrong && "border-destructive bg-destructive/40",
                      phase === "result" && isPicked && isTarget && "ring-2 ring-foreground/60",
                    )}
                  />
                );
              })}
            </div>
            {phase === "show" ? <Countdown ms={cfg.viewMs} /> : null}
            {phase === "recall" ? (
              <p className="text-sm font-semibold text-foreground">
                {t("tr.v.tap", { n: picked.length, total: cfg.lit })}
              </p>
            ) : null}
            {phase === "result" ? (
              <p aria-live="polite" className="text-sm font-bold text-foreground">
                {score.falseAlarms
                  ? t("tr.v.foundWrong", {
                      hits: score.hits,
                      total: score.total,
                      wrong: score.falseAlarms,
                    })
                  : t("tr.v.found", { hits: score.hits, total: score.total })}
              </p>
            ) : null}
          </>
        )}
      </div>
      <div className="flex justify-end">
        {phase === "recall" ? (
          <Button onClick={check} disabled={picked.length === 0}>
            {t("tr.check")}
          </Button>
        ) : null}
        {phase === "result" ? (
          <Button onClick={next}>
            {round === cfg.rounds - 1 ? t("tr.seeResults") : t("tr.nextRound")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
