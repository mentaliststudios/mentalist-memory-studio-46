import { useEffect, useRef, useState } from "react";

import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import {
  OBSERVATION_LEVELS,
  changeScene,
  makeScene,
  type Cell,
  type SkillLevel,
} from "@/lib/skills/observation";
import { cn } from "@/lib/utils";

const SHAPES = ["●", "■", "▲", "◆", "★"];
const COLORS = ["#e5384d", "#3b82f6", "#10b981", "#f59e0b", "#a855f7"];

type Phase = "ready" | "show" | "find" | "feedback";

function Grid({
  scene,
  size,
  onPick,
  marked,
  disabled,
}: {
  scene: Cell[];
  size: number;
  onPick?: (index: number) => void;
  marked?: { index: number; picked: number | null };
  disabled?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div
      className="mx-auto grid w-full max-w-sm gap-2"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
    >
      {scene.map((cell, i) => (
        <button
          key={i}
          type="button"
          disabled={disabled || !onPick}
          onClick={() => onPick?.(i)}
          aria-label={t("sk.obs.cell", { row: Math.floor(i / size) + 1, col: (i % size) + 1 })}
          className={cn(
            "grid aspect-square place-items-center rounded-xl border-2 bg-surface-2 text-2xl leading-none font-extrabold transition-colors disabled:opacity-100 sm:text-3xl",
            "focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none",
            marked?.index === i
              ? "border-primary bg-rose"
              : marked?.picked === i
                ? "border-destructive"
                : "border-border",
            onPick && !disabled ? "hover:border-border-strong" : "",
          )}
        >
          <span aria-hidden="true" style={{ color: COLORS[cell.color] }}>
            {SHAPES[cell.shape]}
          </span>
        </button>
      ))}
    </div>
  );
}

/** A grid is shown for a few seconds. It comes back with one cell changed: find it. */
export function ObservationGame({
  level,
  onFinish,
}: {
  level: SkillLevel;
  onFinish: (result: { correct: number; total: number }) => void;
}) {
  const { t } = useI18n();
  const cfg = OBSERVATION_LEVELS[level];
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [scene, setScene] = useState<Cell[]>([]);
  const [changed, setChanged] = useState<{ scene: Cell[]; index: number } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (phase === "show") {
      const id = window.setTimeout(() => setPhase("find"), cfg.showMs);
      return () => window.clearTimeout(id);
    }
  }, [phase, cfg.showMs]);

  useEffect(() => {
    if (phase === "ready" || phase === "feedback") heading.current?.focus();
  }, [phase]);

  const begin = () => {
    const first = makeScene(cfg.size, Math.random);
    setScene(first);
    setChanged(changeScene(first, Math.random));
    setPicked(null);
    setPhase("show");
  };

  const pick = (index: number) => {
    if (!changed) return;
    setPicked(index);
    if (index === changed.index) setCorrect((n) => n + 1);
    setPhase("feedback");
  };

  const next = () => {
    if (round + 1 >= cfg.rounds) {
      onFinish({ correct, total: cfg.rounds });
      return;
    }
    setRound(round + 1);
    begin();
  };

  const hit = picked !== null && changed !== null && picked === changed.index;

  return (
    <section className="panel animate-rise space-y-5 p-6">
      <StudyProgress
        current={round}
        total={cfg.rounds}
        label={t("sk.obs.round", { current: round + 1, total: cfg.rounds })}
      />
      <p className="text-[13px] text-muted-foreground">{t("sk.obs.visual")}</p>

      {phase === "ready" ? (
        <div className="space-y-4">
          <h2 ref={heading} tabIndex={-1} className="text-xl font-extrabold outline-none">
            {t("sk.obs.title")}
          </h2>
          <p className="text-muted-foreground">{t("sk.obs.how", { seconds: cfg.showMs / 1000 })}</p>
          <Button onClick={begin}>{t("sk.obs.start")}</Button>
        </div>
      ) : null}

      {phase === "show" ? (
        <div className="space-y-4" aria-live="polite">
          <h2 className="text-xl font-extrabold">{t("sk.obs.memorize")}</h2>
          <Grid scene={scene} size={cfg.size} />
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <div
              className="h-full origin-left rounded-full bg-primary"
              style={{
                animation: `sk-drain ${cfg.showMs}ms linear forwards`,
              }}
            />
          </div>
        </div>
      ) : null}

      {phase === "find" && changed ? (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold">{t("sk.obs.find")}</h2>
          <Grid scene={changed.scene} size={cfg.size} onPick={pick} />
        </div>
      ) : null}

      {phase === "feedback" && changed ? (
        <div className="space-y-4" aria-live="polite">
          <h2 ref={heading} tabIndex={-1} className="text-xl font-extrabold outline-none">
            {hit ? t("sk.obs.right") : t("sk.obs.wrong")}
          </h2>
          <Grid
            scene={changed.scene}
            size={cfg.size}
            disabled
            marked={{ index: changed.index, picked }}
          />
          <Button onClick={next}>{round + 1 >= cfg.rounds ? t("sk.finish") : t("sk.next")}</Button>
        </div>
      ) : null}
    </section>
  );
}
