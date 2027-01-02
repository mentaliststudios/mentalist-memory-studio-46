import { Lock, type LucideIcon } from "lucide-react";

import { trailLayout } from "@/lib/palace/trailLayout";
import { cn } from "@/lib/utils";

export interface MapNode {
  id: string;
  label: string;
  icon: LucideIcon;
  /** A locked stop is drawn dimmed with a small lock. */
  locked?: boolean;
  /** Where tapping the stop goes (a link to a part of the page). */
  href?: string;
}

interface WindingMapProps {
  nodes: MapNode[];
  ariaLabel: string;
  lockedLabel: string;
  className?: string;
}

const STEP = 76;

/** A game-style road winding down the page, one icon stop per item, each with its name beside it. */
export function WindingMap({ nodes, ariaLabel, lockedLabel, className }: WindingMapProps) {
  const layout = trailLayout(nodes.length, STEP);
  const middle = layout.width / 2;
  return (
    <nav aria-label={ariaLabel} className={className}>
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
            <path
              key={i}
              d={d}
              fill="none"
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray="1 10"
              className="stroke-border-strong"
            />
          ))}
        </svg>
        <ol>
          {nodes.map((node, i) => {
            const point = layout.points[i];
            if (!point) return null;
            const Icon = node.icon;
            const onLeft = point.x < middle;
            const body = (
              <>
                <span
                  className={cn(
                    "relative grid size-11 shrink-0 place-items-center rounded-2xl border-2 bg-card",
                    node.locked
                      ? "border-border text-muted-foreground"
                      : "border-primary text-primary",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {node.locked ? (
                    <span className="absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center rounded-full bg-surface-2 text-muted-foreground ring-2 ring-card">
                      <Lock className="size-3" aria-hidden="true" />
                      <span className="sr-only">{lockedLabel}</span>
                    </span>
                  ) : null}
                </span>
                <span
                  className={cn(
                    "absolute top-1/2 w-28 -translate-y-1/2 text-[13px] leading-tight font-bold text-foreground",
                    onLeft ? "left-full ml-3 text-left" : "right-full mr-3 text-right",
                  )}
                >
                  {node.label}
                </span>
              </>
            );
            return (
              <li
                key={node.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${(point.x / layout.width) * 100}%`,
                  top: `${(point.y / layout.height) * 100}%`,
                }}
              >
                {node.href ? (
                  <a
                    href={node.href}
                    className="relative block rounded-2xl transition-transform duration-200 ease-out hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none"
                  >
                    {body}
                  </a>
                ) : (
                  <div className="relative">{body}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
