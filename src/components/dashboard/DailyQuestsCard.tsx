import { Check, Coins, ListChecks } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { CompletedSession } from "@/lib/data/activity";
import type { DayKey } from "@/lib/data/stats";
import { claimedToday, claimQuest, walletStore } from "@/lib/goals/coins";
import { useI18n } from "@/lib/i18n/preferences";
import { questProgress, QUEST_REWARD } from "@/lib/training/quests";
import { cn } from "@/lib/utils";

interface Props {
  sessions: readonly CompletedSession[];
  timeZone: string;
  today: DayKey;
}

/** Three small goals for today. Each one finished can be claimed once for a few coins. */
export function DailyQuestsCard({ sessions, timeZone, today }: Props) {
  const { t } = useI18n();
  const [wallet, setWallet] = walletStore.useValue();
  const quests = questProgress(sessions, timeZone, today);
  const claimed = claimedToday(wallet, today);

  return (
    <section aria-labelledby="quests-title" className="panel space-y-3 p-5 md:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
          <ListChecks className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="quests-title" className="text-xl font-extrabold text-foreground">
            {t("quest.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("quest.desc", { n: QUEST_REWARD })}</p>
        </div>
      </div>
      <ul className="space-y-2">
        {quests.map((q) => {
          const isClaimed = claimed.includes(q.kind);
          return (
            <li
              key={q.kind}
              className={cn(
                "flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 bg-card px-3 py-2",
                q.done && !isClaimed ? "border-primary" : "border-border",
              )}
            >
              <p className="text-sm font-bold text-foreground">
                {t(`quest.kind.${q.kind}` as "quest.kind.sessions", { n: q.target })}
                <span className="ml-2 text-xs font-semibold text-muted-foreground">
                  {q.value}/{q.target}
                </span>
              </p>
              {isClaimed ? (
                <span className="flex items-center gap-1 text-xs font-bold text-muted-foreground">
                  <Check className="size-4 text-primary" aria-hidden="true" />
                  {t("quest.claimed")}
                </span>
              ) : (
                <Button
                  size="sm"
                  variant="soft"
                  disabled={!q.done}
                  onClick={() => {
                    const next = claimQuest(wallet, today, q.kind, QUEST_REWARD);
                    if (next) {
                      setWallet(next);
                      toast.success(t("quest.toast", { n: QUEST_REWARD }));
                    }
                  }}
                >
                  <Coins aria-hidden="true" />
                  {QUEST_REWARD}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
