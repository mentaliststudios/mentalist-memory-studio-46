import { useState, type FormEvent } from "react";

import { AuthField } from "@/components/auth/AuthField";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { answerRecall, isCorrectAnswer, RECALL_FACTS, startRecall } from "@/lib/lessons/recall";
import { cn } from "@/lib/utils";

type Phase = "study" | "ask" | "result";

/** Read the facts once, then answer from memory. Misses come back later in the same session. */
export function RecallPractice({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>("study");
  const [state, setState] = useState(() => startRecall(RECALL_FACTS.length));
  const [answer, setAnswer] = useState("");
  const [last, setLast] = useState<boolean | null>(null);

  const currentIndex = state.queue[0];
  const fact = currentIndex === undefined ? undefined : RECALL_FACTS[currentIndex];

  const restart = () => {
    setState(startRecall(RECALL_FACTS.length));
    setAnswer("");
    setLast(null);
    setPhase("study");
  };

  if (phase === "study") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Read these once. Next, the answers are hidden and you pull them from memory.
        </p>
        <ul className="space-y-2">
          {RECALL_FACTS.map((f) => (
            <li key={f.question} className="rounded-xl bg-surface-2 p-3">
              <p className="text-sm font-semibold text-muted-foreground">{f.question}</p>
              <p className="font-bold text-foreground">{f.answer}</p>
            </li>
          ))}
        </ul>
        <div className="flex justify-end">
          <Button onClick={() => setPhase("ask")}>Hide answers and start</Button>
        </div>
      </div>
    );
  }

  if (!fact || currentIndex === undefined) {
    const firstTry = state.firstTry.length;
    return (
      <div className="animate-rise space-y-4">
        <p className="text-lg font-extrabold text-foreground">
          {firstTry} of {RECALL_FACTS.length} on the first try.
        </p>
        <p className="text-sm text-muted-foreground">
          {state.missed.length > 0
            ? "The ones you missed came back and you got them. That second pull is what makes them stick. Try again tomorrow without looking."
            : "A clean run. Try again tomorrow: the gap is what builds the memory."}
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

  const answered = RECALL_FACTS.length - new Set(state.queue).size;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setLast(isCorrectAnswer(answer, fact));
    setPhase("result");
  };
  const next = () => {
    setState((s) => answerRecall(s, last === true));
    setAnswer("");
    setLast(null);
    setPhase("ask");
  };

  const retry = state.missed.includes(currentIndex);

  return (
    <div className="space-y-4">
      <StudyProgress
        current={answered}
        total={RECALL_FACTS.length}
        label={`${answered} of ${RECALL_FACTS.length} recalled${retry ? " · second try" : ""}`}
      />
      <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4 text-center">
        <div className="w-full max-w-sm space-y-3">
          <p className="text-lg font-extrabold text-foreground">{fact.question}</p>
          {phase === "ask" ? (
            <form onSubmit={submit} className="space-y-3 text-left">
              <AuthField
                label="Your answer, before you look"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                autoComplete="off"
                autoFocus
                maxLength={60}
              />
              <Button type="submit" className="w-full" disabled={!answer.trim()}>
                Check
              </Button>
            </form>
          ) : (
            <div className="animate-rise space-y-1.5">
              <p
                aria-live="polite"
                className={cn(
                  "font-display text-2xl font-extrabold",
                  last ? "text-primary" : "text-destructive",
                )}
              >
                {fact.answer}
              </p>
              <p className="text-sm font-bold text-foreground">
                {last ? "You pulled it from memory." : "Not this time. It will come back soon."}
              </p>
            </div>
          )}
        </div>
      </div>
      {phase === "result" ? (
        <div className="flex justify-end">
          <Button onClick={next}>Continue</Button>
        </div>
      ) : null}
    </div>
  );
}
