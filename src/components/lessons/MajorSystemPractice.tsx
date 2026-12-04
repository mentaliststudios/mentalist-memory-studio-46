import { Check, X } from "lucide-react";
import { useMemo, useState } from "react";

import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { buildQuiz } from "@/lib/lessons/majorSystem";
import { cn } from "@/lib/utils";

/** A short quiz on the Major System: sounds for digits, numbers for words, words for numbers. */
export function MajorSystemPractice({ onClose }: { onClose: () => void }) {
  const quiz = useMemo(() => buildQuiz(), []);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);

  const question = quiz[index];

  if (!question) {
    return (
      <div className="animate-rise space-y-4">
        <p className="text-lg font-extrabold text-foreground">
          {score} of {quiz.length} correct.
        </p>
        <p className="text-sm text-muted-foreground">
          Keep the table nearby: 0 S · 1 T · 2 N · 3 M · 4 R · 5 L · 6 J · 7 K · 8 F · 9 P. A few
          rounds and it becomes automatic.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onClose}>Done</Button>
          <Button
            variant="soft"
            onClick={() => {
              setIndex(0);
              setScore(0);
              setPicked(null);
              setRound((r) => r + 1);
            }}
          >
            Practice again
          </Button>
        </div>
      </div>
    );
  }

  const answered = picked !== null;
  const choose = (option: string) => {
    if (answered) return;
    setPicked(option);
    if (option === question.answer) setScore((s) => s + 1);
  };
  const next = () => {
    setPicked(null);
    setIndex((i) => i + 1);
  };

  return (
    <div className="space-y-4" key={round}>
      <StudyProgress
        current={index + 1}
        total={quiz.length}
        label={`Question ${index + 1} of ${quiz.length}`}
      />
      <p className="text-lg font-extrabold text-foreground">{question.prompt}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {question.options.map((option) => {
          const right = answered && option === question.answer;
          const wrong = answered && option === picked && option !== question.answer;
          return (
            <li key={option}>
              <button
                type="button"
                onClick={() => choose(option)}
                disabled={answered}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border-2 bg-card px-4 py-3 text-left font-bold text-foreground transition-[border-color,transform,background-color] duration-200 enabled:hover:border-border-strong enabled:active:scale-[0.98]",
                  right && "border-primary bg-accent",
                  wrong && "border-destructive bg-destructive/10",
                  !right && !wrong && "border-border",
                )}
              >
                {option}
                {right ? <Check className="size-4 text-primary" aria-hidden="true" /> : null}
                {wrong ? <X className="size-4 text-destructive" aria-hidden="true" /> : null}
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="min-h-6 text-sm font-semibold text-muted-foreground">
        {answered
          ? `${picked === question.answer ? "Correct. " : "Not quite. "}${question.explain}`
          : ""}
      </p>
      {answered ? (
        <div className="flex justify-end">
          <Button onClick={next}>{index === quiz.length - 1 ? "See results" : "Next"}</Button>
        </div>
      ) : null}
    </div>
  );
}
