import { useEffect, useRef, useState } from "react";

import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import { CALC_QUESTIONS, buildCalc, isCorrect, type CalcQuestion } from "@/lib/skills/calc";
import type { SkillLevel } from "@/lib/skills/observation";

/** Ten mental calculations. Type the answer and press Enter. */
export function CalcGame({
  level,
  onFinish,
}: {
  level: SkillLevel;
  onFinish: (result: { correct: number; total: number; seconds: number }) => void;
}) {
  const { t } = useI18n();
  const [questions] = useState<CalcQuestion[]>(() => buildCalc(level));
  const [startedAt] = useState(() => Date.now());
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState("");
  const [correct, setCorrect] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => input.current?.focus(), [index]);

  const question = questions[index];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const right = isCorrect(question, value) ? 1 : 0;
    const total = correct + right;
    if (index + 1 >= CALC_QUESTIONS) {
      onFinish({
        correct: total,
        total: CALC_QUESTIONS,
        seconds: Math.round((Date.now() - startedAt) / 1000),
      });
      return;
    }
    setCorrect(total);
    setValue("");
    setIndex(index + 1);
  };

  return (
    <section className="panel animate-rise space-y-5 p-6">
      <StudyProgress
        current={index}
        total={CALC_QUESTIONS}
        label={t("sk.calc.question", { current: index + 1, total: CALC_QUESTIONS })}
      />
      <form onSubmit={submit} className="space-y-4">
        <p className="text-4xl font-extrabold text-foreground" aria-live="polite">
          {question.text} = ?
        </p>
        <label className="block space-y-2">
          <span className="text-sm font-bold text-foreground">{t("sk.calc.answer")}</span>
          <input
            ref={input}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            inputMode="numeric"
            autoComplete="off"
            maxLength={8}
            className="h-14 w-full max-w-48 rounded-xl border-2 border-border bg-card px-4 text-2xl font-extrabold text-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 focus-visible:outline-none"
          />
        </label>
        <Button type="submit">{index + 1 >= CALC_QUESTIONS ? t("sk.finish") : t("sk.next")}</Button>
      </form>
    </section>
  );
}
