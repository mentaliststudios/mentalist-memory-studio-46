import { useEffect, useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/AuthField";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { CHUNK_PLAN, chunkDigits, compareDigits, makeDigits } from "@/lib/lessons/chunking";
import { cn } from "@/lib/utils";

type Phase = "ready" | "show" | "recall" | "result";

const stateStyle = {
  ok: "text-primary",
  wrong: "text-destructive",
  missing: "text-muted-foreground",
} as const;

/** Look at digits for a few seconds, then type them back. Grouped rounds show why chunking helps. */
export function ChunkingPractice({ onClose }: { onClose: () => void }) {
  const [digits, setDigits] = useState(() => CHUNK_PLAN.map((r) => makeDigits(r.length)));
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [answer, setAnswer] = useState("");
  const [scores, setScores] = useState<number[]>([]);

  const plan = CHUNK_PLAN[index];
  const target = digits[index];

  useEffect(() => {
    if (phase !== "show" || !plan) return;
    const id = window.setTimeout(() => setPhase("recall"), plan.viewMs);
    return () => window.clearTimeout(id);
  }, [phase, plan]);

  if (!plan || target === undefined) {
    const share = (grouped: boolean) => {
      const picked = CHUNK_PLAN.map((r, i) => ({ r, s: scores[i] ?? 0 })).filter(
        ({ r }) => (r.sizes !== null) === grouped,
      );
      const total = picked.reduce((sum, { r }) => sum + r.length, 0);
      return Math.round((picked.reduce((sum, { s }) => sum + s, 0) / total) * 100);
    };
    return (
      <div className="animate-rise space-y-4">
        <p className="text-lg font-extrabold text-foreground">Done!</p>
        <p className="text-sm text-muted-foreground">
          Digits recalled without groups:{" "}
          <strong className="text-foreground">{share(false)}%</strong>. With groups:{" "}
          <strong className="text-foreground">{share(true)}%</strong>. Longer strings are harder, so
          groups matter even more as numbers grow.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onClose}>Done</Button>
          <Button
            variant="soft"
            onClick={() => {
              setDigits(CHUNK_PLAN.map((r) => makeDigits(r.length)));
              setScores([]);
              setIndex(0);
              setPhase("ready");
            }}
          >
            Practice again
          </Button>
        </div>
      </div>
    );
  }

  const groups = chunkDigits(target, plan.sizes);
  const check = compareDigits(answer, target);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setScores((all) => {
      const next = [...all];
      next[index] = check.correct;
      return next;
    });
    setPhase("result");
  };

  const next = () => {
    setAnswer("");
    setPhase("ready");
    setIndex((i) => i + 1);
  };

  return (
    <div className="space-y-4">
      <StudyProgress
        current={index + 1}
        total={CHUNK_PLAN.length}
        label={`Round ${index + 1} of ${CHUNK_PLAN.length} · ${plan.sizes ? "in groups" : "one long run"}`}
      />

      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4 text-center">
        {phase === "ready" && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-foreground">
              {plan.length} digits, {plan.viewMs / 1000} seconds
              {plan.sizes ? `, split into ${plan.sizes.length} groups` : ", all in one run"}.
            </p>
            <Button onClick={() => setPhase("show")}>Show the digits</Button>
          </div>
        )}
        {phase === "show" && (
          <div className="w-full space-y-4">
            <p
              className="font-display text-4xl font-extrabold tracking-[0.12em] text-foreground sm:text-5xl"
              aria-label={`Digits: ${groups.join(" ")}`}
            >
              {groups.join(" ")}
            </p>
            <div className="mx-auto h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-border">
              <div
                className="animate-countdown h-full origin-left rounded-full bg-primary"
                style={{ animationDuration: `${plan.viewMs}ms` }}
              />
            </div>
          </div>
        )}
        {phase === "recall" && (
          <form onSubmit={submit} className="w-full max-w-xs space-y-3 text-left">
            <AuthField
              label="Type the digits you remember"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              maxLength={plan.length + 4}
            />
            <Button type="submit" className="w-full">
              Check
            </Button>
          </form>
        )}
        {phase === "result" && (
          <div className="animate-rise space-y-2">
            <p
              className="font-display text-3xl font-extrabold tracking-[0.12em]"
              aria-label={`Correct digits: ${target}`}
            >
              {[...target].map((digit, i) => (
                <span key={i} className={cn(stateStyle[check.states[i] ?? "missing"])}>
                  {digit}
                </span>
              ))}
            </p>
            <p aria-live="polite" className="text-sm font-bold text-foreground">
              {check.exact
                ? "Perfect."
                : `${check.correct} of ${plan.length} digits in the right place.`}
            </p>
          </div>
        )}
      </div>

      {phase === "result" && (
        <div className="flex justify-end">
          <Button onClick={next}>
            {index === CHUNK_PLAN.length - 1 ? "See results" : "Next round"}
          </Button>
        </div>
      )}
    </div>
  );
}
