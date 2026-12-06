import { useQuery } from "@tanstack/react-query";
import { CircleCheck, RotateCcw } from "lucide-react";
import { useState } from "react";

import { RecallDialog } from "@/components/palace/RecallDialog";
import { Button } from "@/components/ui/button";
import { dueReviewsQuery } from "@/lib/data/reviews";
import { useI18n } from "@/lib/i18n/preferences";

/** Dashboard card: memories that are due for review, and a button to start. Hidden until there is something to review. */
export function ReviewPanel({ userId }: { userId: string }) {
  const { t, tp } = useI18n();
  const { data } = useQuery(dueReviewsQuery(userId));
  const [open, setOpen] = useState(false);

  // Loading, failed, or no memories yet: stay out of the way.
  if (!data || data.memoryCount === 0) return null;

  const { cards, totalDue } = data;

  return (
    <section aria-labelledby="review-title" className="panel p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-extrabold tracking-[0.14em] text-primary uppercase">
            {t("review.eyebrow")}
          </p>
          <h2 id="review-title" className="mt-1 text-xl font-extrabold text-foreground md:text-2xl">
            {totalDue ? tp("review.toReview", totalDue) : t("review.caughtUp")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {totalDue
              ? cards.length < totalDue
                ? t("review.startWith", { count: cards.length })
                : t("review.why")
              : t("review.next")}
          </p>
        </div>
        {totalDue ? (
          <Button size="lg" onClick={() => setOpen(true)}>
            <RotateCcw aria-hidden="true" /> {t("review.start")}
          </Button>
        ) : (
          <CircleCheck className="size-8 text-mint-foreground" aria-hidden="true" />
        )}
      </div>
      <RecallDialog
        open={open}
        userId={userId}
        deck={cards}
        title={t("review.dialogTitle")}
        description={t("review.dialogText")}
        onClose={() => setOpen(false)}
      />
    </section>
  );
}
