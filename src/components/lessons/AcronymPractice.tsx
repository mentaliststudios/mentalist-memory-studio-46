import { Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AuthField } from "@/components/auth/AuthField";
import type { AcronymPractice as AcronymRound } from "@/config/lessons";
import { checkAcronym, firstLetters } from "@/lib/lessons/acronym";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

const chipStyle = {
  ok: "border-primary bg-primary text-primary-foreground",
  wrong: "border-destructive bg-destructive/15 text-destructive",
  pending: "border-border bg-card text-muted-foreground",
} as const;

/** "Try it now": build an acronym from the first letters of a list. */
export function AcronymPractice({
  practice,
  onResult,
}: {
  practice: AcronymRound;
  onResult?: (answer: string, complete: boolean) => void;
}) {
  const { t } = useI18n();
  const [answer, setAnswer] = useState("");
  const result = useMemo(
    () => checkAcronym(answer, practice.items, practice.ordered),
    [answer, practice.items, practice.ordered],
  );
  const letters = firstLetters(practice.items);

  useEffect(() => {
    onResult?.(answer, result.complete);
  }, [answer, result.complete, onResult]);

  return (
    <div className="space-y-4 rounded-2xl bg-surface-2 p-4">
      <p className="text-sm font-semibold text-foreground">{practice.prompt}</p>
      <ul className="flex flex-wrap gap-2" aria-label={t("prac.itemsAria")}>
        {practice.items.map((item, i) => (
          <li
            key={item}
            className="flex items-center gap-1.5 rounded-xl bg-card px-3 py-1.5 text-sm font-bold text-foreground"
          >
            <span
              className={cn(
                "grid size-6 place-items-center rounded-md border-2 text-xs font-extrabold transition-colors duration-200",
                chipStyle[result.states[i] ?? "pending"],
              )}
            >
              {letters[i]}
            </span>
            {item}
          </li>
        ))}
      </ul>
      <AuthField
        label={t("prac.yourAcronym")}
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
        placeholder={practice.placeholder}
        maxLength={40}
        autoComplete="off"
        autoCapitalize="characters"
        hint={practice.ordered ? t("prac.acrOrdered") : t("prac.acrFree")}
        error={result.extra > 0 ? t("prac.acrExtra") : undefined}
      />
      <p aria-live="polite" className="min-h-6 text-sm font-bold">
        {result.complete ? (
          <span className="animate-pop inline-flex items-center gap-1.5 text-primary">
            <Check className="size-4" aria-hidden="true" />
            {t("prac.worksUnpack")}
          </span>
        ) : null}
      </p>
    </div>
  );
}
