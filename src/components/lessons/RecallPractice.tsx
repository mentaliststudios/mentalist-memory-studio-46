import { useMemo, useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/AuthField";
import { useReportFinish, type PracticeResult } from "@/components/lessons/useReportFinish";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { recallFacts } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { answerRecall, isCorrectAnswer, startRecall } from "@/lib/lessons/recall";
import { cn } from "@/lib/utils";

type Phase = "study" | "ask" | "result";

/** Read the facts once, then answer from memory. Misses come back later in the same session. */
export function RecallPractice({
  onClose,
  onFinished,
}: {
  onClose: () => void;
  onFinished?: (result: PracticeResult) => void;
}) {
  const { t, tt } = useI18n();
  const facts = useMemo(() => recallFacts(tt), [tt]);
  const [phase, setPhase] = useState<Phase>("study");
  const [state, setState] = useState(() => startRecall(facts.length));
  const [answer, setAnswer] = useState("");
  const [last, setLast] = useState<boolean | null>(null);

  const currentIndex = state.queue[0];
  const fact = currentIndex === undefined ? undefined : facts[currentIndex];

  const finished = phase !== "study" && !fact;
  useReportFinish(finished, () =>
    onFinished?.({ total: facts.length, correct: state.firstTry.length }),
  );

  const restart = () => {
    setState(startRecall(facts.length));
    setAnswer("");
    setLast(null);
    setPhase("study");
  };

  if (phase === "study") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{t("prac.recall.intro")}</p>
        <ul className="space-y-2">
          {facts.map((f) => (
            <li key={f.question} className="rounded-xl bg-surface-2 p-3">
              <p className="text-sm font-semibold text-muted-foreground">{f.question}</p>
              <p className="font-bold text-foreground">{f.answer}</p>
            </li>
          ))}
        </ul>
        <div className="flex justify-end">
          <Button onClick={() => setPhase("ask")}>{t("prac.recall.hide")}</Button>
        </div>
      </div>
    );
  }

  if (!fact || currentIndex === undefined) {
    const firstTry = state.firstTry.length;
    return (
      <div className="animate-rise space-y-4">
        <p className="text-lg font-extrabold text-foreground">
          {t("prac.recall.score", { score: firstTry, total: facts.length })}
        </p>
        <p className="text-sm text-muted-foreground">
          {state.missed.length > 0 ? t("prac.recall.missedHint") : t("prac.recall.cleanHint")}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onClose}>{t("prac.close")}</Button>
          <Button variant="soft" onClick={restart}>
            {t("prac.again")}
          </Button>
        </div>
      </div>
    );
  }

  const answered = facts.length - new Set(state.queue).size;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setLast(isCorrectAnswer(answer, fact));
    setPhase("result");
  };
  const next = () => {
    setState((s) => answerRecall(s, last === true));
    setAnswer("");
    setLast(null);
    setPhase("ask");
  };

  const retry = state.missed.includes(currentIndex);

  return (
    <div className="space-y-4">
      <StudyProgress
        current={answered}
        total={facts.length}
        label={t(retry ? "prac.recall.progressRetry" : "prac.recall.progress", {
          n: answered,
          total: facts.length,
        })}
      />
      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4 text-center">
        <div className="w-full max-w-sm space-y-3">
          <p className="text-lg font-extrabold text-foreground">{fact.question}</p>
          {phase === "ask" ? (
            <form onSubmit={submit} className="space-y-3 text-left">
              <AuthField
                label={t("prac.recall.yourAnswer")}
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                autoComplete="off"
                autoFocus
                maxLength={60}
              />
              <Button type="submit" className="w-full" disabled={!answer.trim()}>
                {t("prac.check")}
              </Button>
            </form>
          ) : (
            <div className="animate-rise space-y-1.5">
              <p
                aria-live="polite"
                className={cn(
                  "font-display text-2xl font-extrabold",
                  last ? "text-primary" : "text-destructive",
                )}
              >
                {fact.answer}
              </p>
              <p className="text-sm font-bold text-foreground">
                {last ? t("prac.recall.hit") : t("prac.recall.miss")}
              </p>
            </div>
          )}
        </div>
      </div>
      {phase === "result" ? (
        <div className="flex justify-end">
          <Button onClick={next}>{t("prac.recall.continue")}</Button>
        </div>
      ) : null}
    </div>
  );
}
