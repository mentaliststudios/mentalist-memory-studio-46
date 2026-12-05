import { useMemo, useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/AuthField";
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
import { shuffle } from "@/lib/lessons/text";
import { cn } from "@/lib/utils";

const problemText = (problem: SceneProblem, cue: string, partner: string): string =>
  problem === "short"
    ? `Write a full scene, at least ${MIN_SCENE_WORDS} words.`
    : problem === "missing-cue"
      ? `Put “${cue}” in your scene.`
      : `Put “${partner}” in your scene.`;

type Phase = "link" | "recall" | "result" | "done";

/** Link each pair in one vivid scene, then see only the first word and recall its partner. */
export function AssociationPractice({ onClose }: { onClose: () => void }) {
  const [pairs, setPairs] = useState(() => pickPairs());
  const [scenes, setScenes] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("link");
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hits, setHits] = useState<boolean[]>([]);
  // Recall in a different order than the pairs were linked, so order can't be the cue.
  const order = useMemo(() => shuffle(pairs.map((_, i) => i)), [pairs]);

  const restart = () => {
    setPairs(pickPairs());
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
          {score} of {pairs.length} pairs recalled.
        </p>
        <p className="text-sm text-muted-foreground">
          A missed pair usually means the scene was too plain. Make it bigger, stranger and moving,
          then try again.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onClose}>Done</Button>
          <Button variant="soft" onClick={restart}>
            Practice again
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
        setError(problemText(problem, pair.cue, pair.partner));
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
          label={`Link ${index + 1} of ${pairs.length}`}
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
            Picture them together in one wild scene. Describe it.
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
            placeholder="Make it big, odd and moving…"
            className="rounded-xl border-2 border-border bg-card px-4 py-3"
          />
          {error ? (
            <p id="scene-error" role="alert" className="text-[13px] font-semibold text-destructive">
              {error}
            </p>
          ) : null}
        </div>
        <div className="flex justify-end">
          <Button type="submit">{index === pairs.length - 1 ? "Start recall" : "Next pair"}</Button>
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
        label={`Recall ${index + 1} of ${pairs.length}`}
      />
      <div className="grid min-h-32 place-items-center rounded-2xl bg-surface-2 p-4 text-center">
        <div className="w-full max-w-xs space-y-3">
          <p className="text-sm font-semibold text-muted-foreground">Which word went with…</p>
          <p className="font-display text-3xl font-extrabold text-foreground">{pair.cue}</p>
          {phase === "recall" ? (
            <form onSubmit={check} className="space-y-3 text-left">
              <AuthField
                label="Type the partner word"
                value={text}
                onChange={(event) => setText(event.target.value)}
                autoComplete="off"
                autoCapitalize="none"
                autoFocus
                maxLength={40}
              />
              <Button type="submit" className="w-full" disabled={!text.trim()}>
                Check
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
                {correct ? "Yes, your scene worked." : "Not quite. Your scene was:"}
              </p>
              {!correct ? (
                <p className="text-sm text-muted-foreground">“{scenes[pairIndex]}”</p>
              ) : null}
            </div>
          )}
        </div>
      </div>
      {phase === "result" ? (
        <div className="flex justify-end">
          <Button onClick={next}>{index === pairs.length - 1 ? "See results" : "Next"}</Button>
        </div>
      ) : null}
    </div>
  );
}
