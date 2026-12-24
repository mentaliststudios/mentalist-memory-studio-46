import { useQuery } from "@tanstack/react-query";
import { ChevronsDown, ChevronsUp, Shield } from "lucide-react";
import { useMemo } from "react";

import { ArtImage } from "@/components/common/ArtImage";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { activityQuery } from "@/lib/data/activity";
import { myProfileQuery } from "@/lib/data/profile";
import { dayKey } from "@/lib/data/stats";
import { useI18n } from "@/lib/i18n/preferences";
import {
  DEMOTE_COUNT,
  DEMOTE_FROM,
  POOL_SIZE,
  DIVISION_COLORS,
  DIVISIONS,
  divisionState,
  poolFor,
  PROMOTE_TOP,
} from "@/lib/training/division";
import { daysLeftInWeek } from "@/lib/training/weekly";
import { cn } from "@/lib/utils";

/** Your division this week: a group of 20, top 5 move up, bottom 5 move down. */
export function DivisionCard() {
  const { t } = useI18n();
  const user = useSessionUser();
  const { data: activity } = useQuery(activityQuery(user.id));
  const { data: profile } = useQuery(myProfileQuery(user.id));
  const timeZone = profile?.timezone ?? "UTC";

  const view = useMemo(() => {
    const today = dayKey(new Date(), timeZone);
    const state = divisionState(activity?.sessions ?? [], timeZone, today);
    const pool = poolFor(state.points, state.week, state.current, t("div.you"));
    const rank = pool.findIndex((r) => r.you) + 1;
    const last = state.history[state.history.length - 1];
    return { state, pool, rank, last, left: daysLeftInWeek(today) };
  }, [activity, timeZone, t]);

  const { state, pool, rank, last } = view;
  const top = state.current === DIVISIONS.length - 1;
  const zone =
    rank <= PROMOTE_TOP && !top ? "up" : rank >= DEMOTE_FROM && state.current > 0 ? "down" : "safe";
  const cutoff = pool[PROMOTE_TOP - 1]?.points ?? 0;
  const gap = Math.max(0, cutoff - state.points + 1);
  const name = (i: number) => t(`div.id.${DIVISIONS[i]}` as "div.id.bronze");

  return (
    <section aria-labelledby="division-title" className="panel space-y-4 p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-card"
            style={{ color: DIVISION_COLORS[state.current] }}
          >
            <ArtImage
              name={`league-${DIVISIONS[state.current]}`}
              className="size-11 object-contain"
              fallback={<Shield className="size-6 fill-current" aria-hidden="true" />}
            />
          </span>
          <div>
            <h2 id="division-title" className="text-xl font-extrabold text-foreground">
              {t("div.title", { league: name(state.current) })}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("div.desc", {
                total: POOL_SIZE,
                up: PROMOTE_TOP,
                down: DEMOTE_COUNT,
                n: view.left,
              })}
            </p>
          </div>
        </div>
        <p className="text-right text-sm font-bold text-foreground">
          {t("div.rank", { rank, total: pool.length })}
          <span className="block text-xs font-semibold text-primary">
            {t("div.weekXp", { n: state.points })}
          </span>
          <span className="block text-xs font-semibold text-muted-foreground">
            {t("div.best", { league: name(state.best) })}
          </span>
        </p>
      </div>

      <ol className="flex items-center gap-1.5 overflow-x-auto pb-1" aria-label={t("div.ladder")}>
        {DIVISIONS.map((id, i) => (
          <li
            key={id}
            title={name(i)}
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-lg border-2 transition-transform duration-200 ease-out",
              i === state.current ? "scale-110 border-primary bg-primary/10" : "border-border",
              i > state.best && "opacity-40",
            )}
            style={{ color: DIVISION_COLORS[i] }}
          >
            <ArtImage
              name={`league-${id}`}
              className="size-7 object-contain"
              fallback={<Shield className="size-4 fill-current" aria-hidden="true" />}
            />
            <span className="sr-only">{name(i)}</span>
          </li>
        ))}
      </ol>

      <p
        className={cn(
          "flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-bold",
          zone === "up" && "border-emerald-500 text-emerald-400",
          zone === "down" && "border-red-500 text-red-400",
          zone === "safe" && "border-border text-foreground",
        )}
        aria-live="polite"
      >
        {zone === "up" ? <ChevronsUp className="size-4" aria-hidden="true" /> : null}
        {zone === "down" ? <ChevronsDown className="size-4" aria-hidden="true" /> : null}
        {zone === "up"
          ? t("div.zoneUp")
          : zone === "down"
            ? t("div.zoneDown")
            : top
              ? t("div.zoneTop")
              : t("div.zoneSafe", { n: gap })}
      </p>

      <ol className="max-h-72 space-y-1 overflow-y-auto pr-1" aria-label={t("div.group")}>
        {pool.map((row, i) => {
          const pos = i + 1;
          const promo = pos <= PROMOTE_TOP && !top;
          const demo = pos >= DEMOTE_FROM && state.current > 0;
          return (
            <li
              key={`${row.name}-${row.you}`}
              className={cn(
                "flex items-center justify-between gap-3 rounded-lg border-l-4 px-3 py-1.5 text-sm",
                promo ? "border-emerald-500" : demo ? "border-red-500" : "border-transparent",
                row.you
                  ? "bg-primary/15 font-extrabold text-foreground"
                  : "bg-surface-2 text-foreground",
              )}
            >
              <span className="flex items-center gap-2">
                <span className="w-6 text-xs font-bold text-muted-foreground">{pos}</span>
                {row.name}
                {row.you ? null : (
                  <span className="rounded bg-border px-1.5 text-[10px] font-bold uppercase text-muted-foreground">
                    {t("rank.rival")}
                  </span>
                )}
              </span>
              <span className="font-bold tabular-nums">{row.points}</span>
            </li>
          );
        })}
      </ol>

      {last ? (
        <p className="text-xs text-muted-foreground">
          {t(`div.last.${last.outcome}` as "div.last.up", {
            rank: last.rank,
            league: name(last.to),
          })}
        </p>
      ) : null}
      <p className="text-xs text-muted-foreground">{t("div.how")}</p>
    </section>
  );
}
