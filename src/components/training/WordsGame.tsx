import { useEffect, useState, type FormEvent } from "react";

import { StudyProgress } from "@/components/palace/StudyProgress";
import { Countdown } from "@/components/training/Countdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  combine,
  parseWords,
  pickWords,
  scoreWords,
  WORD_LEVELS,
  type TrainingLevel,
  type TrainingResult,
} from "@/lib/training/exercises";
import { useI18n } from "@/lib/i18n/preferences";
import { wordPool } from "@/lib/i18n/content";
import { wordsTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "study" | "recall" | "result";

/** Study a list, then write what you remember. Advanced asks for the list backwards. */
export function WordsGame({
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
  const cfg = tier ? wordsTier(tier) : WORD_LEVELS[level];
  const [round, setRound] = useState(0);
  const [lists, setLists] = useState(() =>
    Array.from({ length: cfg.rounds }, () => pickWords(cfg.count, Math.random, wordPool(tt))),
  );
  const [phase, setPhase] = useState<Phase>("ready");
  const [text, setText] = useState("");
  const [parts, setParts] = useState<{ correct: number; total: number }[]>([]);

  const words = lists[round] ?? [];
  useEffect(() => {
    if (phase !== "study") return;
    const id = window.setTimeout(() => setPhase("recall"), cfg.studyMs);
    return () => window.clearTimeout(id);
  }, [phase, cfg.studyMs]);

  const score = scoreWords(text, words, cfg.backward);
  const typed = parseWords(text);

  const check = (event: FormEvent) => {
    event.preventDefault();
    setParts((all) => [...all, { correct: score.correct, total: score.total }]);
    setPhase("result");
  };
  const next = () => {
    if (round === cfg.rounds - 1) {
      onFinish(combine(parts, { backward: cfg.backward }));
      return;
    }
    setText("");
    setRound(round + 1);
    setPhase("ready");
  };

  const shown = cfg.backward && phase === "result" ? [...words].reverse() : words;

  return (
    <div className="space-y-4">
      <StudyProgress
        current={round + 1}
        total={cfg.rounds}
        label={t("tr.roundWords", { n: round + 1, total: cfg.rounds, count: cfg.count })}
      />
      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4">
        {phase === "ready" ? (
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {t(cfg.backward ? "tr.w.readyBack" : "tr.w.readyFwd", {
                count: cfg.count,
                sec: cfg.studyMs / 1000,
              })}
            </p>
            <Button onClick={() => setPhase("study")}>{t("tr.w.show")}</Button>
          </div>
        ) : null}
        {phase === "study" ? (
          <div className="w-full space-y-4">
            <ol className="flex flex-wrap justify-center gap-2">
              {words.map((word, i) => (
                <li
                  key={word}
                  className="rounded-lg bg-card px-3 py-1.5 text-base font-bold text-foreground shadow-soft"
                >
                  <span className="mr-1.5 text-xs text-muted-foreground">{i + 1}</span>
                  {word}
                </li>
              ))}
            </ol>
            <Countdown ms={cfg.studyMs} />
          </div>
        ) : null}
        {phase === "recall" ? (
          <form onSubmit={check} className="w-full space-y-3">
            <label htmlFor="recalled-words" className="text-sm font-bold text-foreground">
              {cfg.backward ? t("tr.w.writeBack") : t("tr.w.writeFwd")}
            </label>
            <Textarea
              id="recalled-words"
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={4}
              maxLength={400}
              autoFocus
              autoCapitalize="none"
              className="rounded-xl border-2 border-border bg-card px-4 py-3"
            />
            <Button type="submit" className="w-full" disabled={!text.trim()}>
              {t("tr.check")}
            </Button>
          </form>
        ) : null}
        {phase === "result" ? (
          <div className="animate-rise w-full space-y-3 text-center">
            <ol className="flex flex-wrap justify-center gap-2">
              {shown.map((word) => {
                const got = typed.includes(word);
                return (
                  <li
                    key={word}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-sm font-bold",
                      got ? "bg-primary/20 text-primary" : "bg-destructive/15 text-destructive",
                    )}
                  >
                    {word}
                  </li>
                );
              })}
            </ol>
            <p aria-live="polite" className="text-sm font-bold text-foreground">
              {t(cfg.backward ? "tr.w.resultBack" : "tr.w.resultFwd", {
                correct: score.correct,
                total: score.total,
              })}
            </p>
          </div>
        ) : null}
      </div>
      {phase === "result" ? (
        <div className="flex justify-end">
          <Button onClick={next}>
            {round === cfg.rounds - 1 ? t("tr.seeResults") : t("tr.nextRound")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
