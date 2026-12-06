import { useEffect, useState } from "react";

import type { SceneProps } from "@/components/lessons/PalaceScene";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

const GROUPS = [
  { digits: "415", label: "Area code" },
  { digits: "555", label: "Prefix" },
  { digits: "0199", label: "Line" },
];
const STEP_MS = 1200;

/** The Chunking lesson picture: ten loose digits regroup into three chunks, then get recalled. */
export function ChunkingScene({ stage, playing }: SceneProps) {
  const { tt } = useI18n();
  const [lit, setLit] = useState(0);

  useEffect(() => {
    setLit(0);
  }, [stage]);

  useEffect(() => {
    if (stage !== 3 || !playing) return;
    const id = window.setInterval(() => setLit((i) => Math.min(i + 1, GROUPS.length - 1)), STEP_MS);
    return () => window.clearInterval(id);
  }, [stage, playing]);

  const grouped = stage >= 1;
  let offset = 0;

  return (
    <div
      className="relative flex h-full flex-col items-center justify-center gap-4 overflow-hidden bg-hero p-4"
      aria-hidden="true"
    >
      <div className="flex">
        {GROUPS.map((group, g) => {
          const start = offset;
          offset += group.digits.length;
          const on = stage >= 3 && (stage >= 4 || g <= lit);
          return (
            <div
              key={group.digits}
              className="flex flex-col items-center gap-2 transition-transform duration-500 ease-out"
              style={{ transform: grouped ? `translateX(${(g - 1) * 14}px)` : "none" }}
            >
              <div className="flex">
                {[...group.digits].map((digit, i) => (
                  <span
                    key={start + i}
                    className={cn(
                      "m-0.5 grid h-10 w-7 place-items-center rounded-lg border-2 font-display text-lg font-extrabold transition-colors duration-300 sm:w-8",
                      on
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground",
                    )}
                  >
                    {digit}
                  </span>
                ))}
              </div>
              <span
                className={cn(
                  "text-[11px] font-extrabold text-muted-foreground transition-opacity duration-300",
                  stage >= 2 ? "opacity-100" : "opacity-0",
                )}
              >
                {tt(`sc.grp.${g}`, group.label)}
              </span>
            </div>
          );
        })}
      </div>
      <p className="animate-rise text-sm font-semibold text-muted-foreground" key={stage}>
        {stage === 0 && tt("sc.ch.0", "Ten separate digits. That is a lot to hold.")}
        {stage === 1 && tt("sc.ch.1", "Three chunks. Much easier.")}
        {stage === 2 && tt("sc.ch.2", "Look for groups you already know.")}
        {stage >= 3 && tt("sc.ch.3", "Recall one chunk at a time.")}
      </p>
    </div>
  );
}
