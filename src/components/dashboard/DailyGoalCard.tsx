import { Check, Gift, Snowflake, Target } from "lucide-react";

import { useState } from "react";

import { ChestOpener } from "@/components/dashboard/ChestOpener";
import { Button } from "@/components/ui/button";
import type { ChestReward, Rarity } from "@/lib/goals/chests";
import type { DayKey } from "@/lib/data/stats";
import {
  chestReady,
  chestReward,
  DAILY_CHEST_XP,
  openChest,
  useExtraFreeze,
  walletStore,
} from "@/lib/goals/coins";
import { freezableDay, freezeStore, freezesLeft } from "@/lib/goals/freeze";
import { GOAL_OPTIONS, goalProgress, goalStore } from "@/lib/goals/goal";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

interface Props {
  /** Sessions finished today. */
  done: number;
  today: DayKey;
  practicedDays: ReadonlySet<DayKey>;
}

const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** A goal you choose, a ring that fills, and a streak freeze for one missed day. */
export function DailyGoalCard({ done, today, practicedDays }: Props) {
  const { t } = useI18n();
  const [goal, setGoal] = goalStore.useValue();
  const [frozen, setFrozen] = freezeStore.useValue();
  const progress = goalProgress(done, goal);
  const [opening, setOpening] = useState<{ rarity: Rarity; reward: ChestReward } | null>(null);
  const [wallet, setWallet] = walletStore.useValue();
  const canFreeze = freezableDay(practicedDays, frozen, today, wallet.extraFreezes);
  const monthlyLeft = freezesLeft(frozen, today);

  return (
    <section aria-labelledby="goal-title" className="panel space-y-4 p-5 md:p-6">
      <div className="flex items-center gap-4">
        <div className="relative size-20 shrink-0">
          <svg viewBox="0 0 80 80" className="size-20 -rotate-90" aria-hidden="true">
            <circle
              cx="40"
              cy="40"
              r={RADIUS}
              fill="none"
              strokeWidth="8"
              className="stroke-border"
            />
            <circle
              cx="40"
              cy="40"
              r={RADIUS}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              className="stroke-primary transition-[stroke-dashoffset] duration-300 ease-out"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress.ratio)}
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-primary">
            {progress.reached ? (
              <Check className="size-7" aria-hidden="true" />
            ) : (
              <Target className="size-7" aria-hidden="true" />
            )}
          </span>
        </div>
        <div>
          <h2 id="goal-title" className="text-xl font-extrabold text-foreground">
            {t("goal.title")}
          </h2>
          <p className="text-sm font-bold text-foreground" aria-live="polite">
            {t("goal.progress", { done: Math.min(done, 99), goal: progress.goal })}
          </p>
          <p className="text-sm text-muted-foreground">
            {progress.reached ? t("goal.reached") : t("goal.keepGoing")}
          </p>
        </div>
      </div>

      <div role="group" aria-label={t("goal.set")} className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-muted-foreground">{t("goal.set")}</span>
        {GOAL_OPTIONS.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={goal === n}
            onClick={() => setGoal(n)}
            className={cn(
              "size-9 rounded-xl border-2 text-sm font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25",
              goal === n
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border bg-card text-muted-foreground hover:border-border-strong",
            )}
          >
            {n}
          </button>
        ))}
      </div>

      {progress.reached && chestReady(wallet, today) ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-primary bg-primary/10 p-3">
          <p className="text-sm font-bold text-foreground">{t("cel.chestReady")}</p>
          <Button
            size="sm"
            onClick={() => {
              const next = openChest(wallet, today);
              if (next) {
                setWallet(next);
                setOpening({
                  rarity: "common",
                  reward: { coins: chestReward(today), xp: DAILY_CHEST_XP, freezes: 0, boosts: 0 },
                });
              }
            }}
          >
            <Gift aria-hidden="true" />
            {t("cel.chestOpen")}
          </Button>
        </div>
      ) : null}

      {canFreeze ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-3">
          <p className="text-sm text-muted-foreground">{t("goal.freezeHint")}</p>
          <Button
            size="sm"
            variant="soft"
            onClick={() => {
              if (monthlyLeft === 0) setWallet(useExtraFreeze(wallet));
              setFrozen([...frozen, canFreeze]);
            }}
          >
            <Snowflake aria-hidden="true" />
            {t("goal.freeze", { n: monthlyLeft + wallet.extraFreezes })}
          </Button>
        </div>
      ) : null}
      <ChestOpener chest={opening} onClose={() => setOpening(null)} />
    </section>
  );
}
