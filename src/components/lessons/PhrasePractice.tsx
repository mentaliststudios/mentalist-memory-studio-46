import { Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AuthField } from "@/components/auth/AuthField";
import type { PhrasePractice as PhrasePracticeData } from "@/config/lessons";
import { checkPhrase } from "@/lib/lessons/phrase";
import { cn } from "@/lib/utils";

const chipStyle = {
  ok: "border-primary bg-primary text-primary-foreground",
  wrong: "border-destructive bg-destructive/15 text-destructive",
  pending: "border-border bg-card text-muted-foreground",
} as const;

/** "Try it now": write a phrase whose words start with the given letters. */
export function PhrasePractice({
  practice,
  onResult,
}: {
  practice: PhrasePracticeData;
  onResult?: (phrase: string, complete: boolean) => void;
}) {
  const [phrase, setPhrase] = useState("");
  const result = useMemo(() => checkPhrase(phrase, practice.letters), [phrase, practice.letters]);
  const typed = phrase.trim().length > 0;

  useEffect(() => {
    onResult?.(phrase, result.complete);
  }, [phrase, result.complete, onResult]);

  return (
    <div className="space-y-4 rounded-2xl bg-surface-2 p-4">
      <p className="text-sm font-semibold text-foreground">{practice.prompt}</p>
      <ul className="flex flex-wrap gap-2" aria-label="Letters to use, in order">
        {practice.letters.map((letter, i) => (
          <li
            key={i}
            className={cn(
              "grid size-10 place-items-center rounded-xl border-2 font-display text-lg font-extrabold transition-colors duration-200",
              chipStyle[result.states[i] ?? "pending"],
            )}
          >
            {letter}
          </li>
        ))}
      </ul>
      <AuthField
        label="Your phrase"
        value={phrase}
        onChange={(event) => setPhrase(event.target.value)}
        placeholder={practice.placeholder}
        maxLength={120}
        autoComplete="off"
        hint="One word per letter, in order. Make it vivid or funny."
        error={
          result.extraWords > 0
            ? `Use exactly ${practice.letters.length} words (${result.extraWords} too many).`
            : undefined
        }
      />
      <p aria-live="polite" className="min-h-6 text-sm font-bold">
        {result.complete ? (
          <span className="animate-pop inline-flex items-center gap-1.5 text-primary">
            <Check className="size-4" aria-hidden="true" />
            It works. Say it out loud three times, then try it again tomorrow.
          </span>
        ) : typed && result.states.includes("wrong") ? (
          <span className="text-muted-foreground">
            Check the red letters: the word must start with it.
          </span>
        ) : null}
      </p>
    </div>
  );
}
