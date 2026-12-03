import { useQuery } from "@tanstack/react-query";
import { CircleCheck, RotateCcw } from "lucide-react";
import { useState } from "react";

import { RecallDialog } from "@/components/palace/RecallDialog";
import { Button } from "@/components/ui/button";
import { dueReviewsQuery } from "@/lib/data/reviews";
import { pluralize } from "@/lib/data/stats";

/** Dashboard card: memories that are due for review, and a button to start. Hidden until there is something to review. */
export function ReviewPanel({ userId }: { userId: string }) {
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
            Spaced review
          </p>
          <h2 id="review-title" className="mt-1 text-xl font-extrabold text-foreground md:text-2xl">
            {totalDue
              ? `${pluralize(totalDue, "memory", "memories")} to review`
              : "You're all caught up"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {totalDue
              ? cards.length < totalDue
                ? `Start with ${cards.length} now. The rest will be here after.`
                : "Reviewing right before you would forget is what makes memories last."
              : "Your next reviews will show up here when they are due."}
          </p>
        </div>
        {totalDue ? (
          <Button size="lg" onClick={() => setOpen(true)}>
            <RotateCcw aria-hidden="true" /> Start review
          </Button>
        ) : (
          <CircleCheck className="size-8 text-mint-foreground" aria-hidden="true" />
        )}
      </div>
      <RecallDialog
        open={open}
        userId={userId}
        deck={cards}
        title="Review"
        description="Try to remember each one before the answer appears."
        onClose={() => setOpen(false)}
      />
    </section>
  );
}
