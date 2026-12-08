import { useRef, useState } from "react";
import { toast } from "sonner";

import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import type { MethodSpace } from "@/config/methodSpaces";
import { friendlyDataError } from "@/lib/data/errors";
import { useLogReviewSession, useReviewMethodItem, type MethodItem } from "@/lib/data/methodItems";
import { useI18n } from "@/lib/i18n/preferences";
import type { MessageKey } from "@/lib/i18n";
import type { ReviewRating } from "@/lib/palace/scheduling";

const RATINGS: {
  rating: ReviewRating;
  label: MessageKey;
  variant: "outline" | "soft" | "default";
}[] = [
  { rating: "again", label: "mw.r.again", variant: "outline" },
  { rating: "hard", label: "mw.r.hard", variant: "outline" },
  { rating: "good", label: "mw.r.good", variant: "soft" },
  { rating: "easy", label: "mw.r.easy", variant: "default" },
];

interface Props {
  userId: string;
  techniqueId: string;
  spec: MethodSpace;
  /** The items to go through. Captured when the review starts. */
  deck: MethodItem[];
  /** Show the answer first and ask for the prompt. */
  reverse?: boolean;
  onExit: () => void;
}

/** Try to recall from the prompt, reveal, rate honestly. Forgotten items come back once more. */
export function MethodReview({ userId, techniqueId, spec, deck, reverse = false, onExit }: Props) {
  const { t, tk } = useI18n();
  const review = useReviewMethodItem(userId, techniqueId);
  const log = useLogReviewSession(userId, techniqueId);
  const startedAt = useRef(new Date());
  const [queue, setQueue] = useState(deck);
  const [revealed, setRevealed] = useState(false);
  const [retried, setRetried] = useState<Set<string>>(new Set());
  const [stats, setStats] = useState({ done: 0, good: 0 });
  const [finished, setFinished] = useState(false);

  const current = queue[0];
  const total = deck.length;
  const shown = current ? (reverse ? current.answer : current.prompt) : "";
  const hidden = current ? (reverse ? current.prompt : current.answer) : "";

  const rate = async (rating: ReviewRating) => {
    if (!current || review.isPending) return;
    try {
      await review.mutateAsync({ item: current, rating });
    } catch (error) {
      toast.error(tk(friendlyDataError(error)) ?? "");
      return;
    }
    const knew = rating !== "again";
    const again = !knew && !retried.has(current.id);
    const rest = queue.slice(1);
    const nextQueue = again ? [...rest, current] : rest;
    if (again) setRetried(new Set(retried).add(current.id));
    const nextStats = {
      done: stats.done + (again ? 0 : 1),
      good: stats.good + (knew && !retried.has(current.id) ? 1 : 0),
    };
    setStats(nextStats);
    setQueue(nextQueue);
    setRevealed(false);
    if (nextQueue.length === 0) {
      setFinished(true);
      log.mutate({ startedAt: startedAt.current, total, correct: nextStats.good });
    }
  };

  if (finished || !current) {
    return (
      <div className="panel animate-rise space-y-4 p-6 text-center">
        <p className="text-xl font-extrabold text-foreground">
          {t("mw.r.result", { good: stats.good, total })}
        </p>
        <p className="text-sm text-muted-foreground">{t("mw.r.resultText")}</p>
        <Button onClick={onExit}>{t("mw.r.back", { plural: spec.plural })}</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <StudyProgress
        current={stats.done}
        total={total}
        label={`${t("mw.r.progress", { done: stats.done, total })}${
          retried.has(current.id) ? ` · ${t("mw.r.second")}` : ""
        }`}
      />
      <div className="panel space-y-4 p-6 text-center">
        <p className="text-sm font-semibold text-muted-foreground">
          {reverse ? t("mw.r.reverseLead") : spec.reviewLead}
        </p>
        <p className="break-words font-display text-2xl font-extrabold text-foreground">{shown}</p>
        {revealed ? (
          <div className="animate-rise space-y-2">
            <p className="break-words text-xl font-extrabold text-primary">{hidden}</p>
            {current.notes ? (
              <p className="break-words text-sm text-muted-foreground">{current.notes}</p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{t("mw.r.say")}</p>
        )}
      </div>
      {revealed ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {RATINGS.map(({ rating, label, variant }) => (
            <Button
              key={rating}
              variant={variant}
              disabled={review.isPending}
              onClick={() => void rate(rating)}
            >
              {t(label)}
            </Button>
          ))}
        </div>
      ) : (
        <Button className="w-full" onClick={() => setRevealed(true)}>
          {t("mw.r.show")}
        </Button>
      )}
    </div>
  );
}
