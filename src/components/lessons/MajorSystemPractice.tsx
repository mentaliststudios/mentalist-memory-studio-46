import { Check, X } from "lucide-react";
import { useMemo, useState } from "react";

import { useReportFinish, type PracticeResult } from "@/components/lessons/useReportFinish";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { majorSystemText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { buildQuiz } from "@/lib/lessons/majorSystem";
import { cn } from "@/lib/utils";

/** A short quiz on the Major System: sounds for digits, numbers for words, words for numbers. */
export function MajorSystemPractice({
  onClose,
  onFinished,
}: {
  onClose: () => void;
  onFinished?: (result: PracticeResult) => void;
}) {
  const { t, tt } = useI18n();
  const quiz = useMemo(() => {
    const { sounds, words } = majorSystemText(tt);
    return buildQuiz({
      sounds,
      words,
      prompts: {
        sound: (digit) => t("prac.ms.soundPrompt", { digit }),
        number: (word) => t("prac.ms.numberPrompt", { word }),
        word: (digits) => t("prac.ms.wordPrompt", { digits }),
      },
    });
  }, [t, tt]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);

  const question = quiz[index];
  useReportFinish(!question, () => onFinished?.({ total: quiz.length, correct: score }));

  if (!question) {
    return (
      <div className="animate-rise space-y-4">
        <p className="text-lg font-extrabold text-foreground">
          {t("prac.ms.score", { score, total: quiz.length })}
        </p>
        <p className="text-sm text-muted-foreground">{t("prac.ms.tip")}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onClose}>{t("prac.close")}</Button>
          <Button
            variant="soft"
            onClick={() => {
              setIndex(0);
              setScore(0);
              setPicked(null);
              setRound((r) => r + 1);
            }}
          >
            {t("prac.again")}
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
        label={t("prac.ms.question", { n: index + 1, total: quiz.length })}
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
          ? `${t(picked === question.answer ? "prac.ms.correct" : "prac.ms.wrong")} ${question.explain}`
          : ""}
      </p>
      {answered ? (
        <div className="flex justify-end">
          <Button onClick={next}>
            {index === quiz.length - 1 ? t("prac.seeResults") : t("prac.next")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
