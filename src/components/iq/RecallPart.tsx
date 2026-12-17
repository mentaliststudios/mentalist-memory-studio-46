import { useEffect, useState } from "react";

import { ChoicePart } from "@/components/iq/ChoicePart";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import { choiceIndex } from "@/lib/iq/build";
import { makeRecallRound, RECALL_STUDY_SECONDS } from "@/lib/iq/recall";

/** Study symbol-and-code pairs for a short time, then pick the code that went with each symbol. */
export function RecallPart({ onDone }: { onDone: (index: number) => void }) {
  const { t } = useI18n();
  const [round] = useState(() => makeRecallRound(Math.random));
  const [phase, setPhase] = useState<"study" | "ask">("study");

  useEffect(() => {
    if (phase !== "study") return;
    const id = window.setTimeout(() => setPhase("ask"), RECALL_STUDY_SECONDS * 1000);
    return () => window.clearTimeout(id);
  }, [phase]);

  if (phase === "ask") {
    return (
      <ChoicePart
        items={round.items}
        onDone={(answers) => onDone(choiceIndex(round.items, answers))}
      />
    );
  }
  return (
    <section className="panel animate-rise space-y-5 p-6">
      <h2 className="text-xl font-extrabold text-foreground">{t("iq.recall.study")}</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label={t("iq.recall.pairs")}>
        {round.pairs.map((pair) => (
          <li
            key={pair.symbol}
            className="flex items-center justify-center gap-3 rounded-2xl bg-surface-2 px-3 py-4 text-3xl font-extrabold text-foreground"
          >
            <span className="text-primary" aria-hidden="true">
              {pair.symbol}
            </span>
            <span>{pair.code}</span>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">
        {t("iq.recall.hint", { seconds: RECALL_STUDY_SECONDS })}
      </p>
      <Button onClick={() => setPhase("ask")}>{t("iq.recall.ready")}</Button>
    </section>
  );
}
