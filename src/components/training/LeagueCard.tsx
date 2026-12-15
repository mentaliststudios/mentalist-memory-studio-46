import { useQuery } from "@tanstack/react-query";
import { Shield } from "lucide-react";
import { useMemo } from "react";

import { useSessionUser } from "@/lib/auth/use-session-user";
import { activityQuery } from "@/lib/data/activity";
import { myProfileQuery } from "@/lib/data/profile";
import { dayKey } from "@/lib/data/stats";
import { useI18n } from "@/lib/i18n/preferences";
import { bestLeagueIndex, LEAGUES, leagueFor, weekPoints } from "@/lib/training/league";
import { daysLeftInWeek, weekStart } from "@/lib/training/weekly";

/** Your own league this week, from Bronze to Diamond. No one is ranked against you and no one drops down. */
export function LeagueCard() {
  const { t } = useI18n();
  const user = useSessionUser();
  const { data: activity } = useQuery(activityQuery(user.id));
  const { data: profile } = useQuery(myProfileQuery(user.id));
  const timeZone = profile?.timezone ?? "UTC";

  const view = useMemo(() => {
    const sessions = activity?.sessions ?? [];
    const today = dayKey(new Date(), timeZone);
    const status = leagueFor(weekPoints(sessions, timeZone, weekStart(today)));
    return {
      status,
      best: bestLeagueIndex(sessions, timeZone),
      left: daysLeftInWeek(today),
    };
  }, [activity, timeZone]);

  const { status } = view;
  return (
    <section aria-labelledby="league-title" className="panel space-y-3 p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
            <Shield className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="league-title" className="text-xl font-extrabold text-foreground">
              {t("league.title")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("league.desc")}</p>
          </div>
        </div>
        <div className="text-right text-sm font-bold">
          <p className="text-foreground">{t(`league.id.${status.id}` as "league.id.bronze")}</p>
          <p className="text-xs font-semibold text-muted-foreground">
            {t("league.best", {
              league: t(`league.id.${LEAGUES[view.best]}` as "league.id.bronze"),
            })}
          </p>
        </div>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(status.ratio * 100)}
        aria-label={t("league.title")}
        className="h-2 overflow-hidden rounded-full bg-border"
      >
        <div
          className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${status.ratio})` }}
        />
      </div>
      <p className="text-sm font-semibold text-foreground" aria-live="polite">
        {status.toNext === null
          ? t("league.top", { points: status.points })
          : t("league.toNext", {
              points: status.points,
              n: status.toNext,
              league: t(`league.id.${LEAGUES[status.index + 1]}` as "league.id.bronze"),
            })}
      </p>
      <p className="text-xs text-muted-foreground">{t("league.how")}</p>
    </section>
  );
}
