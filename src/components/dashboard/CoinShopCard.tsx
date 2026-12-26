import { ArtImage } from "@/components/common/ArtImage";
import { useEffect } from "react";
import { Coins, Snowflake, Wrench } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { DayKey } from "@/lib/data/stats";
import {
  balanceOf,
  buyFreeze,
  buyRepair,
  FREEZE_PRICE,
  repairableDays,
  repairPrice,
  syncPeak,
  walletStore,
} from "@/lib/goals/coins";
import { freezeStore } from "@/lib/goals/freeze";
import { useI18n } from "@/lib/i18n/preferences";

interface Props {
  /** Total coins earned from saved activity. */
  earned: number;
  today: DayKey;
  practicedDays: ReadonlySet<DayKey>;
}

/** Coins earned by practicing, spent on streak freezes and repairs. Kept on this device. */
export function CoinShopCard({ earned, today, practicedDays }: Props) {
  const { t } = useI18n();
  const [wallet, setWallet] = walletStore.useValue();
  const [frozen] = freezeStore.useValue();

  useEffect(() => {
    const next = syncPeak(wallet, earned);
    if (next !== wallet) setWallet(next);
  }, [earned, wallet, setWallet]);

  const balance = balanceOf(syncPeak(wallet, earned));
  const live = syncPeak(wallet, earned);
  const gap = repairableDays(practicedDays, [...frozen, ...wallet.repaired], today);
  const repairCost = repairPrice(gap);

  return (
    <section aria-labelledby="shop-title" className="panel space-y-4 p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="shop-title" className="text-xl font-extrabold text-foreground">
            {t("coin.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("coin.how")}</p>
        </div>
        <p
          className="flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-2 text-lg font-extrabold text-foreground"
          aria-label={t("coin.balanceAria", { n: balance })}
        >
          <ArtImage
            name="icon-coin"
            className="size-7 object-contain"
            fallback={<Coins className="size-5 text-primary" aria-hidden="true" />}
          />
          {balance}
        </p>
      </div>

      <ul className="space-y-2">
        <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-3">
          <div className="flex items-start gap-2">
            <ArtImage
              name="icon-freeze"
              className="mt-0.5 size-6 object-contain"
              fallback={<Snowflake className="mt-0.5 size-4 text-primary" aria-hidden="true" />}
            />
            <div>
              <p className="text-sm font-bold text-foreground">{t("coin.freeze")}</p>
              <p className="text-xs text-muted-foreground">
                {t("coin.freezeHave", { n: wallet.extraFreezes })}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="soft"
            disabled={balance < FREEZE_PRICE}
            onClick={() => {
              const next = buyFreeze(live);
              if (next) setWallet(next);
            }}
          >
            <Coins aria-hidden="true" />
            {FREEZE_PRICE}
          </Button>
        </li>
        <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-3">
          <div className="flex items-start gap-2">
            <Wrench className="mt-0.5 size-4 text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-foreground">{t("coin.repair")}</p>
              <p className="text-xs text-muted-foreground">
                {gap.length > 0 ? t("coin.repairDays", { n: gap.length }) : t("coin.repairNone")}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="soft"
            disabled={gap.length === 0 || balance < repairCost}
            onClick={() => {
              const next = buyRepair(live, gap);
              if (next) setWallet(next);
            }}
          >
            <Coins aria-hidden="true" />
            {gap.length > 0 ? repairCost : "—"}
          </Button>
        </li>
      </ul>
    </section>
  );
}
