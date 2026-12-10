import { useEffect, useMemo, useState } from "react";

import { Countdown } from "@/components/training/Countdown";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { jobPool } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { shuffle } from "@/lib/lessons/text";
import {
  combine,
  makeOptions,
  NAME_LEVELS,
  pickPeople,
  type TrainingLevel,
  type TrainingResult,
} from "@/lib/training/exercises";
import { namesTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "study" | "quiz";

/** Study who does what, then pick each person's job from four choices. */
export function NamesGame({
  level,
  tier,
  onFinish,
}: {
  level: TrainingLevel;
  /** Climb mode: when set, the difficulty comes from this tier instead of the level. */
  tier?: number;
  onFinish: (result: TrainingResult) => void;
}) {
  const { t, tt } = useI18n();
  const cfg = tier ? namesTier(tier) : NAME_LEVELS[level];
  const jobs = useMemo(() => jobPool(tt), [tt]);
  const [round, setRound] = useState(0);
  const [groups] = useState(() =>
    Array.from({ length: cfg.rounds }, () => pickPeople(cfg.people, Math.random, jobs)),
  );
  const [phase, setPhase] = useState<Phase>("ready");
  const [question, setQuestion] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [parts, setParts] = useState<{ correct: number; total: number }[]>([]);

  const people = groups[round] ?? [];
  // Questions are asked in a different order than the study order.
  const order = useMemo(() => shuffle(people), [people]);
  const person = order[question];
  const options = useMemo(() => (person ? makeOptions(person.job, jobs) : []), [person, jobs]);

  useEffect(() => {
    if (phase !== "study") return;
    const id = window.setTimeout(() => setPhase("quiz"), cfg.studyMs);
    return () => window.clearTimeout(id);
  }, [phase, cfg.studyMs]);

  const answer = (option: string) => {
    if (chosen !== null || !person) return;
    setChosen(option);
    if (option === person.job) setRight((n) => n + 1);
  };

  const last = question === order.length - 1;
  const lastRound = round === cfg.rounds - 1;

  const advance = () => {
    if (!last) {
      setQuestion(question + 1);
      setChosen(null);
      return;
    }
    const all = [...parts, { correct: right, total: order.length }];
    if (lastRound) {
      onFinish(combine(all, { people: cfg.people }));
      return;
    }
    setParts(all);
    setRound(round + 1);
    setQuestion(0);
    setChosen(null);
    setRight(0);
    setPhase("ready");
  };

  return (
    <div className="space-y-4">
      <StudyProgress
        current={round + 1}
        total={cfg.rounds}
        label={t("tr.roundNames", { n: round + 1, total: cfg.rounds, count: cfg.people })}
      />
      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {t("tr.n.ready", { count: cfg.people, sec: cfg.studyMs / 1000 })}
            </p>
            <Button onClick={() => setPhase("study")}>{t("tr.n.show")}</Button>
          </div>
        ) : null}
        {phase === "study" ? (
          <div className="w-full space-y-4">
            <ul className="grid gap-2 sm:grid-cols-2">
              {people.map((p) => (
                <li
                  key={p.name}
                  className="flex items-center gap-3 rounded-xl bg-card px-3 py-2 shadow-soft"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 font-display text-base font-extrabold text-primary"
                  >
                    {p.name.charAt(0)}
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {p.name} <span className="font-semibold text-muted-foreground">· {p.job}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Countdown ms={cfg.studyMs} />
          </div>
        ) : null}
        {phase === "quiz" && person ? (
          <div className="w-full space-y-3">
            <p className="text-sm font-bold text-foreground" aria-live="polite">
              {t("tr.n.question", { name: person.name, n: question + 1, total: order.length })}
            </p>
            <ul className="grid gap-2 sm:grid-cols-2" aria-label={t("tr.n.options")}>
              {options.map((option) => {
                const isAnswer = option === person.job;
                const picked = chosen === option;
                return (
                  <li key={option}>
                    <button
                      type="button"
                      disabled={chosen !== null}
                      onClick={() => answer(option)}
                      className={cn(
                        "w-full rounded-xl border-2 bg-card px-3 py-2.5 text-left text-sm font-bold text-foreground transition-colors",
                        chosen === null && "border-border hover:border-primary",
                        chosen !== null && isAnswer && "border-primary bg-primary/15",
                        picked && !isAnswer && "border-destructive bg-destructive/20",
                        chosen !== null && !isAnswer && !picked && "border-border opacity-60",
                      )}
                    >
                      {option}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p aria-live="polite" className="min-h-5 text-sm font-bold text-foreground">
              {chosen === null
                ? ""
                : chosen === person.job
                  ? t("tr.n.correct")
                  : t("tr.n.wrong", { job: person.job })}
            </p>
          </div>
        ) : null}
      </div>
      {phase === "quiz" && chosen !== null ? (
        <div className="flex justify-end">
          <Button onClick={advance}>
            {!last ? t("tr.n.nextQ") : lastRound ? t("tr.seeResults") : t("tr.nextRound")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
