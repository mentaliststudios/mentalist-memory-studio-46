import { useEffect, useState } from "react";

import type { SceneProps } from "@/components/lessons/PalaceScene";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

const ANSWER = "Canberra";
const TYPE_STEP_MS = 140;
const RATINGS = ["again", "hard", "good", "easy"] as const;
const GAPS = ["10 min", "1 day", "3 days", "a week+"];

/** The Active Recall lesson picture: reread vs recall, a flashcard, honest rating, growing gaps. */
export function RecallScene({ stage, playing }: SceneProps) {
  const { t, tt } = useI18n();
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    setTyped(0);
  }, [stage]);

  useEffect(() => {
    if (stage !== 1 || !playing) return;
    const id = window.setInterval(
      () => setTyped((n) => Math.min(n + 1, ANSWER.length)),
      TYPE_STEP_MS,
    );
    return () => window.clearInterval(id);
  }, [stage, playing]);

  // When paused or stepped manually, show the finished state instead of a half-typed word.
  const typedText = playing ? ANSWER.slice(0, typed) : ANSWER;

  return (
    <div
      className="relative flex h-full flex-col items-center justify-center gap-4 overflow-hidden bg-hero p-4"
      aria-hidden="true"
    >
      {stage === 0 && (
        <div className="animate-rise grid w-full max-w-sm grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl border border-border bg-card p-4 opacity-70">
            <p className="text-2xl">📖</p>
            <p className="mt-1 text-sm font-extrabold text-foreground">Rereading</p>
            <p className="text-xs text-muted-foreground">Feels easy. Fades fast.</p>
          </div>
          <div className="rounded-2xl border-2 border-primary bg-card p-4 shadow-glow">
            <p className="text-2xl">🧠</p>
            <p className="mt-1 text-sm font-extrabold text-foreground">Recalling</p>
            <p className="text-xs text-muted-foreground">Feels hard. Sticks.</p>
          </div>
        </div>
      )}

      {stage >= 1 && stage <= 2 && (
        <div className="animate-rise w-full max-w-xs rounded-2xl border border-border bg-card p-5 text-center shadow-card">
          <p className="text-[11px] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">
            {tt("sc.question", "Question")}
          </p>
          <p className="mt-1 text-lg font-extrabold text-foreground">
            {tt("sc.capitalQ", "Capital of Australia?")}
          </p>
          <div className="relative mt-4 h-12">
            <p
              className={cn(
                "absolute inset-0 grid place-items-center rounded-xl border-2 border-dashed border-border text-base font-bold text-foreground transition-opacity duration-300",
                stage === 1 ? "opacity-100" : "opacity-0",
              )}
            >
              {typedText || tt("sc.yourAnswer", "Your answer…")}
            </p>
            <p
              className={cn(
                "absolute inset-0 grid place-items-center rounded-xl bg-accent text-lg font-extrabold text-accent-foreground transition-[opacity,transform] duration-300",
                stage === 2 ? "scale-100 opacity-100" : "scale-95 opacity-0",
              )}
            >
              {ANSWER}
            </p>
          </div>
          <div
            className={cn(
              "mt-3 flex justify-center gap-1.5 transition-opacity duration-300",
              stage === 2 ? "opacity-100" : "opacity-0",
            )}
          >
            {RATINGS.map((rating) => (
              <span
                key={rating}
                className={cn(
                  "rounded-lg px-2 py-1 text-[11px] font-bold",
                  rating === "good"
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface-2 text-muted-foreground",
                )}
              >
                {t(`mw.r.${rating}`)}
              </span>
            ))}
          </div>
        </div>
      )}

      {stage >= 3 && (
        <div className="animate-rise w-full max-w-sm text-center">
          <p className="mb-3 text-xs font-extrabold tracking-[0.14em] text-muted-foreground uppercase">
            {tt("sc.next", "Next review comes back later each time")}
          </p>
          <ol className="flex items-center justify-center gap-1.5">
            {GAPS.map((gap, i) => (
              <li key={gap} className="flex items-center gap-1.5">
                <span
                  className="animate-pop rounded-xl border-2 border-primary bg-card px-2.5 py-2 text-xs font-extrabold text-foreground"
                  style={{ animationDelay: `${i * 180}ms` }}
                >
                  {tt(`sc.gap.${i}`, gap)}
                </span>
                {i < GAPS.length - 1 && <span className="text-primary">→</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
