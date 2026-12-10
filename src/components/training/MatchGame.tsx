import { useEffect, useState } from "react";

import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import type { TrainingLevel, TrainingResult } from "@/lib/training/exercises";
import { makeDeck, matchColumns, matchResult, MATCH_LEVELS } from "@/lib/training/extra";
import { matchTier } from "@/lib/training/tiers";
import { cn } from "@/lib/utils";

type Phase = "ready" | "play";

/** Flip two cards at a time and find every pair. Fewer wrong tries means a better score. */
export function MatchGame({
  level,
  tier,
  onFinish,
}: {
  level: TrainingLevel;
  /** Climb mode: when set, the difficulty comes from this tier instead of the level. */
  tier?: number;
  onFinish: (result: TrainingResult) => void;
}) {
  const { t } = useI18n();
  const cfg = tier ? matchTier(tier) : MATCH_LEVELS[level];
  const [deck] = useState(() => makeDeck(cfg.pairs));
  const [phase, setPhase] = useState<Phase>("ready");
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [misses, setMisses] = useState(0);

  const pairs = deck.length / 2;
  const done = found.size === pairs;

  // Two cards face up: keep them if they match, flip them back after a moment if not.
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open.map((id) => deck.find((c) => c.id === id));
    if (!a || !b) return;
    if (a.symbol === b.symbol) {
      setFound((prev) => new Set(prev).add(a.symbol));
      setOpen([]);
      return;
    }
    setMisses((n) => n + 1);
    const timer = window.setTimeout(() => setOpen([]), 800);
    return () => window.clearTimeout(timer);
  }, [open, deck]);

  const flip = (id: number) => {
    if (open.length >= 2 || open.includes(id)) return;
    setOpen([...open, id]);
  };

  const columns = matchColumns(deck.length);

  return (
    <div className="space-y-4">
      <StudyProgress
        current={found.size}
        total={pairs}
        label={t("tr.match.status", { found: found.size, total: pairs, misses })}
      />
      {phase === "ready" ? (
        <div className="grid min-h-40 place-items-center rounded-2xl bg-surface-2 p-4">
          <div className="space-y-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {t("tr.match.ready", { pairs })}
            </p>
            <Button onClick={() => setPhase("play")}>{t("tr.match.start")}</Button>
          </div>
        </div>
      ) : (
        <>
          <ul
            className="mx-auto grid w-full max-w-md gap-2"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {deck.map((card, index) => {
              const faceUp = open.includes(card.id) || found.has(card.symbol);
              return (
                <li key={card.id}>
                  <button
                    type="button"
                    onClick={() => flip(card.id)}
                    disabled={faceUp}
                    aria-label={
                      faceUp
                        ? t("tr.match.cardUp", { n: index + 1, symbol: card.symbol })
                        : t("tr.match.card", { n: index + 1 })
                    }
                    className={cn(
                      "grid aspect-square w-full place-items-center rounded-xl border-2 text-2xl transition-[background-color,border-color,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 sm:text-3xl",
                      faceUp
                        ? "border-primary/60 bg-card"
                        : "border-border bg-surface-2 hover:border-primary active:scale-95",
                      found.has(card.symbol) && "opacity-70",
                    )}
                  >
                    {faceUp ? (
                      card.symbol
                    ) : (
                      <span aria-hidden="true" className="text-muted-foreground">
                        ?
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p aria-live="polite" className="sr-only">
            {t("tr.match.status", { found: found.size, total: pairs, misses })}
          </p>
          {done ? (
            <div className="flex justify-end">
              <Button onClick={() => onFinish(matchResult(pairs, misses))}>
                {t("tr.seeResults")}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
