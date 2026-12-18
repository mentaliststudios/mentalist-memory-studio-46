import { Coins, Eye } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { DayKey } from "@/lib/data/stats";
import { claimedToday, claimQuest, walletStore } from "@/lib/goals/coins";
import { useI18n } from "@/lib/i18n/preferences";
import { trickAnswerOk, trickFor, TRICK_ID, TRICK_REWARD } from "@/lib/training/mindTrick";

/** A daily mind-reading trick done with arithmetic: no powers, just a pattern that is easy to spot. */
export function MindTrickCard({ today }: { today: DayKey }) {
  const { t } = useI18n();
  const [wallet, setWallet] = walletStore.useValue();
  const [typed, setTyped] = useState("");
  const [tried, setTried] = useState(false);
  const trick = trickFor(today);
  const claimed = claimedToday(wallet, today).includes(TRICK_ID);
  const ok = trickAnswerOk(trick, typed);

  return (
    <section aria-labelledby="trick-title" className="panel space-y-3 p-5 md:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
          <Eye className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="trick-title" className="text-xl font-extrabold text-foreground">
            {t("trick.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("trick.desc", { n: TRICK_REWARD })}</p>
        </div>
      </div>
      <ol className="list-decimal space-y-1 pl-5 text-sm font-semibold text-foreground">
        <li>{t("trick.s1")}</li>
        <li>{t("trick.s2", { n: trick.k })}</li>
        <li>{t("trick.s3", { n: trick.add })}</li>
        <li>{t("trick.s4", { n: trick.k })}</li>
        <li>{t("trick.s5")}</li>
      </ol>
      {claimed ? (
        <p className="text-sm font-bold text-primary">{t("trick.done", { n: trick.result })}</p>
      ) : (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!ok) return;
            const next = claimQuest(wallet, today, TRICK_ID, TRICK_REWARD);
            if (next) {
              setWallet(next);
              toast.success(t("trick.toast", { n: TRICK_REWARD }));
            }
          }}
        >
          <label className="sr-only" htmlFor="trick-answer">
            {t("trick.label")}
          </label>
          <input
            id="trick-answer"
            inputMode="numeric"
            maxLength={3}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={t("trick.placeholder")}
            className="h-10 w-28 rounded-lg border-2 border-border bg-card px-3 text-sm font-bold"
          />
          <Button type="submit" size="sm" variant="soft" disabled={typed.trim() === ""}>
            <Coins aria-hidden="true" />
            {t("trick.reveal")}
          </Button>
          {tried && !ok && (
            <p role="status" className="text-xs font-semibold text-muted-foreground">
              {t("trick.retry")}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
