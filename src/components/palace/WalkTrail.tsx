import { useEffect, useMemo, useRef } from "react";

import { artUrl, hasArt } from "@/lib/art";
import { trailLayout } from "@/lib/palace/trailLayout";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

interface WalkTrailProps {
  names: string[];
  current: number;
  onSelect: (index: number) => void;
}

const MARKER_SIZE = 40;

/**
 * The path through the palace, drawn as a winding road: one numbered stop per place, joined by
 * curves that light up as you walk, with Nox standing at the stop you are on. Tap any stop to
 * jump there. Long routes scroll up and down and keep the current stop in view.
 */
export function WalkTrail({ names, current, onSelect }: WalkTrailProps) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const layout = useMemo(() => trailLayout(names.length), [names.length]);

  useEffect(() => {
    const scroller = box.current;
    const dot = dots.current[current];
    if (!scroller || !dot) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({
      top: Math.max(0, dot.offsetTop - scroller.clientHeight / 2),
      behavior: reduce ? "auto" : "smooth",
    });
  }, [current]);

  const here = layout.points[current];
  return (
    <nav aria-label={t("pal.w.trail")} className="pt-2 pb-1">
      <div
        ref={box}
        className="max-h-[min(18rem,42dvh)] overflow-y-auto overscroll-contain rounded-2xl bg-surface-2/60"
      >
        <div
          className="relative mx-auto w-full max-w-[340px]"
          style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
        >
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            className="absolute inset-0 size-full"
          >
            {layout.legs.map((d, i) => (
              <g key={i}>
                <path
                  d={d}
                  fill="none"
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeDasharray="1 10"
                  className="stroke-border-strong"
                />
                <g
                  className={cn(
                    "transition-opacity duration-300 ease-out",
                    i < current ? "opacity-100" : "opacity-0",
                  )}
                >
                  <path
                    d={d}
                    fill="none"
                    strokeWidth={12}
                    strokeLinecap="round"
                    className="stroke-primary/25"
                  />
                  <path
                    d={d}
                    fill="none"
                    strokeWidth={5}
                    strokeLinecap="round"
                    className="stroke-primary"
                  />
                </g>
              </g>
            ))}
            {here ? (
              <g
                className="transition-transform duration-500 ease-out motion-reduce:transition-none"
                style={{ transform: `translate(${here.x}px, ${here.y}px)` }}
              >
                {hasArt("nox-happy") ? (
                  <image
                    href={artUrl("nox-happy")}
                    x={-MARKER_SIZE / 2}
                    y={-MARKER_SIZE - 14}
                    width={MARKER_SIZE}
                    height={MARKER_SIZE}
                    className="pointer-events-none"
                  />
                ) : null}
              </g>
            ) : null}
          </svg>
          <ol>
            {names.map((name, i) => {
              const point = layout.points[i];
              if (!point) return null;
              const passed = i < current;
              const active = i === current;
              return (
                <li
                  key={i}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${(point.x / layout.width) * 100}%`,
                    top: `${(point.y / layout.height) * 100}%`,
                  }}
                >
                  <button
                    ref={(el) => {
                      dots.current[i] = el;
                    }}
                    type="button"
                    onClick={() => onSelect(i)}
                    aria-current={active ? "step" : undefined}
                    aria-label={t("pal.w.goTo", { n: i + 1, name })}
                    title={name}
                    className={cn(
                      "relative grid size-10 place-items-center rounded-full border-2 text-sm font-extrabold transition-[transform,background-color,border-color,color] duration-300 ease-out",
                      "focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none",
                      active
                        ? "scale-110 border-primary bg-primary text-primary-foreground shadow-[var(--elevation-glow)]"
                        : passed
                          ? "border-primary bg-card text-primary"
                          : "border-border bg-card text-muted-foreground hover:border-border-strong",
                    )}
                  >
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-primary/40 motion-safe:animate-ping"
                      />
                    ) : null}
                    <span className="relative">{i + 1}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </nav>
  );
}
