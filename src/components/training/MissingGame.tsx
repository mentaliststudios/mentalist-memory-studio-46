import { useEffect, useMemo, useState } from "react";

import { Countdown } from "@/components/training/Countdown";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { wordPool } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import type { TrainingLevel, TrainingResult } from "@/lib/training/exercises";
import { makeMissingRound, MISSING_LEVELS } from "@/lib/training/extra";
import { missingTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "study" | "ask";

/** Study a set of words. One disappears: pick which one it was. */
export function MissingGame({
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
  const cfg = tier ? missingTier(tier) : MISSING_LEVELS[level];
  const pool = useMemo(() => wordPool(tt), [tt]);
  const [rounds] = useState(() =>
    Array.from({ length: cfg.rounds }, () => makeMissingRound(cfg.count, pool)),
  );
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [chosen, setChosen] = useState<string | null>(null);
  const [right, setRight] = useState(0);

  const current = rounds[round];

  useEffect(() => {
    if (phase !== "study") return;
    const id = window.setTimeout(() => setPhase("ask"), cfg.studyMs);
    return () => window.clearTimeout(id);
  }, [phase, cfg.studyMs]);

  if (!current) return null;
  const last = round === rounds.length - 1;

  const pick = (option: string) => {
    if (chosen !== null) return;
    setChosen(option);
    if (option === current.missing) setRight((n) => n + 1);
  };

  const next = () => {
    if (last) {
      onFinish({ correct: right, total: rounds.length, details: { count: cfg.count } });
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
        label={t("tr.mi.round", { n: round + 1, total: rounds.length })}
      />
      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {t("tr.mi.ready", { count: cfg.count, sec: Math.round(cfg.studyMs / 1000) })}
            </p>
            <Button onClick={() => setPhase("study")}>{t("tr.mi.show")}</Button>
          </div>
        ) : null}
        {phase === "study" ? (
          <div className="w-full space-y-4">
            <ul className="flex flex-wrap justify-center gap-2">
              {current.all.map((word) => (
                <li
                  key={word}
                  className="rounded-lg bg-card px-3 py-1.5 text-sm font-bold text-foreground shadow-soft"
                >
                  {word}
                </li>
              ))}
            </ul>
            <Countdown ms={cfg.studyMs} />
          </div>
        ) : null}
        {phase === "ask" ? (
          <div className="w-full space-y-3">
            <ul className="flex flex-wrap justify-center gap-2" aria-label={t("tr.mi.left")}>
              {current.remaining.map((word) => (
                <li
                  key={word}
                  className="rounded-lg bg-card px-3 py-1.5 text-sm font-bold text-muted-foreground shadow-soft"
                >
                  {word}
                </li>
              ))}
            </ul>
            <p className="text-sm font-bold text-foreground" aria-live="polite">
              {t("tr.mi.question")}
            </p>
            <ul className="grid gap-2 sm:grid-cols-2" aria-label={t("tr.mi.options")}>
              {current.options.map((option) => {
                const isAnswer = option === current.missing;
                const picked = chosen === option;
                return (
                  <li key={option}>
                    <button
                      type="button"
                      disabled={chosen !== null}
                      onClick={() => pick(option)}
                      className={cn(
                        "w-full rounded-xl border-2 bg-card px-3 py-2.5 text-left text-sm font-bold text-foreground transition-colors",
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
                : chosen === current.missing
                  ? t("tr.mi.correct")
                  : t("tr.mi.wrong", { word: current.missing })}
            </p>
          </div>
        ) : null}
      </div>
      {phase === "ask" && chosen !== null ? (
        <div className="flex justify-end">
          <Button onClick={next}>{last ? t("tr.seeResults") : t("tr.mi.next")}</Button>
        </div>
      ) : null}
    </div>
  );
}
