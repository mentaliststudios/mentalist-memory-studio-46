import { useEffect, useState } from "react";

import type { SceneProps } from "@/components/lessons/PalaceScene";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

const TILES = [
  { letter: "E", word: "Every" },
  { letter: "G", word: "Good" },
  { letter: "B", word: "Boy" },
  { letter: "D", word: "Does" },
  { letter: "F", word: "Fine" },
];
const FORMS = ["Phrase", "Rhyme", "Story"];
const FORM_STEP_MS = 1400;

/** The Mnemonics lesson picture: bare letters become a phrase, in a few forms, then get rehearsed. */
export function MnemonicsScene({ stage, playing }: SceneProps) {
  const { tt } = useI18n();
  const [form, setForm] = useState(0);

  useEffect(() => {
    setForm(0);
  }, [stage]);

  useEffect(() => {
    if (stage !== 1 || !playing) return;
    const id = window.setInterval(() => setForm((i) => (i + 1) % FORMS.length), FORM_STEP_MS);
    return () => window.clearInterval(id);
  }, [stage, playing]);

  const wordsShown = stage >= 1;

  return (
    <div
      className="relative flex h-full flex-col items-center justify-center gap-5 overflow-hidden bg-hero p-4"
      aria-hidden="true"
    >
      <p className="text-[11px] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">
        {tt("sc.notes", "Notes on the staff lines")}
      </p>
      <ol className="flex items-start justify-center gap-2">
        {TILES.map((tile, i) => (
          <li key={tile.letter} className="flex flex-col items-center gap-2">
            <span
              className={cn(
                "grid size-12 place-items-center rounded-xl border-2 font-display text-xl font-extrabold transition-colors duration-300",
                wordsShown
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground",
              )}
            >
              {tile.letter}
            </span>
            <span
              className={cn(
                "text-xs font-extrabold text-foreground transition-[opacity,transform] duration-300 ease-out",
                wordsShown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
              )}
              style={{ transitionDelay: wordsShown ? `${i * 120}ms` : "0ms" }}
            >
              {tile.word}
            </span>
          </li>
        ))}
      </ol>

      <div className="flex h-10 items-center justify-center">
        {stage === 0 && (
          <p className="animate-rise text-sm font-semibold text-muted-foreground">
            {tt("sc.loose", "Five loose letters. Easy to mix up.")}
          </p>
        )}
        {stage === 1 && (
          <ul className="flex gap-2">
            {FORMS.map((name, i) => (
              <li
                key={name}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-sm font-extrabold transition-[background-color,transform] duration-300",
                  i === (playing ? form : 0)
                    ? "scale-105 bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground",
                )}
              >
                {tt(`sc.form.${i}`, name)}
              </li>
            ))}
          </ul>
        )}
        {stage === 2 && (
          <p className="animate-rise text-sm font-bold text-foreground">
            {tt("sc.yours", "Yours beats borrowed:")} “Every Gorilla Barks During Fireworks” 🦍
          </p>
        )}
        {stage >= 3 && (
          <p className="animate-rise text-sm font-bold text-foreground">
            {tt("sc.sayTest", "🗣️ Say it aloud → 📅 test it tomorrow")}
          </p>
        )}
      </div>
    </div>
  );
}
