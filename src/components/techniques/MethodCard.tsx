import { ArrowRight, PlayCircle } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Technique } from "@/config/techniques";
import { accentStyles } from "@/lib/accents";
import { cn } from "@/lib/utils";

interface MethodCardProps {
  technique: Technique;
  hasLesson: boolean;
  hasPractice: boolean;
  onTutorial: () => void;
  onStart: () => void;
  /** Saved and due counts from the person's own collection. */
  summary?: { saved: number; due: number } | undefined;
  /** Optional artwork under the description (used by the featured method). */
  visual?: ReactNode;
  badge?: string;
  className?: string;
}

/** One method in the library: lifts and glows on hover, with Tutorial and Start method buttons. */
export function MethodCard({
  technique: t,
  hasLesson,
  hasPractice,
  onTutorial,
  onStart,
  summary,
  visual,
  badge,
  className,
}: MethodCardProps) {
  const accent = accentStyles[t.accent];
  return (
    <article
      className={cn(
        "panel group relative flex flex-col overflow-hidden p-5 ring-1 ring-primary/15 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lift hover:ring-primary/45 focus-within:ring-primary/45 md:p-6",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full opacity-60 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklab, var(--primary) 24%, transparent), transparent)",
        }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <span
          className={cn(
            "grid size-12 shrink-0 place-items-center rounded-2xl transition-transform duration-300 ease-out group-hover:scale-110",
            accent.icon,
          )}
        >
          <t.icon className="size-6" strokeWidth={2.1} aria-hidden="true" />
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          {badge ? <Badge variant="default">{badge}</Badge> : null}
          <Badge variant={accent.badge}>{t.level}</Badge>
        </div>
      </div>

      <h3 className="relative mt-4 text-xl font-extrabold text-foreground">{t.name}</h3>
      <p className="relative mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {t.description}
      </p>

      {t.example ? (
        <div className={cn("relative mt-4 rounded-xl p-3", accent.soft)}>
          <p className="font-display text-base leading-snug font-extrabold text-foreground">
            “{t.example.cue}”
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t.example.meaning}</p>
        </div>
      ) : null}

      {visual ? <div className="relative mt-4">{visual}</div> : null}

      {summary && summary.saved > 0 ? (
        <p className="relative mt-4 text-[13px] font-bold text-primary">
          {summary.saved} saved{summary.due > 0 ? ` · ${summary.due} due` : ""}
        </p>
      ) : null}

      <div className="relative mt-auto flex flex-wrap gap-2 pt-5">
        <Button variant="soft" size="sm" onClick={onTutorial} disabled={!hasLesson}>
          <PlayCircle aria-hidden="true" /> {hasLesson ? "Tutorial" : "Tutorial soon"}
        </Button>
        <Button size="sm" onClick={onStart} disabled={!hasPractice}>
          {hasPractice ? "Open" : "Practice soon"}
          {hasPractice ? <ArrowRight aria-hidden="true" /> : null}
        </Button>
      </div>
    </article>
  );
}
