import { useMemo, useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/AuthField";
import { useReportFinish, type PracticeResult } from "@/components/lessons/useReportFinish";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  isSameWord,
  MIN_SCENE_WORDS,
  pickPairs,
  sceneProblem,
  type SceneProblem,
} from "@/lib/lessons/association";
import { practicePairs } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { shuffle } from "@/lib/lessons/text";
import { cn } from "@/lib/utils";

type Phase = "link" | "recall" | "result" | "done";

/** Link each pair in one vivid scene, then see only the first word and recall its partner. */
export function AssociationPractice({
  onClose,
  onFinished,
}: {
  onClose: () => void;
  onFinished?: (result: PracticeResult) => void;
}) {
  const { t, tt } = useI18n();
  const [pairs, setPairs] = useState(() => pickPairs(Math.random, practicePairs(tt)));
  const [scenes, setScenes] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("link");
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hits, setHits] = useState<boolean[]>([]);
  // Recall in a different order than the pairs were linked, so order can't be the cue.
  const order = useMemo(() => shuffle(pairs.map((_, i) => i)), [pairs]);

  useReportFinish(phase === "done", () =>
    onFinished?.({ total: pairs.length, correct: hits.filter(Boolean).length }),
  );

  const restart = () => {
    setPairs(pickPairs(Math.random, practicePairs(tt)));
    setScenes([]);
    setHits([]);
    setText("");
    setError(null);
    setIndex(0);
    setPhase("link");
  };

  if (phase === "done") {
    const score = hits.filter(Boolean).length;
    return (
      <div className="animate-rise space-y-4">
        <p className="text-lg font-extrabold text-foreground">
          {t("prac.assoc.score", { score, total: pairs.length })}
        </p>
        <p className="text-sm text-muted-foreground">{t("prac.assoc.hint")}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onClose}>{t("prac.close")}</Button>
          <Button variant="soft" onClick={restart}>
            {t("prac.again")}
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "link") {
    const pair = pairs[index];
    if (!pair) return null;
    const submit = (event: FormEvent) => {
      event.preventDefault();
      const problem = sceneProblem(text, pair);
      if (problem) {
        setError(
          problem === "short"
            ? t("prac.assoc.short", { min: MIN_SCENE_WORDS })
            : t("prac.assoc.missing", {
                word: problem === "missing-cue" ? pair.cue : pair.partner,
              }),
        );
        return;
      }
      setScenes((all) => [...all, text.trim()]);
      setText("");
      setError(null);
      if (index === pairs.length - 1) {
        setIndex(0);
        setPhase("recall");
      } else {
        setIndex(index + 1);
      }
    };
    return (
      <form onSubmit={submit} className="space-y-4" noValidate>
        <StudyProgress
          current={index + 1}
          total={pairs.length}
          label={t("prac.assoc.linkOf", { n: index + 1, total: pairs.length })}
        />
        <div className="flex items-center justify-center gap-3 rounded-2xl bg-surface-2 p-4 font-display text-2xl font-extrabold text-foreground">
          <span>{pair.cue}</span>
          <span className="text-primary" aria-hidden="true">
            +
          </span>
          <span>{pair.partner}</span>
        </div>
        <div className="space-y-2">
          <label htmlFor="scene" className="text-sm font-bold text-foreground">
            {t("prac.assoc.scenePrompt")}
          </label>
          <Textarea
            id="scene"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={240}
            rows={3}
            autoFocus
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "scene-error" : undefined}
            placeholder={t("prac.assoc.scenePlaceholder")}
            className="rounded-xl border-2 border-border bg-card px-4 py-3"
          />
          {error ? (
            <p id="scene-error" role="alert" className="text-[13px] font-semibold text-destructive">
              {error}
            </p>
          ) : null}
        </div>
        <div className="flex justify-end">
          <Button type="submit">
            {index === pairs.length - 1 ? t("prac.assoc.startRecall") : t("prac.assoc.nextPair")}
          </Button>
        </div>
      </form>
    );
  }

  const pairIndex = order[index] ?? 0;
  const pair = pairs[pairIndex];
  if (!pair) return null;
  const correct = hits[index];

  const check = (event: FormEvent) => {
    event.preventDefault();
    setHits((all) => [...all, isSameWord(text, pair.partner)]);
    setPhase("result");
  };
  const next = () => {
    setText("");
    if (index === pairs.length - 1) {
      setPhase("done");
    } else {
      setIndex(index + 1);
      setPhase("recall");
    }
  };

  return (
    <div className="space-y-4">
      <StudyProgress
        current={index + 1}
        total={pairs.length}
        label={t("prac.assoc.recallOf", { n: index + 1, total: pairs.length })}
      />
      <div className="grid min-h-32 place-items-center rounded-2xl bg-surface-2 p-4 text-center">
        <div className="w-full max-w-xs space-y-3">
          <p className="text-sm font-semibold text-muted-foreground">{t("prac.assoc.whichWent")}</p>
          <p className="font-display text-3xl font-extrabold text-foreground">{pair.cue}</p>
          {phase === "recall" ? (
            <form onSubmit={check} className="space-y-3 text-left">
              <AuthField
                label={t("prac.assoc.typePartner")}
                value={text}
                onChange={(event) => setText(event.target.value)}
                autoComplete="off"
                autoCapitalize="none"
                autoFocus
                maxLength={40}
              />
              <Button type="submit" className="w-full" disabled={!text.trim()}>
                {t("prac.check")}
              </Button>
            </form>
          ) : (
            <div className="animate-rise space-y-2">
              <p
                aria-live="polite"
                className={cn(
                  "font-display text-2xl font-extrabold",
                  correct ? "text-primary" : "text-destructive",
                )}
              >
                {pair.partner}
              </p>
              <p className="text-sm font-bold text-foreground">
                {correct ? t("prac.assoc.worked") : t("prac.assoc.notQuite")}
              </p>
              {!correct ? (
                <p className="hang-quote text-sm text-muted-foreground">“{scenes[pairIndex]}”</p>
              ) : null}
            </div>
          )}
        </div>
      </div>
      {phase === "result" ? (
        <div className="flex justify-end">
          <Button onClick={next}>
            {index === pairs.length - 1 ? t("prac.seeResults") : t("prac.next")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
