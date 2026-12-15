import { Crosshair } from "lucide-react";

import { Button } from "@/components/ui/button";
import { trainingCategories, type TrainingCategoryId } from "@/config/training";
import type { CompletedSession } from "@/lib/data/activity";
import { useI18n } from "@/lib/i18n/preferences";
import { weakestGame } from "@/lib/training/reinforce";

/** Points at the game where your recent accuracy is lowest, because that is where practice pays most. */
export function ReinforceCard({
  sessions,
  onStart,
}: {
  sessions: readonly CompletedSession[];
  onStart: (id: TrainingCategoryId) => void;
}) {
  const { t, tt } = useI18n();
  const weak = weakestGame(
    sessions,
    trainingCategories.map((c) => c.id),
  );
  if (!weak) return null;
  const category = trainingCategories.find((c) => c.id === weak.id);
  if (!category) return null;

  return (
    <section
      aria-labelledby="reinforce-title"
      className="panel flex flex-wrap items-center justify-between gap-3 p-4 md:p-5"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
          <Crosshair className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="reinforce-title" className="text-lg font-extrabold text-foreground">
            {t("reinforce.title")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("reinforce.text", {
              game: tt(`train.${category.id}.name`, category.name),
              pct: weak.percent,
            })}
          </p>
        </div>
      </div>
      <Button size="sm" onClick={() => onStart(category.id)}>
        {t("reinforce.go")}
      </Button>
    </section>
  );
}
