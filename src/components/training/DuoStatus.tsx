import { useQuery } from "@tanstack/react-query";
import { Coins, Flame } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { duoScoresQuery } from "@/lib/data/duo";
import { activeDays, duoStreak, duoWeek, DUO_REWARD, DUO_WEEK_TARGET } from "@/lib/data/duoLogic";
import { weekKey } from "@/lib/data/rivals";
import type { DayKey } from "@/lib/data/stats";
import { claimReward, walletStore } from "@/lib/goals/coins";
import { useI18n } from "@/lib/i18n/preferences";

/** Under each friend: the streak you keep together and the shared weekly mission. */
export function DuoStatus({
  userId,
  friendId,
  nickname,
  today,
}: {
  userId: string;
  friendId: string;
  nickname: string;
  today: DayKey;
}) {
  const { t } = useI18n();
  const { data } = useQuery(duoScoresQuery(userId, friendId, today));
  const [wallet, setWallet] = walletStore.useValue();
  if (!data) return null;
  const streak = duoStreak(activeDays(data.mine), activeDays(data.theirs), today);
  const week = duoWeek(data.mine, data.theirs, today);
  const claimId = `duo:${friendId}:${weekKey(today)}`;
  const claimed = wallet.rewardsClaimed.includes(claimId);

  return (
    <div className="w-full space-y-1 rounded-xl bg-surface-2 px-3 py-2 text-[13px]">
      <p className="flex items-center gap-1.5 font-bold text-foreground">
        <Flame className="size-4 text-primary" aria-hidden="true" />
        {streak > 0
          ? t("duo.streak", { n: streak, nick: nickname })
          : t("duo.noStreak", { nick: nickname })}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground">
          {t("duo.mission", {
            total: Math.min(week.total, DUO_WEEK_TARGET),
            target: DUO_WEEK_TARGET,
          })}
        </p>
        {week.done && !claimed ? (
          <Button
            size="sm"
            variant="soft"
            onClick={() => {
              const next = claimReward(wallet, claimId, DUO_REWARD);
              if (next) {
                setWallet(next);
                toast.success(t("duo.toast", { n: DUO_REWARD }));
              }
            }}
          >
            <Coins aria-hidden="true" />
            {DUO_REWARD}
          </Button>
        ) : claimed ? (
          <span className="font-bold text-primary">{t("quest.claimed")}</span>
        ) : null}
      </div>
    </div>
  );
}
