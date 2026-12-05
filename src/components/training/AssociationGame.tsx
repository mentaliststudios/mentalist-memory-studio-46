import { useEffect, useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/AuthField";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Countdown } from "@/components/training/Countdown";
import { Button } from "@/components/ui/button";
import { isSameWord } from "@/lib/lessons/association";
import {
  ASSOCIATION_LEVELS,
  combine,
  pickPairs,
  type TrainingLevel,
  type TrainingResult,
} from "@/lib/training/exercises";
import { cn } from "@/lib/utils";

type Phase = "ready" | "study" | "recall" | "result";

/** Study unrelated pairs, then see only the first word of each and type its partner. */
export function AssociationGame({
  level,
  onFinish,
}: {
  level: TrainingLevel;
  onFinish: (result: TrainingResult) => void;
}) {
  const cfg = ASSOCIATION_LEVELS[level];
  const [round, setRound] = useState(0);
  const [sets, setSets] = useState(() =>
    Array.from({ length: cfg.rounds }, () => pickPairs(cfg.pairs)),
  );
  const [phase, setPhase] = useState<Phase>("ready");
  const [answers, setAnswers] = useState<string[]>([]);
  const [parts, setParts] = useState<{ correct: number; total: number }[]>([]);

  const pairs = sets[round] ?? [];
  useEffect(() => {
    if (phase !== "study") return;
    const id = window.setTimeout(() => setPhase("recall"), cfg.studyMs);
    return () => window.clearTimeout(id);
  }, [phase, cfg.studyMs]);

  const hits = pairs.map((p, i) => isSameWord(answers[i] ?? "", p.partner));
  const correct = hits.filter(Boolean).length;

  const check = (event: FormEvent) => {
    event.preventDefault();
    setParts((all) => [...all, { correct, total: pairs.length }]);
    setPhase("result");
  };
  const next = () => {
    if (round === cfg.rounds - 1) {
      onFinish(combine(parts));
      return;
    }
    setAnswers([]);
    setRound(round + 1);
    setPhase("ready");
  };

  return (
    <div className="space-y-4">
      <StudyProgress
        current={round + 1}
        total={cfg.rounds}
        label={`Round ${round + 1} of ${cfg.rounds} · ${cfg.pairs} pairs`}
      />
      <div className="rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {cfg.pairs} pairs, {cfg.studyMs / 1000} seconds. Link each pair in a vivid picture.
            </p>
            <Button onClick={() => setPhase("study")}>Show the pairs</Button>
          </div>
        ) : null}
        {phase === "study" ? (
          <div className="space-y-4">
            <ul className="grid gap-2 sm:grid-cols-2">
              {pairs.map((p) => (
                <li
                  key={p.cue}
                  className="rounded-lg bg-card px-3 py-2 text-center font-bold text-foreground shadow-soft"
                >
                  {p.cue} <span className="text-primary">+</span> {p.partner}
                </li>
              ))}
            </ul>
            <Countdown ms={cfg.studyMs} />
          </div>
        ) : null}
        {phase === "recall" || phase === "result" ? (
          <form onSubmit={check} className="space-y-3" noValidate>
            {pairs.map((p, i) => (
              <div key={p.cue} className="space-y-1">
                <AuthField
                  label={p.cue}
                  value={answers[i] ?? ""}
                  onChange={(event) =>
                    setAnswers((all) => {
                      const copy = [...all];
                      copy[i] = event.target.value;
                      return copy;
                    })
                  }
                  disabled={phase === "result"}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoFocus={i === 0}
                  maxLength={40}
                />
                {phase === "result" ? (
                  <p
                    className={cn(
                      "text-[13px] font-bold",
                      hits[i] ? "text-primary" : "text-destructive",
                    )}
                  >
                    {hits[i] ? "Correct" : `It was: ${p.partner}`}
                  </p>
                ) : null}
              </div>
            ))}
            {phase === "recall" ? (
              <Button type="submit" className="w-full">
                Check
              </Button>
            ) : (
              <p aria-live="polite" className="text-sm font-bold text-foreground">
                {correct} of {pairs.length} pairs recalled.
              </p>
            )}
          </form>
        ) : null}
      </div>
      {phase === "result" ? (
        <div className="flex justify-end">
          <Button onClick={next}>{round === cfg.rounds - 1 ? "See results" : "Next round"}</Button>
        </div>
      ) : null}
    </div>
  );
}
