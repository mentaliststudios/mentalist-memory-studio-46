import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { LOGIC_QUESTIONS } from "@/config/reasoning";
import { useI18n } from "@/lib/i18n/preferences";
import {
  QUESTION_KINDS,
  buildTest,
  scoreTest,
  type Question,
  type TestScore,
} from "@/lib/reasoning/questions";
import {
  loadHistory,
  nextHistory,
  saveHistory,
  type ReasoningHistory,
} from "@/lib/reasoning/history";
import { cn } from "@/lib/utils";

type Phase = "intro" | "question" | "result";

/** A 12-question reasoning test. A fun practice test, not a clinical IQ assessment. */
export function ReasoningTest() {
  const { t, tt } = useI18n();
  const [phase, setPhase] = useState<Phase>("intro");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState<TestScore | null>(null);
  const [isBest, setIsBest] = useState(false);
  const [history, setHistory] = useState<ReasoningHistory | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Read the saved result after mount (it lives in this browser only).
  useEffect(() => setHistory(loadHistory()), []);
  useEffect(() => {
    if (phase !== "intro") heading.current?.focus();
  }, [index, phase]);

  const start = () => {
    setQuestions(buildTest());
    setAnswers([]);
    setPicked(null);
    setIndex(0);
    setScore(null);
    setPhase("question");
  };

  const question = questions[index];

  const advance = (choice: number | null) => {
    const nextAnswers = [...answers, choice];
    if (index + 1 < questions.length) {
      setAnswers(nextAnswers);
      setPicked(null);
      setIndex(index + 1);
      return;
    }
    const result = scoreTest(questions, nextAnswers);
    const previous = loadHistory();
    const updated = nextHistory(previous, result.percent);
    saveHistory(updated);
    setIsBest(previous !== null && result.percent > previous.best);
    setHistory(updated);
    setScore(result);
    setPhase("result");
  };

  if (phase === "intro") {
    return (
      <section className="panel animate-rise space-y-5 p-6">
        <h2 className="text-xl font-extrabold text-foreground">{t("iq.introTitle")}</h2>
        <ul className="grid gap-2 text-[15px] text-muted-foreground sm:grid-cols-3">
          {QUESTION_KINDS.map((kind) => (
            <li key={kind} className="rounded-xl bg-surface-2 px-4 py-3">
              <span className="font-bold text-foreground">{t(`iq.kind.${kind}`)}</span>
              <span className="block text-[13px]">{t(`iq.kindHint.${kind}`)}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">{t("iq.how")}</p>
        {history ? (
          <p className="text-sm font-semibold text-foreground">
            {t("iq.history", { best: history.best, last: history.last, count: history.attempts })}
          </p>
        ) : null}
        <Button onClick={start}>{history ? t("iq.again") : t("iq.start")}</Button>
        <p className="text-[13px] text-muted-foreground">{t("iq.note")}</p>
      </section>
    );
  }

  if (phase === "result" && score) {
    return (
      <section aria-live="polite" className="panel animate-rise space-y-6 p-6">
        <div>
          <p className="text-[13px] font-bold text-primary">{t("iq.resultLabel")}</p>
          <h2
            ref={heading}
            tabIndex={-1}
            className="text-4xl font-extrabold text-foreground outline-none"
          >
            {score.percent}%
          </h2>
          <p className="mt-1 text-lg font-bold text-foreground">{t(`iq.band.${score.band}`)}</p>
          <p className="text-sm text-muted-foreground">{t(`iq.bandText.${score.band}`)}</p>
          <p className="mt-2 text-sm font-semibold text-muted-foreground">
            {t("iq.correctOf", { correct: score.correct, total: score.total })}
            {isBest ? ` · ${t("iq.newBest")}` : ""}
          </p>
        </div>
        <ul className="space-y-3">
          {QUESTION_KINDS.map((kind) => {
            const part = score.byKind[kind];
            const ratio = part.total ? part.correct / part.total : 0;
            return (
              <li key={kind}>
                <div className="mb-1 flex justify-between text-sm font-bold text-foreground">
                  <span>{t(`iq.kind.${kind}`)}</span>
                  <span>
                    {part.correct}/{part.total}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  <div
                    className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                    style={{ transform: `scaleX(${ratio})` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <Button onClick={start}>
          <RotateCcw aria-hidden="true" />
          {t("iq.again")}
        </Button>
        <p className="text-[13px] text-muted-foreground">{t("iq.note")}</p>
      </section>
    );
  }

  if (!question) return null;
  const logic =
    question.kind === "logic" ? LOGIC_QUESTIONS.find((q) => q.id === question.logicId) : undefined;
  const isLast = index + 1 === questions.length;

  return (
    <section key={question.id} className="panel animate-rise space-y-5 p-6">
      <StudyProgress
        current={index}
        total={questions.length}
        label={t("iq.progress", { current: index + 1, total: questions.length })}
      />
      <p className="text-[13px] font-bold text-primary">{t(`iq.kind.${question.kind}`)}</p>
      <h2
        ref={heading}
        tabIndex={-1}
        className="text-xl font-extrabold text-foreground outline-none [overflow-wrap:anywhere]"
      >
        {logic
          ? tt(`iq.q${logic.id}`, logic.prompt)
          : t(question.kind === "numbers" ? "iq.ask.numbers" : "iq.ask.shapes")}
      </h2>
      {question.sequence ? (
        <div
          role="img"
          aria-label={`${question.sequence.join(", ")}, ?`}
          className="flex flex-wrap items-center gap-2"
        >
          {question.sequence.map((item, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="grid min-h-12 min-w-12 place-items-center rounded-xl bg-surface-2 px-3 text-2xl font-extrabold text-foreground"
            >
              {item}
            </span>
          ))}
          <span
            aria-hidden="true"
            className="grid min-h-12 min-w-12 place-items-center rounded-xl border-2 border-dashed border-primary px-3 text-2xl font-extrabold text-primary"
          >
            ?
          </span>
        </div>
      ) : null}
      <fieldset>
        <legend className="sr-only">{t("iq.options")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {question.options.map((option, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={picked === i}
              onClick={() => setPicked(i)}
              className={cn(
                "min-h-14 rounded-2xl border-2 bg-card px-4 py-3 text-left font-bold text-foreground transition-colors [overflow-wrap:anywhere]",
                "focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none",
                question.kind !== "logic" && "text-center text-2xl",
                picked === i
                  ? "border-primary bg-rose"
                  : "border-border hover:border-border-strong",
              )}
            >
              {logic ? tt(`iq.q${logic.id}.o${i}`, option) : option}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => advance(picked)} disabled={picked === null}>
          {isLast ? t("iq.finish") : t("iq.next")}
        </Button>
        <Button variant="ghost" onClick={() => advance(null)}>
          {t("iq.skip")}
        </Button>
      </div>
    </section>
  );
}
