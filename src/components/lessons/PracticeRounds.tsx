import { useCallback, useRef, useState } from "react";

import { RoundPractice, roundSummary } from "@/components/lessons/RoundPractice";
import { useReportFinish, type PracticeResult } from "@/components/lessons/useReportFinish";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import type { PracticeRound } from "@/config/lessons";
import { useI18n } from "@/lib/i18n/preferences";

interface PracticeRoundsProps {
  rounds: PracticeRound[];
  /** What the learner builds, for the summary: "mnemonics", "acronyms". */
  noun: string;
  onClose: () => void;
  onFinished?: (result: PracticeResult) => void;
}

/** Runs a method's practice: one round at a time, each must be solved, then a summary. */
export function PracticeRounds({ rounds, noun, onClose, onFinished }: PracticeRoundsProps) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [phrases, setPhrases] = useState<string[]>([]);
  const current = useRef("");

  const handleResult = useCallback((phrase: string, complete: boolean) => {
    current.current = phrase.trim();
    setSolved(complete);
  }, []);

  const round = rounds[index];
  // Every round must be solved to continue, so finishing means all of them were done.
  useReportFinish(!round, () => onFinished?.({ total: rounds.length, correct: rounds.length }));
  const isLast = index === rounds.length - 1;

  const next = () => {
    setPhrases((all) => [...all, current.current]);
    setSolved(false);
    setIndex((i) => i + 1);
  };

  const restart = () => {
    setPhrases([]);
    setSolved(false);
    setIndex(0);
  };

  if (!round) {
    return (
      <div className="animate-rise space-y-4">
        <p className="text-lg font-extrabold text-foreground">
          {t("prac.done", { count: phrases.length, noun })}
        </p>
        <ul className="space-y-2">
          {rounds.map((r, i) => (
            <li key={i} className="rounded-xl bg-surface-2 p-3">
              <p className="text-xs font-bold text-muted-foreground">{roundSummary(r)}</p>
              <p className="font-bold text-foreground">{phrases[i]}</p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">{t("prac.sayAloud")}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onClose}>{t("pal.rc.done")}</Button>
          <Button variant="soft" onClick={restart}>
            {t("prac.again")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <StudyProgress
        current={index + 1}
        total={rounds.length}
        label={t("prac.round", { n: index + 1, total: rounds.length })}
      />
      <RoundPractice key={index} round={round} onResult={handleResult} />
      <div className="flex justify-end">
        <Button onClick={next} disabled={!solved}>
          {isLast ? t("prac.finish") : t("tr.nextRound")}
        </Button>
      </div>
    </div>
  );
}
