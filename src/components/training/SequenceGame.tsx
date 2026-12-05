import { useEffect, useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/AuthField";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import {
  combine,
  makeSequence,
  scoreSequence,
  SEQUENCE_LEVELS,
  type TrainingLevel,
  type TrainingResult,
} from "@/lib/training/exercises";

type Phase = "ready" | "show" | "recall" | "result";

/** Digits appear one at a time. Type them back, or backwards on the Advanced level. */
export function SequenceGame({
  level,
  onFinish,
}: {
  level: TrainingLevel;
  onFinish: (result: TrainingResult) => void;
}) {
  const cfg = SEQUENCE_LEVELS[level];
  const [round, setRound] = useState(0);
  const [sequences, setSequences] = useState(() => cfg.lengths.map((n) => makeSequence(n)));
  const [phase, setPhase] = useState<Phase>("ready");
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const [parts, setParts] = useState<{ correct: number; total: number }[]>([]);

  const sequence = sequences[round] ?? "";

  useEffect(() => {
    if (phase !== "show") return;
    const id = window.setTimeout(() => {
      if (step + 1 >= sequence.length) setPhase("recall");
      else setStep(step + 1);
    }, cfg.stepMs);
    return () => window.clearTimeout(id);
  }, [phase, step, sequence.length, cfg.stepMs]);

  const result = scoreSequence(answer, sequence, cfg.reverse);

  const check = (event: FormEvent) => {
    event.preventDefault();
    setParts((all) => [...all, { correct: result.correct, total: result.total }]);
    setPhase("result");
  };
  const next = () => {
    if (round === cfg.lengths.length - 1) {
      onFinish(combine(parts, { reverse: cfg.reverse }));
      return;
    }
    setAnswer("");
    setStep(0);
    setRound(round + 1);
    setPhase("ready");
  };

  return (
    <div className="space-y-4">
      <StudyProgress
        current={round + 1}
        total={cfg.lengths.length}
        label={`Round ${round + 1} of ${cfg.lengths.length} · ${sequence.length} digits`}
      />
      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4 text-center">
        {phase === "ready" ? (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-foreground">
              {sequence.length} digits, one at a time.
              {cfg.reverse ? " Type them backwards." : " Type them in order."}
            </p>
            <Button onClick={() => setPhase("show")}>Start</Button>
          </div>
        ) : null}
        {phase === "show" ? (
          <p
            key={step}
            aria-live="polite"
            className="animate-pop font-display text-7xl font-extrabold text-foreground"
          >
            {sequence[step]}
          </p>
        ) : null}
        {phase === "recall" ? (
          <form onSubmit={check} className="w-full max-w-xs space-y-3 text-left">
            <AuthField
              label={cfg.reverse ? "Type the digits backwards" : "Type the digits in order"}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              maxLength={sequence.length + 4}
            />
            <Button type="submit" className="w-full" disabled={!answer.trim()}>
              Check
            </Button>
          </form>
        ) : null}
        {phase === "result" ? (
          <div className="animate-rise space-y-2">
            <p
              className="font-display text-3xl font-extrabold tracking-[0.12em] text-foreground"
              aria-label={`Correct answer: ${result.expected}`}
            >
              {result.expected}
            </p>
            <p aria-live="polite" className="text-sm font-bold text-foreground">
              {result.exact
                ? "Perfect."
                : `${result.correct} of ${result.total} digits in the right place.`}
            </p>
          </div>
        ) : null}
      </div>
      {phase === "result" ? (
        <div className="flex justify-end">
          <Button onClick={next}>
            {round === cfg.lengths.length - 1 ? "See results" : "Next round"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
