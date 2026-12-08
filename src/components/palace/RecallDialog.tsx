import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { MemoryImage } from "@/components/palace/MemoryImage";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { friendlyDataError } from "@/lib/data/errors";
import { useRecordReview } from "@/lib/data/reviews";
import type { MessageKey } from "@/lib/i18n";
import { tallyRatings, type RecallCard, type RecallRating } from "@/lib/palace/study";
import { MEMORY_RECALL_MAX_LENGTH } from "@/lib/data/validation";
import { useI18n } from "@/lib/i18n/preferences";

interface RecallDialogProps {
  open: boolean;
  userId: string;
  deck: RecallCard[];
  /** Line under the title. */
  description: string;
  title?: string;
  onClose: () => void;
}

const RATINGS: { rating: RecallRating; label: MessageKey; className: string }[] = [
  {
    rating: "again",
    label: "mw.r.again",
    className: "bg-destructive/10 text-destructive hover:bg-destructive/15",
  },
  { rating: "hard", label: "mw.r.hard", className: "bg-surface-2 text-foreground hover:bg-border" },
  { rating: "good", label: "mw.r.good", className: "bg-surface-2 text-foreground hover:bg-border" },
  {
    rating: "easy",
    label: "mw.r.easy",
    className: "bg-mint/50 text-mint-foreground hover:bg-mint/70",
  },
];

function RecallSession({
  userId,
  deck,
  onClose,
}: {
  userId: string;
  deck: RecallCard[];
  onClose: () => void;
}) {
  const { t, tp, tk } = useI18n();
  const record = useRecordReview(userId);
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [ratings, setRatings] = useState<RecallRating[]>([]);
  const startedAt = useRef(Date.now());
  const attemptRef = useRef<HTMLTextAreaElement>(null);
  const card = deck[index];

  useEffect(() => {
    startedAt.current = Date.now();
    attemptRef.current?.focus();
  }, [index]);

  if (!card) {
    const tally = tallyRatings(ratings);
    return (
      <div className="space-y-5">
        <div className="rounded-xl bg-surface-2 p-4">
          <p className="text-lg font-extrabold text-foreground">
            {tp("pal.rc.reviewed", ratings.length)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("pal.rc.tally", {
              good: tally.easy + tally.good,
              hard: tally.hard,
              again: tally.again,
            })}
          </p>
        </div>
        <div className="flex justify-end">
          <Button onClick={onClose}>{t("pal.rc.done")}</Button>
        </div>
      </div>
    );
  }

  const reveal = () => setRevealed(true);

  async function rate(rating: RecallRating) {
    if (!card) return;
    try {
      await record.mutateAsync({
        memoryId: card.memory.id,
        rating,
        responseTimeMs: Date.now() - startedAt.current,
      });
      setRatings((prev) => [...prev, rating]);
      setIndex((i) => i + 1);
      setAttempt("");
      setRevealed(false);
    } catch (error) {
      toast.error(tk(friendlyDataError(error)) ?? "");
    }
  }

  const hasAttempt = attempt.trim().length > 0;

  return (
    <div className="space-y-5">
      <StudyProgress
        current={index}
        total={deck.length}
        label={t("pal.rc.memory", { n: index + 1, total: deck.length })}
      />
      <div>
        <p className="text-[13px] font-bold text-primary [overflow-wrap:anywhere]">
          {card.roomName} · {card.stopName}
        </p>
        <h3 className="mt-1 text-xl font-extrabold text-foreground [overflow-wrap:anywhere]">
          {card.prompt}
        </h3>
      </div>

      {revealed ? (
        <div aria-live="polite" className="space-y-4">
          {attempt.trim() ? (
            <div className="rounded-xl border border-border p-4">
              <p className="text-[13px] font-bold text-muted-foreground">
                {t("pal.rc.yourAnswer")}
              </p>
              <p className="text-[15px] text-foreground [overflow-wrap:anywhere]">
                {attempt.trim()}
              </p>
            </div>
          ) : null}
          <div className="space-y-2 rounded-xl bg-surface-2 p-4">
            <p className="text-[13px] font-bold text-primary">{t("pal.mf.a")}</p>
            <p className="text-lg font-bold text-foreground [overflow-wrap:anywhere]">
              {card.answer}
            </p>
            {card.memory.imagePath ? (
              <MemoryImage
                path={card.memory.imagePath}
                alt={card.memory.visualAssociation ?? card.memory.title}
                className="max-h-48 w-full"
              />
            ) : null}
            {card.memory.visualAssociation ? (
              <p className="text-[15px] text-muted-foreground [overflow-wrap:anywhere]">
                {t("pal.w.picture")} {card.memory.visualAssociation}
              </p>
            ) : null}
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-foreground">{t("pal.rc.how")}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {RATINGS.map(({ rating, label, className }) => (
                <button
                  key={rating}
                  type="button"
                  disabled={record.isPending}
                  onClick={() => void rate(rating)}
                  className={`h-11 rounded-xl text-sm font-bold transition-[background-color,transform] duration-150 active:scale-[0.97] disabled:opacity-60 ${className}`}
                >
                  {t(label)}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <label htmlFor="recall-attempt" className="text-sm font-bold text-foreground">
            {t("pal.rc.try")}
          </label>
          <textarea
            id="recall-attempt"
            ref={attemptRef}
            value={attempt}
            onChange={(event) => setAttempt(event.target.value)}
            maxLength={MEMORY_RECALL_MAX_LENGTH}
            placeholder={t("pal.rc.typePh")}
            className="min-h-20 w-full resize-y rounded-xl border-2 border-border bg-card px-4 py-3 text-base text-foreground transition-colors placeholder:text-muted-foreground/70 hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="ghost" onClick={reveal}>
              {t("pal.rc.cant")}
            </Button>
            <Button onClick={reveal} disabled={!hasAttempt}>
              {t("pal.rc.check")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Recall mode: you see the place and the question, try first, and only then see the answer. */
export function RecallDialog({
  open,
  userId,
  deck,
  description,
  title,
  onClose,
}: RecallDialogProps) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{title ?? t("pal.d.recall")}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {open ? <RecallSession userId={userId} deck={deck} onClose={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}
