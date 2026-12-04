import { useEffect, useState } from "react";

import type { SceneProps } from "@/components/lessons/PalaceScene";
import { cn } from "@/lib/utils";

const PLANETS = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];
const WORDS = ["My", "Very", "Educated", "Mother", "Just", "Served", "Us", "Nachos"];
const STEP_MS = 900;

/** The First-Letter lesson picture: ordered items, their initials, a sentence, and walking it back. */
export function FirstLetterScene({ stage, playing }: SceneProps) {
  const [lit, setLit] = useState(0);

  useEffect(() => {
    setLit(0);
  }, [stage]);

  useEffect(() => {
    if (stage !== 3 || !playing) return;
    const id = window.setInterval(
      () => setLit((i) => Math.min(i + 1, PLANETS.length - 1)),
      STEP_MS,
    );
    return () => window.clearInterval(id);
  }, [stage, playing]);

  const sentence = stage >= 2;
  const recalling = stage >= 3;

  return (
    <div
      className="relative flex h-full items-center justify-center overflow-hidden bg-hero p-4"
      aria-hidden="true"
    >
      <ol className="grid w-full max-w-sm grid-cols-2 gap-x-4 gap-y-1.5">
        {PLANETS.map((planet, i) => {
          const on = recalling && (stage >= 4 || i <= lit);
          return (
            <li
              key={planet}
              className={cn(
                "flex items-center gap-2 rounded-xl border-2 bg-card px-2.5 py-1.5 transition-[border-color,transform] duration-300",
                on ? "scale-[1.03] border-primary" : "border-border",
              )}
            >
              <span className="w-4 text-center text-[11px] font-extrabold text-muted-foreground">
                {i + 1}
              </span>
              <span className="text-sm font-bold text-foreground">
                <span
                  className={cn("transition-colors duration-300", stage >= 1 && "text-primary")}
                >
                  {planet.charAt(0)}
                </span>
                {planet.slice(1)}
              </span>
              <span
                className={cn(
                  "ml-auto text-xs font-extrabold text-primary transition-[opacity,transform] duration-300",
                  sentence ? "translate-x-0 opacity-100" : "translate-x-2 opacity-0",
                )}
                style={{ transitionDelay: sentence ? `${i * 90}ms` : "0ms" }}
              >
                {WORDS[i]}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
