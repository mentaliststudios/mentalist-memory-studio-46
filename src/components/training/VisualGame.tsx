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
import { cn } from "@/lib/utils";

type Phase = "ready" | "show" | "recall" | "result";

interface GameProps {
  level: TrainingLevel;
  onFinish: (result: TrainingResult) => void;
}

/** A grid flashes some squares; tap the ones you saw. Wrong taps cancel right ones. */
export function VisualGame({ level, onFinish }: GameProps) {
  const cfg = VISUAL_LEVELS[level];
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
        label={`Round ${round + 1} of ${cfg.rounds}`}
      />
      <div className="grid place-items-center gap-4 rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {cfg.lit} squares light up for {cfg.viewMs / 1000} seconds.
            </p>
            <Button onClick={() => setPhase("show")}>Show the grid</Button>
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-label="Memory grid"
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
                    aria-label={`Row ${Math.floor(cell / cfg.size) + 1}, column ${(cell % cfg.size) + 1}${
                      phase !== "recall" && lit ? ", lit" : ""
                    }`}
                    onClick={() => toggle(cell)}
                    className={cn(
                      "size-12 rounded-xl border-2 transition-colors duration-150 sm:size-14",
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
                Tap the squares you saw ({picked.length} of {cfg.lit} chosen).
              </p>
            ) : null}
            {phase === "result" ? (
              <p aria-live="polite" className="text-sm font-bold text-foreground">
                {score.hits} of {score.total} found
                {score.falseAlarms ? `, ${score.falseAlarms} wrong` : ""}.
              </p>
            ) : null}
          </>
        )}
      </div>
      <div className="flex justify-end">
        {phase === "recall" ? (
          <Button onClick={check} disabled={picked.length === 0}>
            Check
          </Button>
        ) : null}
        {phase === "result" ? (
          <Button onClick={next}>{round === cfg.rounds - 1 ? "See results" : "Next round"}</Button>
        ) : null}
      </div>
    </div>
  );
}
