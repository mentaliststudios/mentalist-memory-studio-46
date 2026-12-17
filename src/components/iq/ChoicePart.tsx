import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { GlyphSvg, GridSvg, MatrixView } from "@/components/iq/Figures";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { VERBAL_QUESTIONS } from "@/config/reasoning";
import { useI18n } from "@/lib/i18n/preferences";
import type { ChoiceItem } from "@/lib/iq/types";
import { cn } from "@/lib/utils";

const quantParams = (params: number[]) =>
  Object.fromEntries(params.map((p, i) => ["abcde"[i], p])) as Record<string, number>;

/** Multiple-choice items, one at a time. Choosing does not move on by itself: you press Next. */
export function ChoicePart({
  items,
  onDone,
}: {
  items: ChoiceItem[];
  onDone: (answers: (number | null)[]) => void;
}) {
  const { t, tt } = useI18n();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const item = items[index];

  useEffect(() => heading.current?.focus(), [index]);

  const advance = (choice: number | null) => {
    const next = [...answers, choice];
    if (index + 1 < items.length) {
      setAnswers(next);
      setPicked(null);
      setIndex(index + 1);
    } else {
      onDone(next);
    }
  };

  const verbal =
    item.stem.kind === "verbal" ? VERBAL_QUESTIONS.find((q) => q.id === item.stem.id) : undefined;
  const prompt =
    item.stem.kind === "series"
      ? t("iq.ask.series")
      : item.stem.kind === "matrix"
        ? t("iq.ask.matrix")
        : item.stem.kind === "shape"
          ? t("iq.ask.shape")
          : item.stem.kind === "recall"
            ? t("iq.ask.recall")
            : item.stem.kind === "quant"
              ? t(`iq.qt.${item.stem.template}` as "iq.qt.1", quantParams(item.stem.params))
              : tt(`iq.q${item.stem.id}`, verbal?.prompt ?? "");
  const visualOptions = item.options[0].kind !== "text";
  const numericOptions =
    item.stem.kind === "series" || item.stem.kind === "recall" || item.stem.kind === "quant";

  return (
    <section key={item.id} className="panel animate-rise space-y-5 p-6">
      <StudyProgress
        current={index}
        total={items.length}
        label={t("iq.progress", { current: index + 1, total: items.length })}
      />
      <h2
        ref={heading}
        tabIndex={-1}
        className="text-xl font-extrabold text-foreground outline-none [overflow-wrap:anywhere]"
      >
        {prompt}
      </h2>

      {item.stem.kind === "series" ? (
        <div
          role="img"
          aria-label={`${item.stem.terms.join(", ")}, ?`}
          className="flex flex-wrap items-center gap-2"
        >
          {item.stem.terms.map((term, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="grid min-h-12 min-w-12 place-items-center rounded-xl bg-surface-2 px-3 text-2xl font-extrabold text-foreground"
            >
              {term}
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
      {item.stem.kind === "recall" ? (
        <p
          role="img"
          aria-label={t("iq.ask.recall")}
          className="grid size-20 place-items-center rounded-2xl bg-surface-2 text-5xl font-extrabold text-primary"
        >
          {item.stem.symbol}
        </p>
      ) : null}
      {item.stem.kind === "matrix" ? <MatrixView cells={item.stem.cells} /> : null}
      {item.stem.kind === "shape" ? (
        <div
          role="img"
          aria-label={t("iq.visual")}
          className="mx-auto size-28 rounded-xl bg-surface-2 p-3 text-foreground"
        >
          <GridSvg grid={item.stem.grid} />
        </div>
      ) : null}

      <fieldset>
        <legend className="sr-only">{t("iq.options")}</legend>
        <div
          className={cn(
            "grid gap-3",
            visualOptions || numericOptions ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-2",
          )}
        >
          {item.options.map((option, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={picked === i}
              aria-label={option.kind === "text" ? undefined : t("iq.optionN", { n: i + 1 })}
              onClick={() => setPicked(i)}
              className={cn(
                "min-h-14 rounded-2xl border-2 bg-card px-4 py-3 font-bold text-foreground transition-colors [overflow-wrap:anywhere]",
                "focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none",
                option.kind === "text" && !numericOptions ? "text-left" : "text-center text-2xl",
                picked === i
                  ? "border-primary bg-rose"
                  : "border-border hover:border-border-strong",
              )}
            >
              {option.kind === "text" ? (
                item.stem.kind === "verbal" ? (
                  tt(`iq.q${item.stem.id}.o${i}`, option.text)
                ) : (
                  option.text
                )
              ) : option.kind === "glyph" ? (
                <span className="mx-auto block size-16">
                  <GlyphSvg glyph={option.glyph} />
                </span>
              ) : (
                <span className="mx-auto block size-20">
                  <GridSvg grid={option.grid} />
                </span>
              )}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => advance(picked)} disabled={picked === null}>
          {index + 1 === items.length ? t("iq.finishPart") : t("iq.next")}
        </Button>
        <Button variant="ghost" onClick={() => advance(null)}>
          {t("iq.skip")}
        </Button>
      </div>
    </section>
  );
}
