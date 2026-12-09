import { useEffect, useRef } from "react";

import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

interface WalkTrailProps {
  names: string[];
  current: number;
  onSelect: (index: number) => void;
}

/**
 * The path through the palace: one numbered dot per stop, joined by a line that fills as you
 * walk. Tap any dot to jump there. Long routes scroll sideways and keep the current dot in view.
 */
export function WalkTrail({ names, current, onSelect }: WalkTrailProps) {
  const { t } = useI18n();
  const dots = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    dots.current[current]?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: reduce ? "auto" : "smooth",
    });
  }, [current]);

  return (
    <nav aria-label={t("pal.w.trail")} className="-mx-1 overflow-x-auto px-1 pt-2 pb-3">
      <ol className="flex w-max min-w-full items-center">
        {names.map((name, i) => {
          const passed = i < current;
          const active = i === current;
          return (
            <li key={i} className="flex items-center">
              {i > 0 ? (
                <span
                  aria-hidden="true"
                  className="h-1 w-7 overflow-hidden rounded-full bg-surface-2 sm:w-10"
                >
                  <span
                    className="block h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                    style={{ transform: `scaleX(${i <= current ? 1 : 0})` }}
                  />
                </span>
              ) : null}
              <button
                ref={(el) => {
                  dots.current[i] = el;
                }}
                type="button"
                onClick={() => onSelect(i)}
                aria-current={active ? "step" : undefined}
                aria-label={t("pal.w.goTo", { n: i + 1, name })}
                className={cn(
                  "relative grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-extrabold transition-[transform,background-color,border-color,color] duration-300 ease-out",
                  "focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none",
                  active
                    ? "scale-110 border-primary bg-primary text-primary-foreground shadow-[var(--elevation-glow)]"
                    : passed
                      ? "border-primary bg-rose text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-border-strong",
                )}
              >
                {i + 1}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
