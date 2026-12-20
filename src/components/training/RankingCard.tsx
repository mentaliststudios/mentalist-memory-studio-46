import { useQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FriendsPanel } from "@/components/training/FriendsPanel";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { activityQuery } from "@/lib/data/activity";
import {
  dayRankingQuery,
  isNicknameTaken,
  isValidNickname,
  type RankRange,
  type RankScope,
  myRankingProfileQuery,
  rankingTotalsQuery,
  useJoinRanking,
  useLeaveRanking,
  useSubmitScore,
} from "@/lib/data/leaderboard";
import { myProfileQuery } from "@/lib/data/profile";
import { friendsQuery } from "@/lib/data/friends";
import { nicknameProblem } from "@/lib/data/nicknameFilter";
import { standingOf } from "@/lib/data/leaderboardMath";
import { isRival, weekKey, weeklyPlacementReward, withRivals } from "@/lib/data/rivals";
import { claimReward, walletStore } from "@/lib/goals/coins";
import { addDays, dayKey } from "@/lib/data/stats";
import { useI18n } from "@/lib/i18n/preferences";
import { dailyPoints } from "@/lib/training/daily";
import { cn } from "@/lib/utils";

/** Opt-in daily ranking: a public nickname and the day's Daily workout points. */
export function RankingCard({ initialScope = "everyone" }: { initialScope?: RankScope }) {
  const { t } = useI18n();
  const user = useSessionUser();
  const { data: profile } = useQuery(myProfileQuery(user.id));
  const { data: activity } = useQuery(activityQuery(user.id));
  const me = useQuery(myRankingProfileQuery(user.id));
  const timeZone = profile?.timezone ?? "UTC";
  const today = dayKey(new Date(), timeZone);
  const ranking = useQuery({ ...dayRankingQuery(today), enabled: Boolean(me.data) });
  const join = useJoinRanking(user.id);
  const leave = useLeaveRanking(user.id);
  const submit = useSubmitScore(user.id);
  const [nickname, setNickname] = useState("");
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [range, setRange] = useState<RankRange>("today");
  const [scope, setScope] = useState<RankScope>(initialScope);
  const friends = useQuery({ ...friendsQuery(user.id), enabled: Boolean(me.data) });
  const from =
    range === "today"
      ? today
      : range === "all"
        ? "2000-01-01"
        : addDays(today, range === "week" ? -6 : -29);
  const friendIds = useMemo(
    () => (scope === "friends" ? [user.id, ...(friends.data?.lists.friends ?? [])] : null),
    [scope, user.id, friends.data],
  );
  const board = useQuery({
    ...rankingTotalsQuery(from, today, friendIds),
    enabled: Boolean(me.data) && (scope === "everyone" || friends.isSuccess),
  });
  const realRows = board.data ?? [];
  const rows = useMemo(
    () => (scope === "everyone" ? withRivals(realRows, range, today) : realRows),
    [realRows, scope, range, today],
  );
  const [wallet, setWallet] = walletStore.useValue();
  const standing = standingOf(rows, user.id);

  const claimId = weekKey(today);
  const reward =
    range === "week" && scope === "everyone" && !wallet.rewardsClaimed.includes(claimId)
      ? weeklyPlacementReward(standing.position)
      : 0;

  const points = useMemo(
    () => (activity ? dailyPoints(activity.sessions, today, timeZone) : 0),
    [activity, today, timeZone],
  );
  const mine = ranking.data?.find((r) => r.userId === user.id);
  const sent = useRef<number | null>(null);

  // Publish today's points once they change (only for people who joined).
  useEffect(() => {
    if (!me.data || !ranking.isSuccess || points <= 0) return;
    if ((mine?.score ?? -1) === points || sent.current === points) return;
    sent.current = points;
    submit.mutate({ day: today, score: points });
  }, [me.data, ranking.isSuccess, points, mine?.score, today, submit]);

  if (me.isPending) return null;

  const onJoin = async (event: FormEvent) => {
    event.preventDefault();
    if (!isValidNickname(nickname)) return;
    if (nicknameProblem(nickname)) {
      toast.error(t("rank.blocked"));
      return;
    }
    try {
      await join.mutateAsync(nickname);
      setNickname("");
    } catch (error) {
      toast.error(isNicknameTaken(error) ? t("rank.taken") : t("rank.error"));
    }
  };

  return (
    <section aria-labelledby="rank-title" className="panel space-y-4 p-4 md:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
          <Trophy className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="rank-title" className="text-xl font-extrabold text-foreground">
            {t("rank.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("rank.desc")}</p>
        </div>
      </div>

      {!me.data ? (
        <form onSubmit={(e) => void onJoin(e)} className="space-y-2">
          <label htmlFor="rank-nick" className="text-sm font-bold text-foreground">
            {t("rank.nickname")}
          </label>
          <div className="flex flex-wrap gap-2">
            <Input
              id="rank-nick"
              value={nickname}
              onChange={(e) => setNickname(e.target.value.trim())}
              maxLength={20}
              autoComplete="off"
              aria-describedby="rank-nick-hint"
              className="max-w-xs"
            />
            <Button type="submit" disabled={!isValidNickname(nickname) || join.isPending}>
              {t("rank.join")}
            </Button>
          </div>
          <p id="rank-nick-hint" className="text-xs text-muted-foreground">
            {t("rank.privacy")}
          </p>
        </form>
      ) : (
        <>
          <p className="text-sm font-bold text-foreground">
            {t("rank.mine", { nick: me.data, points })}
          </p>
          <Tabs value={range} onValueChange={(value) => setRange(value as RankRange)}>
            <TabsList>
              <TabsTrigger value="today">{t("rank.today")}</TabsTrigger>
              <TabsTrigger value="week">{t("rank.week")}</TabsTrigger>
              <TabsTrigger value="month">{t("rank.month")}</TabsTrigger>
              <TabsTrigger value="all">{t("rank.all")}</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs value={scope} onValueChange={(value) => setScope(value as RankScope)}>
            <TabsList>
              <TabsTrigger value="everyone">{t("rank.everyone")}</TabsTrigger>
              <TabsTrigger value="friends">{t("rank.friends")}</TabsTrigger>
            </TabsList>
          </Tabs>
          {standing.position !== null ? (
            <p className="text-sm font-semibold text-primary" aria-live="polite">
              {standing.toPass
                ? t("rank.toPass", {
                    place: standing.position,
                    points: standing.toPass.points,
                    nick: standing.toPass.nickname,
                  })
                : t("rank.leading")}
            </p>
          ) : null}
          {reward > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-primary px-3 py-2">
              <p className="text-sm font-bold text-foreground">
                {t("rank.reward", { place: standing.position ?? 0, n: reward })}
              </p>
              <Button
                size="sm"
                onClick={() => {
                  const next = claimReward(wallet, claimId, reward);
                  if (next) {
                    setWallet(next);
                    toast.success(t("rank.rewardToast", { n: reward }));
                  }
                }}
              >
                {t("rank.claim")}
              </Button>
            </div>
          ) : null}
          {rows.length > 0 ? (
            <ol className="space-y-1.5" aria-label={t("rank.listAria")}>
              {rows.slice(0, 10).map((row, i) => (
                <li
                  key={row.userId}
                  className={cn(
                    "flex items-center justify-between rounded-xl border-2 px-3 py-2 text-sm",
                    row.userId === user.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card",
                  )}
                >
                  <span className="font-bold text-foreground">
                    {i + 1}. {row.nickname}
                    {isRival(row.userId) ? (
                      <span className="ml-2 rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        {t("rank.rival")}
                      </span>
                    ) : null}
                  </span>
                  <span className="font-extrabold text-primary">{row.score}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">
              {scope === "friends" && (friends.data?.lists.friends.length ?? 0) === 0
                ? t("rank.noFriends")
                : t("rank.empty")}
            </p>
          )}
          {scope === "everyone" ? (
            <p className="text-xs text-muted-foreground">{t("rank.rivalNote")}</p>
          ) : null}
          <FriendsPanel userId={user.id} today={today} />
          {confirmLeave ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">{t("rank.leaveAsk")}</span>
              <Button
                size="sm"
                variant="outline"
                disabled={leave.isPending}
                onClick={() =>
                  void leave
                    .mutateAsync()
                    .then(() => setConfirmLeave(false))
                    .catch(() => toast.error(t("rank.error")))
                }
              >
                {t("rank.leaveYes")}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmLeave(false)}>
                {t("common.cancel")}
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setConfirmLeave(true)}>
              {t("rank.leave")}
            </Button>
          )}
        </>
      )}
    </section>
  );
}
