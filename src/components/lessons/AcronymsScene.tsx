import { useEffect, useState } from "react";

import type { SceneProps } from "@/components/lessons/PalaceScene";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

const ITEMS = ["Huron", "Ontario", "Michigan", "Erie", "Superior"];
const STEP_MS = 1100;

/** The Acronyms lesson picture: a list, its first letters, one word, then unpacking it again. */
export function AcronymsScene({ stage, playing }: SceneProps) {
  const { tt } = useI18n();
  const [lit, setLit] = useState(0);

  useEffect(() => {
    setLit(0);
  }, [stage]);

  useEffect(() => {
    if (stage !== 3 || !playing) return;
    const id = window.setInterval(() => setLit((i) => Math.min(i + 1, ITEMS.length - 1)), STEP_MS);
    return () => window.clearInterval(id);
  }, [stage, playing]);

  const initialsShown = stage >= 1;
  const wordShown = stage >= 2;
  const recalling = stage >= 3;

  return (
    <div
      className="relative flex h-full flex-col items-center justify-center gap-4 overflow-hidden bg-hero p-4"
      aria-hidden="true"
    >
      <p className="text-[11px] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">
        {tt("sc.lakes", "The Great Lakes")}
      </p>
      <ol className="flex flex-wrap justify-center gap-2">
        {ITEMS.map((item, i) => {
          const on = recalling && (stage >= 4 || i <= lit);
          return (
            <li
              key={item}
              className={cn(
                "rounded-xl border-2 bg-card px-3 py-1.5 text-sm font-bold text-foreground transition-[border-color,transform] duration-300",
                on ? "scale-105 border-primary" : "border-border",
              )}
            >
              <span
                className={cn(
                  "font-display font-extrabold transition-colors duration-300",
                  initialsShown ? "text-primary" : "text-foreground",
                )}
              >
                {item.charAt(0)}
              </span>
              {item.slice(1)}
            </li>
          );
        })}
      </ol>
      <div className="flex h-16 items-center">
        {wordShown ? (
          <p className="animate-pop font-display text-5xl font-extrabold tracking-[0.18em] text-primary drop-shadow-[0_0_14px_rgba(255,30,50,0.45)]">
            HOMES
          </p>
        ) : (
          <p className="animate-rise text-sm font-semibold text-muted-foreground">
            {initialsShown
              ? tt("sc.fiveLetters", "Five first letters…")
              : tt("sc.fiveNames", "Five names to hold in your head")}
          </p>
        )}
      </div>
    </div>
  );
}
