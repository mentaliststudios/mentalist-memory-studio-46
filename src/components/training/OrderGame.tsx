import { useEffect, useMemo, useState } from "react";

import { Countdown } from "@/components/training/Countdown";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { wordPool } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import type { TrainingLevel, TrainingResult } from "@/lib/training/exercises";
import { makeOrderRound, ORDER_LEVELS, orderResult } from "@/lib/training/extra";
import { orderTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "study" | "tap";

/** Study words in order, then tap them back in the same order. */
export function OrderGame({
  level,
  tier,
  onFinish,
  reverse = false,
}: {
  /** Backwards mode: tap the words from the last one shown to the first. */
  reverse?: boolean;
  level: TrainingLevel;
  /** Climb mode: when set, the difficulty comes from this tier instead of the level. */
  tier?: number;
  onFinish: (result: TrainingResult) => void;
}) {
  const { t, tt } = useI18n();
  const cfg = tier ? orderTier(tier) : ORDER_LEVELS[level];
  const pool = useMemo(() => wordPool(tt), [tt]);
  const [rounds] = useState(() =>
    Array.from({ length: cfg.rounds }, () => makeOrderRound(cfg.count, pool)),
  );
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [placed, setPlaced] = useState(0);
  const [misses, setMisses] = useState(0);
  const [lastWrong, setLastWrong] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const base = rounds[round];
  const current = base
    ? { ...base, sequence: reverse ? [...base.sequence].reverse() : base.sequence }
    : undefined;

  useEffect(() => {
    if (phase !== "study") return;
    const id = window.setTimeout(() => setPhase("tap"), cfg.studyMs);
    return () => window.clearTimeout(id);
  }, [phase, cfg.studyMs]);

  if (!current) return null;
  const last = round === rounds.length - 1;
  const finished = phase === "tap" && placed === current.sequence.length;

  const tap = (word: string) => {
    if (finished) return;
    if (word === current.sequence[placed]) {
      setPlaced(placed + 1);
      setLastWrong(null);
    } else {
      setMisses((n) => n + 1);
      setLastWrong(word);
    }
  };

  const next = () => {
    const result = orderResult(current.sequence.length, misses);
    const total = { correct: score.correct + result.correct, total: score.total + result.total };
    if (last) {
      onFinish({ ...total, details: { count: cfg.count } });
      return;
    }
    setScore(total);
    setRound(round + 1);
    setPhase("ready");
    setPlaced(0);
    setMisses(0);
    setLastWrong(null);
  };

  const remaining = current.shuffled.filter(
    (word) => !current.sequence.slice(0, placed).includes(word),
  );

  return (
    <div className="space-y-4">
      <StudyProgress
        current={round + 1}
        total={rounds.length}
        label={t("tr.or.round", { n: round + 1, total: rounds.length })}
      />
      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {t(reverse ? "tr.rv.ready" : "tr.or.ready", {
                count: cfg.count,
                sec: Math.round(cfg.studyMs / 1000),
              })}
            </p>
            <Button onClick={() => setPhase("study")}>{t("tr.or.show")}</Button>
          </div>
        ) : null}
        {phase === "study" ? (
          <div className="w-full space-y-4">
            <ol className="flex flex-wrap justify-center gap-2">
              {(reverse ? [...current.sequence].reverse() : current.sequence).map((word, i) => (
                <li
                  key={word}
                  className="rounded-lg bg-card px-3 py-1.5 text-sm font-bold text-foreground shadow-soft"
                >
                  <span className="mr-1.5 text-primary">{i + 1}</span>
                  {word}
                </li>
              ))}
            </ol>
            <Countdown ms={cfg.studyMs} />
          </div>
        ) : null}
        {phase === "tap" ? (
          <div className="w-full space-y-3">
            <p className="text-sm font-bold text-foreground" aria-live="polite">
              {finished
                ? t("tr.or.done", { misses })
                : t(reverse ? "tr.rv.question" : "tr.or.question", {
                    n: placed + 1,
                    total: current.sequence.length,
                  })}
            </p>
            <ol className="flex min-h-9 flex-wrap gap-2" aria-label={t("tr.or.placed")}>
              {current.sequence.slice(0, placed).map((word, i) => (
                <li
                  key={word}
                  className="rounded-lg bg-primary/15 px-3 py-1.5 text-sm font-bold text-foreground"
                >
                  <span className="mr-1.5 text-primary">{i + 1}</span>
                  {word}
                </li>
              ))}
            </ol>
            <ul className="flex flex-wrap gap-2" aria-label={t("tr.or.options")}>
              {remaining.map((word) => (
                <li key={word}>
                  <button
                    type="button"
                    onClick={() => tap(word)}
                    className={cn(
                      "rounded-xl border-2 bg-card px-3 py-2 text-sm font-bold text-foreground transition-colors hover:border-primary",
                      lastWrong === word ? "border-destructive bg-destructive/20" : "border-border",
                    )}
                  >
                    {word}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      {finished ? (
        <div className="flex justify-end">
          <Button onClick={next}>{last ? t("tr.seeResults") : t("tr.or.next")}</Button>
        </div>
      ) : null}
    </div>
  );
}
