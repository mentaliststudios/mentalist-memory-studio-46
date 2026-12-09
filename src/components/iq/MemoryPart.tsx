import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { useI18n } from "@/lib/i18n/preferences";
import {
  DIGIT_GAP_MS,
  DIGIT_SHOW_MS,
  checkDigits,
  makeDigitItems,
  type DigitItem,
} from "@/lib/iq/memory";

type Phase = "ready" | "show" | "answer";

/** Digits appear one at a time. After they are gone, type them back the way the instruction says. */
export function MemoryPart({
  onDone,
}: {
  onDone: (results: { weight: number; correct: boolean }[]) => void;
}) {
  const { t } = useI18n();
  const [items] = useState<DigitItem[]>(() => makeDigitItems(Math.random));
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [shown, setShown] = useState<number | null>(null);
  const [value, setValue] = useState("");
  const [results, setResults] = useState<{ weight: number; correct: boolean }[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const item = items[index];

  useEffect(() => {
    if (phase !== "show") return;
    const timers: number[] = [];
    const step = DIGIT_SHOW_MS + DIGIT_GAP_MS;
    item.digits.forEach((digit, i) => {
      timers.push(window.setTimeout(() => setShown(digit), i * step));
      timers.push(window.setTimeout(() => setShown(null), i * step + DIGIT_SHOW_MS));
    });
    timers.push(window.setTimeout(() => setPhase("answer"), item.digits.length * step));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [phase, item]);

  useEffect(() => {
    if (phase === "answer") input.current?.focus();
    if (phase === "ready") heading.current?.focus();
  }, [phase, index]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = [...results, { weight: item.weight, correct: checkDigits(item, value) }];
    if (index + 1 >= items.length) {
      onDone(next);
      return;
    }
    setResults(next);
    setValue("");
    setIndex(index + 1);
    setPhase("ready");
  };

  return (
    <section className="panel animate-rise space-y-5 p-6">
      <StudyProgress
        current={index}
        total={items.length}
        label={t("iq.m.seq", { current: index + 1, total: items.length })}
      />
      <h2
        ref={heading}
        tabIndex={-1}
        className="text-xl font-extrabold text-foreground outline-none"
      >
        {t(`iq.m.${item.mode}`)}
      </h2>

      {phase === "ready" ? (
        <Button onClick={() => setPhase("show")}>{t("iq.m.start")}</Button>
      ) : null}

      {phase === "show" ? (
        <div
          aria-live="assertive"
          className="grid h-32 place-items-center rounded-2xl bg-surface-2"
        >
          <span className="sr-only">{t("iq.m.watch")}</span>
          <span className="text-6xl font-extrabold text-foreground">{shown ?? ""}</span>
        </div>
      ) : null}

      {phase === "answer" ? (
        <form onSubmit={submit} className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-bold text-foreground">{t("iq.m.answer")}</span>
            <input
              ref={input}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              inputMode="numeric"
              autoComplete="off"
              maxLength={12}
              className="h-14 w-full max-w-60 rounded-xl border-2 border-border bg-card px-4 text-2xl font-extrabold tracking-widest text-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 focus-visible:outline-none"
            />
          </label>
          <Button type="submit">
            {index + 1 >= items.length ? t("iq.finishPart") : t("iq.m.submit")}
          </Button>
        </form>
      ) : null}
    </section>
  );
}
