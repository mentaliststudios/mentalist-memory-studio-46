import { ArtImage } from "@/components/common/ArtImage";
import { Coins, Rocket } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  activateBoost,
  balanceOf,
  BOOST_MINUTES,
  BOOST_PRICE,
  boostEndsAt,
  buyBoost,
  syncPeak,
  walletStore,
} from "@/lib/goals/coins";
import { useI18n } from "@/lib/i18n/preferences";

/** XP boost: doubles the XP of sessions finished in the next 30 minutes. */
export function BoostCard({ earned }: { earned: number }) {
  const { t } = useI18n();
  const [wallet, setWallet] = walletStore.useValue();
  const [now, setNow] = useState(() => Date.now());
  const endsAt = boostEndsAt(wallet, now);

  useEffect(() => {
    if (endsAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [endsAt]);

  const live = syncPeak(wallet, earned);
  const left = endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000));
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <section
      aria-labelledby="boost-title"
      className="panel flex flex-wrap items-center justify-between gap-3 p-4 md:p-5"
    >
      <div className="flex items-start gap-3">
        <ArtImage
          name="icon-boost"
          className="size-12 shrink-0 object-contain"
          fallback={
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
              <Rocket className="size-5" aria-hidden="true" />
            </span>
          }
        />
        <div>
          <h2 id="boost-title" className="text-lg font-extrabold text-foreground">
            {t("boost.title")}
          </h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {endsAt !== null
              ? t("boost.running", { time: `${mm}:${ss}` })
              : t("boost.desc", { n: BOOST_MINUTES, have: wallet.boostTokens })}
          </p>
        </div>
      </div>
      {endsAt === null ? (
        <div className="flex gap-2">
          <Button
            size="sm"
            disabled={wallet.boostTokens === 0}
            onClick={() => {
              const next = activateBoost(live, Date.now());
              if (next) {
                setNow(Date.now());
                setWallet(next);
              }
            }}
          >
            {t("boost.start")}
          </Button>
          <Button
            size="sm"
            variant="soft"
            disabled={balanceOf(live) < BOOST_PRICE}
            onClick={() => {
              const next = buyBoost(live);
              if (next) setWallet(next);
            }}
          >
            <Coins aria-hidden="true" />
            {BOOST_PRICE}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
