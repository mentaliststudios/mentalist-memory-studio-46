import { useEffect, useState } from "react";

import type { SceneProps } from "@/components/lessons/PalaceScene";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

const CHAIN = [
  { label: "Australia", note: "the cue" },
  { label: "🦘", note: "the picture" },
  { label: "🥫 🐻", note: "can + bear" },
  { label: "Canberra", note: "the answer" },
];
const CHAIN_STEP_MS = 1300;
const PICTURE = ["🥫", "🦘", "🐻"];

/** The Visual Association lesson picture: a fact becomes a sound-alike, then a vivid image, then a chain. */
export function AssociationScene({ stage, playing }: SceneProps) {
  const { tt } = useI18n();
  const [lit, setLit] = useState(0);

  useEffect(() => {
    setLit(0);
  }, [stage]);

  useEffect(() => {
    if (stage !== 3 || !playing) return;
    const id = window.setInterval(
      () => setLit((i) => Math.min(i + 1, CHAIN.length - 1)),
      CHAIN_STEP_MS,
    );
    return () => window.clearInterval(id);
  }, [stage, playing]);

  return (
    <div
      className="relative flex h-full flex-col items-center justify-center gap-5 overflow-hidden bg-hero p-4"
      aria-hidden="true"
    >
      <div className="rounded-2xl border border-border bg-card px-6 py-3 text-center shadow-card">
        <p className="text-[11px] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">
          {tt("sc.capital", "Capital of Australia")}
        </p>
        <p className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
          <span className={cn("transition-colors duration-500", stage >= 1 && "text-primary")}>
            Can
          </span>
          berra
        </p>
      </div>

      <div className="flex h-24 items-center justify-center">
        {stage === 0 && (
          <p className="animate-rise text-center text-sm font-semibold text-muted-foreground">
            {tt("sc.hard", "Hard to picture… 🤔")}
          </p>
        )}
        {stage === 1 && (
          <div className="animate-rise flex items-center gap-2 text-lg font-extrabold">
            <span className="rounded-xl bg-accent px-3 py-1.5 text-accent-foreground">can</span>
            <span className="text-muted-foreground">+</span>
            <span className="rounded-xl bg-accent px-3 py-1.5 text-accent-foreground">bear</span>
          </div>
        )}
        {stage === 2 && (
          <div className="flex items-center gap-3 text-5xl">
            {PICTURE.map((emoji, i) => (
              <span
                key={emoji}
                className="animate-pop drop-shadow-[0_0_14px_rgba(255,30,50,0.45)]"
                style={{ animationDelay: `${i * 220}ms` }}
              >
                {emoji}
              </span>
            ))}
          </div>
        )}
        {stage >= 3 && (
          <ol className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2">
            {CHAIN.map((node, i) => {
              const on = stage >= 4 || i <= lit;
              return (
                <li key={node.label} className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "flex flex-col items-center rounded-xl border-2 px-2.5 py-1.5 transition-[opacity,transform,border-color] duration-300 ease-out",
                      on
                        ? "scale-100 border-primary opacity-100"
                        : "scale-95 border-border opacity-40",
                    )}
                  >
                    <span className="text-base font-extrabold text-foreground">
                      {i === 0 ? tt("sc.australia", node.label) : node.label}
                    </span>
                    <span className="text-[10px] font-semibold text-muted-foreground">
                      {tt(`sc.chain.${i}`, node.note)}
                    </span>
                  </span>
                  {i < CHAIN.length - 1 && <span className="text-primary">→</span>}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
