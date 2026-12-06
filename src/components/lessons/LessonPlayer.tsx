import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";

import { RoundPractice } from "@/components/lessons/RoundPractice";
import type { SceneProps } from "@/components/lessons/PalaceScene";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import type { Lesson } from "@/config/lessons";
import { useI18n } from "@/lib/i18n/preferences";

interface LessonPlayerProps {
  lesson: Lesson;
  Scene: ComponentType<SceneProps>;
}

/** Plays a lesson step by step. It advances on its own and can be paused, stepped and replayed. */
export function LessonPlayer({ lesson, Scene }: LessonPlayerProps) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const step = lesson.steps[index];
  const lastIndex = lesson.steps.length - 1;
  const isLast = index === lastIndex;

  useEffect(() => {
    if (!playing || !step) return;
    if (isLast) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setIndex((i) => i + 1), step.durationMs);
    return () => window.clearTimeout(id);
  }, [playing, index, isLast, step]);

  if (!step) return null;

  const go = (delta: number) => setIndex((i) => Math.min(lastIndex, Math.max(0, i + delta)));

  return (
    <div className="space-y-4">
      {isLast && lesson.practice ? (
        <RoundPractice round={lesson.practice} />
      ) : (
        <div className="aspect-[16/11] overflow-hidden rounded-2xl bg-surface-2">
          <Scene stage={index} playing={playing} />
        </div>
      )}
      <StudyProgress
        current={index + 1}
        total={lesson.steps.length}
        label={t("lesson.step", { n: index + 1, total: lesson.steps.length })}
      />
      <div aria-live="polite" className="min-h-28 space-y-1.5">
        <h3 className="text-xl font-extrabold text-foreground">{step.title}</h3>
        <p className="leading-relaxed text-muted-foreground">{step.caption}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("lesson.prev")}
            onClick={() => go(-1)}
            disabled={index === 0}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          {isLast ? (
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("lesson.replay")}
              onClick={() => {
                setIndex(0);
                setPlaying(true);
              }}
            >
              <RotateCcw aria-hidden="true" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              aria-label={playing ? t("lesson.pause") : t("lesson.play")}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("lesson.next")}
            onClick={() => go(1)}
            disabled={isLast}
          >
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
        {isLast && lesson.cta ? (
          <Button asChild>
            <Link to={lesson.cta.to}>{lesson.cta.label}</Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
