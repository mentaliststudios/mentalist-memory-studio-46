import { ArtImage } from "@/components/common/ArtImage";
import { Coins, Gift, ShieldPlus } from "lucide-react";
import { useState } from "react";

import { ChestOpener } from "@/components/dashboard/ChestOpener";
import { Button } from "@/components/ui/button";
import { accentStyles, type Accent } from "@/lib/accents";
import { walletStore } from "@/lib/goals/coins";
import {
  chestsOf,
  grantChest,
  openStoredChest,
  pendingGrants,
  RARITIES,
  type ChestReward,
  type Rarity,
} from "@/lib/goals/chests";
import type { Return } from "@/lib/goals/comeback";
import { useI18n } from "@/lib/i18n/preferences";
import { DIVISIONS } from "@/lib/training/division";
import { cn } from "@/lib/utils";

const ACCENT: Record<Rarity, Accent> = {
  common: "mint",
  rare: "sun",
  epic: "blush",
  legendary: "brand",
};

interface Props {
  streakBest: number;
  weeksCleared: number;
  achievements: number;
  promotions?: readonly { week: string; to: number }[];
  returns?: readonly Return[];
}

/** Chests of four rarities, earned from milestones and opened for coins and streak freezes. */
export function ChestsCard({ streakBest, weeksCleared, achievements, promotions, returns }: Props) {
  const { t } = useI18n();
  const [opening, setOpening] = useState<{ rarity: Rarity; reward: ChestReward } | null>(null);
  const [wallet, setWallet] = walletStore.useValue();
  const counts = chestsOf(wallet);
  const grants = pendingGrants(
    { streakBest, weeksCleared, achievements, promotions, returns },
    wallet,
  );

  return (
    <section aria-labelledby="chests-title" className="panel space-y-4 p-5 md:p-6">
      <div className="flex items-start gap-3">
        <ArtImage
          name="icon-gift"
          className="size-12 shrink-0 object-contain"
          fallback={
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
              <Gift className="size-5" aria-hidden="true" />
            </span>
          }
        />
        <div>
          <h2 id="chests-title" className="text-xl font-extrabold text-foreground">
            {t("chest.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("chest.desc")}</p>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {RARITIES.map((rarity) => (
          <li
            key={rarity}
            className={cn(
              "space-y-2 rounded-xl border-2 bg-card p-3 text-center",
              counts[rarity] > 0 ? "border-primary" : "border-border",
            )}
          >
            <span
              className={cn(
                "mx-auto grid size-10 place-items-center rounded-xl",
                accentStyles[ACCENT[rarity]].icon,
              )}
            >
              <Gift className="size-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-extrabold text-foreground">
              {t(`chest.r.${rarity}` as "chest.r.common")} · {counts[rarity]}
            </p>
            <Button
              size="sm"
              variant="soft"
              disabled={counts[rarity] === 0}
              onClick={() => {
                const opened = openStoredChest(wallet, rarity);
                if (!opened) return;
                setWallet(opened.wallet);
                setOpening({ rarity, reward: opened.reward });
              }}
            >
              {t("cel.chestOpen")}
            </Button>
          </li>
        ))}
      </ul>

      {grants.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-bold text-foreground">{t("chest.ready")}</p>
          <ul className="space-y-1.5">
            {grants.slice(0, 5).map((g) => (
              <li
                key={g.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-primary px-3 py-2 text-sm"
              >
                <span className="font-semibold text-foreground">
                  {t(`chest.from.${g.kind}` as "chest.from.streak", {
                    n: g.n,
                    league: t(`div.id.${DIVISIONS[g.n] ?? "bronze"}` as "div.id.bronze"),
                  })}
                  <span className="ml-2 text-xs font-bold text-primary">
                    {t(`chest.r.${g.rarity}` as "chest.r.common")}
                  </span>
                </span>
                <Button
                  size="sm"
                  onClick={() => {
                    const next = grantChest(wallet, g.id, g.rarity);
                    if (next) setWallet(next);
                  }}
                >
                  {t("chest.collect")}
                </Button>
              </li>
            ))}
          </ul>
          {grants.length > 5 ? (
            <p className="text-xs text-muted-foreground">
              {t("chest.more", { n: grants.length - 5 })}
            </p>
          ) : null}
        </div>
      ) : (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Coins className="size-4" aria-hidden="true" />
          <ShieldPlus className="size-4" aria-hidden="true" />
          {t("chest.hint")}
        </p>
      )}
      <ChestOpener chest={opening} onClose={() => setOpening(null)} />
    </section>
  );
}
