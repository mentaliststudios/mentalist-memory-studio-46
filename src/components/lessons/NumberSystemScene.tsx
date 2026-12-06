import { useEffect, useState } from "react";

import type { SceneProps } from "@/components/lessons/PalaceScene";
import { DIGIT_SOUNDS } from "@/lib/lessons/majorSystem";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

const PAIRS = [
  { number: "32", sounds: "M · N", word: "moon", icon: "🌙" },
  { number: "14", sounds: "D · R", word: "door", icon: "🚪" },
  { number: "79", sounds: "K · P", word: "cap", icon: "🧢" },
];
const STEP_MS = 1200;

/** The Number Systems lesson picture: digits become sounds, sounds become pictures, pictures form a chain. */
export function NumberSystemScene({ stage, playing }: SceneProps) {
  const { tt } = useI18n();
  const [lit, setLit] = useState(0);

  useEffect(() => {
    setLit(0);
  }, [stage]);

  useEffect(() => {
    if (stage !== 3 || !playing) return;
    const id = window.setInterval(() => setLit((i) => Math.min(i + 1, PAIRS.length - 1)), STEP_MS);
    return () => window.clearInterval(id);
  }, [stage, playing]);

  return (
    <div
      className="relative flex h-full flex-col items-center justify-center gap-4 overflow-hidden bg-hero p-4"
      aria-hidden="true"
    >
      {stage === 0 && (
        <div className="animate-rise text-center">
          <p className="font-display text-6xl font-extrabold text-foreground">32</p>
          <p className="mt-2 text-sm font-semibold text-muted-foreground">
            {tt("sc.noPicture", "No picture. Nothing to hold on to.")}
          </p>
        </div>
      )}
      {stage === 1 && (
        <ul className="animate-rise grid grid-cols-5 gap-1.5">
          {Object.entries(DIGIT_SOUNDS).map(([digit, sounds]) => (
            <li
              key={digit}
              className={cn(
                "rounded-lg border-2 bg-card px-1.5 py-1 text-center",
                digit === "3" || digit === "2" ? "border-primary" : "border-border",
              )}
            >
              <span className="block font-display text-lg font-extrabold text-primary">
                {digit}
              </span>
              <span className="block text-[10px] font-bold text-foreground">{sounds}</span>
            </li>
          ))}
        </ul>
      )}
      {stage === 2 && (
        <div className="animate-rise flex items-center gap-3 text-center">
          <span className="font-display text-4xl font-extrabold text-foreground">32</span>
          <span className="text-primary">→</span>
          <span className="font-display text-3xl font-extrabold text-primary">M · N</span>
          <span className="text-primary">→</span>
          <span className="font-display text-3xl font-extrabold text-foreground">MooN</span>
          <span className="text-4xl drop-shadow-[0_0_14px_rgba(255,30,50,0.45)]">🌙</span>
        </div>
      )}
      {stage >= 3 && (
        <ol className="flex items-center gap-3">
          {PAIRS.map((pair, i) => {
            const on = stage >= 4 || i <= lit;
            return (
              <li
                key={pair.number}
                className={cn(
                  "flex w-24 flex-col items-center rounded-2xl border-2 bg-card px-2 py-3 transition-[opacity,transform,border-color] duration-300",
                  on ? "scale-100 border-primary opacity-100" : "scale-95 border-border opacity-40",
                )}
              >
                <span className="text-3xl">{pair.icon}</span>
                <span className="mt-1 text-sm font-extrabold text-foreground">{pair.word}</span>
                <span className="text-xs font-bold text-primary">{pair.number}</span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
