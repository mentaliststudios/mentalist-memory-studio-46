import { Check } from "lucide-react";
import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface Choice<T extends string> {
  value: T;
  label: string;
  hint?: string;
  preview?: ReactNode;
}

interface Props<T extends string> {
  legend: string;
  value: T;
  choices: Choice<T>[];
  onChange: (value: T) => void;
  columns?: "2" | "3" | "5";
}

/** Big, tappable radio tiles. Real radio inputs keep arrow-key and screen-reader behaviour. */
export function ChoiceTiles<T extends string>({
  legend,
  value,
  choices,
  onChange,
  columns = "3",
}: Props<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-foreground">{legend}</legend>
      <div
        className={cn(
          "grid gap-3",
          columns === "3"
            ? "sm:grid-cols-3"
            : columns === "5"
              ? "grid-cols-2 sm:grid-cols-5"
              : "sm:grid-cols-2",
        )}
      >
        {choices.map((choice) => {
          const checked = choice.value === value;
          return (
            <label
              key={choice.value}
              className={cn(
                "relative flex cursor-pointer flex-col gap-2 rounded-2xl border-2 bg-card p-3 transition-colors",
                "has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/25",
                checked ? "border-primary" : "border-border hover:border-border-strong",
              )}
            >
              <input
                type="radio"
                name={name}
                value={choice.value}
                checked={checked}
                onChange={() => onChange(choice.value)}
                className="sr-only"
              />
              {choice.preview}
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-foreground">{choice.label}</span>
                {checked ? (
                  <span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                ) : null}
              </span>
              {choice.hint ? (
                <span className="text-xs text-muted-foreground">{choice.hint}</span>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
