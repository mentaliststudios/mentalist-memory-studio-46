import { ArtBanner } from "@/components/common/ArtBanner";
import { ArtImage } from "@/components/common/ArtImage";
import { useQuery } from "@tanstack/react-query";
import { Copy, Crown, LogOut, Shield, UserMinus, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { FramedAvatar } from "@/components/profile/IdentityCard";
import { ProfileDialog, useTitleLabel } from "@/components/training/PeoplePanel";
import { Button } from "@/components/ui/button";
import {
  CLUB_MAX,
  CLUB_NAME_PATTERN,
  clubBoardQuery,
  clubErrorCode,
  clubGoal,
  myClubQuery,
  useCreateClub,
  useJoinClub,
  useLeaveClub,
} from "@/lib/data/clubs";
import { myRankingProfileQuery } from "@/lib/data/leaderboard";
import { addDays, dayKey } from "@/lib/data/stats";
import { walletStore } from "@/lib/goals/coins";
import { grantChest } from "@/lib/goals/chests";
import { useI18n } from "@/lib/i18n/preferences";
import { weekStart } from "@/lib/training/weekly";
import { cn } from "@/lib/utils";

/** Clubs of up to 30 people with a shared weekly goal and a club ranking. */
export function ClubPanel({ userId }: { userId: string }) {
  const { t } = useI18n();
  const label = useTitleLabel();
  const [wallet, setWallet] = walletStore.useValue();
  const { data: nickname } = useQuery(myRankingProfileQuery(userId));
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const range = useMemo(() => {
    const start = weekStart(dayKey(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone));
    return { from: start, to: addDays(start, 6) };
  }, []);
  const { data: club } = useQuery({
    ...myClubQuery(userId, range.from, range.to),
    enabled: !!nickname,
  });
  const { data: board } = useQuery({
    ...clubBoardQuery(range.from, range.to),
    enabled: !!nickname,
  });
  const create = useCreateClub();
  const join = useJoinClub();
  const leave = useLeaveClub();

  const fail = (e: unknown) => {
    const c = clubErrorCode(e);
    toast.error(c ? t(`club.err.${c}` as "club.err.club_full") : t("gift.error"));
  };

  if (!nickname) {
    return (
      <section className="panel p-5 md:p-6">
        <h2 className="text-xl font-extrabold text-foreground">{t("club.title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("club.needRanking")}</p>
      </section>
    );
  }

  const total = club?.members.reduce((n, m) => n + m.total, 0) ?? 0;
  const goal = club ? clubGoal(club.members.length) : 0;
  const reached = club !== null && club !== undefined && total >= goal;
  const grantId = `chest:club:${range.from}`;
  const claimed = wallet.grantsTaken.includes(grantId);

  return (
    <section aria-labelledby="club-title" className="panel space-y-4 p-5 md:p-6">
      <ArtBanner
        name="banner-club"
        id="club-title"
        title={club ? club.name : t("club.title")}
        description={t("club.desc", { n: CLUB_MAX })}
        fallback={
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
              <Shield className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="club-title" className="text-xl font-extrabold text-foreground">
                {club ? club.name : t("club.title")}
              </h2>
              <p className="text-sm text-muted-foreground">{t("club.desc", { n: CLUB_MAX })}</p>
            </div>
          </div>
        }
      />

      {club ? (
        <>
          <div className="space-y-1.5">
            <p className="flex justify-between text-sm font-bold text-foreground">
              <span>{t("club.goal", { n: goal })}</span>
              <span className="tabular-nums">
                {total} / {goal}
              </span>
            </p>
            <div className="h-2.5 overflow-hidden rounded-full bg-border">
              <div
                className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                style={{ transform: `scaleX(${goal === 0 ? 0 : Math.min(1, total / goal)})` }}
              />
            </div>
            {reached ? (
              claimed ? (
                <p className="text-xs font-semibold text-muted-foreground">{t("club.claimed")}</p>
              ) : (
                <Button
                  size="sm"
                  onClick={() => {
                    const next = grantChest(wallet, grantId, "rare");
                    if (next) {
                      setWallet(next);
                      toast.success(t("club.reward"));
                    }
                  }}
                >
                  {t("club.claim")}
                </Button>
              )
            ) : null}
          </div>

          <ol className="space-y-1.5" aria-label={t("club.members")}>
            {club.members.map((m, i) => (
              <li
                key={m.userId}
                className="flex items-center gap-3 rounded-xl bg-surface-2 px-3 py-2"
              >
                <span className="w-5 text-xs font-bold text-muted-foreground">{i + 1}</span>
                <button
                  type="button"
                  onClick={() => setOpen(m.userId)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <FramedAvatar initial={m.nickname} frame={m.frame} size={32} />
                  <span className="truncate text-sm font-bold text-foreground">{m.nickname}</span>
                  {m.isOwner ? (
                    <Crown className="size-3.5 text-primary" aria-label={t("club.owner")} />
                  ) : null}
                  <span className="hidden truncate text-xs font-semibold text-primary sm:inline">
                    {label(m.title)}
                  </span>
                </button>
                <span className="text-sm font-extrabold tabular-nums text-foreground">
                  {m.total}
                </span>
                {club.ownerId === userId && m.userId !== userId ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={t("club.remove", { nick: m.nickname })}
                    onClick={() => leave.mutate(m.userId, { onError: fail })}
                  >
                    <UserMinus aria-hidden="true" />
                  </Button>
                ) : null}
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border-2 border-dashed border-border px-3 py-1.5 text-sm font-bold text-foreground"
              onClick={() => {
                void navigator.clipboard?.writeText(club.code);
                toast.success(t("club.copied"));
              }}
            >
              <Copy className="size-4" aria-hidden="true" />
              {t("club.code", { code: club.code })}
            </button>
            <Button
              size="sm"
              variant="soft"
              onClick={() => {
                if (window.confirm(t("club.leaveConfirm"))) leave.mutate(userId, { onError: fail });
              }}
            >
              <LogOut aria-hidden="true" />
              {t("club.leave")}
            </Button>
          </div>
        </>
      ) : (
        <>
          <ArtImage
            name="empty-club"
            fallback={null}
            className="mx-auto h-32 w-auto object-contain"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                create.mutate(name.trim(), { onError: fail, onSuccess: () => setName("") });
              }}
            >
              <label className="text-sm font-bold text-foreground" htmlFor="club-name">
                {t("club.create")}
              </label>
              <input
                id="club-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                placeholder={t("club.namePlaceholder")}
                className="h-11 w-full rounded-xl border-2 border-border bg-card px-3 text-sm text-foreground"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!CLUB_NAME_PATTERN.test(name.trim()) || create.isPending}
              >
                {t("club.createBtn")}
              </Button>
            </form>
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                join.mutate(code.trim(), { onError: fail, onSuccess: () => setCode("") });
              }}
            >
              <label className="text-sm font-bold text-foreground" htmlFor="club-code">
                {t("club.join")}
              </label>
              <input
                id="club-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={6}
                placeholder="ABC123"
                className="h-11 w-full rounded-xl border-2 border-border bg-card px-3 font-mono text-sm uppercase text-foreground"
              />
              <Button
                type="submit"
                size="sm"
                variant="soft"
                disabled={code.trim().length !== 6 || join.isPending}
              >
                <Users aria-hidden="true" />
                {t("club.joinBtn")}
              </Button>
            </form>
          </div>
        </>
      )}

      {board && board.length > 0 ? (
        <div className="space-y-1.5">
          <h3 className="text-sm font-extrabold text-foreground">{t("club.board")}</h3>
          <ol className="space-y-1">
            {board.map((c, i) => (
              <li
                key={c.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-sm",
                  c.mine ? "bg-primary/15 font-extrabold" : "bg-surface-2",
                )}
              >
                <span>
                  <span className="mr-2 text-xs font-bold text-muted-foreground">{i + 1}</span>
                  {c.name}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {t("club.count", { n: c.members })}
                  </span>
                </span>
                <span className="font-bold tabular-nums">{c.total}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      <ProfileDialog userId={open} me={userId} onClose={() => setOpen(null)} />
    </section>
  );
}
