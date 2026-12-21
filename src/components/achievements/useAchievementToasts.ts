import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";

import { evaluateAchievements, levelFor, metricValues } from "@/lib/achievements";
import { activityQuery } from "@/lib/data/activity";
import { myProfileQuery } from "@/lib/data/profile";
import { summarizePractice } from "@/lib/data/summary";
import { dayKey } from "@/lib/data/stats";
import { divisionState, DIVISIONS } from "@/lib/training/division";
import { extraXp, walletStore } from "@/lib/goals/coins";
import { newMilestone, milestoneFor } from "@/lib/streakMilestones";
import { useI18n } from "@/lib/i18n/preferences";

/**
 * Celebrates newly earned achievements. The first time on a device it only records what is
 * already earned, so returning people are not greeted with a pile of old toasts.
 * localStorage is a per-device convenience; if it fails, nothing is shown.
 */
export function useAchievementToasts(userId: string) {
  const { t } = useI18n();
  const { data: activity } = useQuery(activityQuery(userId));
  const { data: profile } = useQuery(myProfileQuery(userId));
  const [wallet] = walletStore.useValue();
  const timeZone = profile?.timezone ?? "UTC";

  const earned = useMemo(() => {
    if (!activity) return null;
    const values = metricValues(summarizePractice(activity, timeZone), activity);
    const ids = evaluateAchievements(values)
      .filter((a) => a.earned)
      .map((a) => a.id);
    const info = levelFor(values, ids.length, extraXp(wallet, activity.sessions));
    const div = divisionState(activity.sessions, timeZone, dayKey(new Date(), timeZone));
    return {
      ids,
      level: info.level,
      rank: info.rank,
      streak: values.streak,
      divWeeks: div.history.length,
      divLast: div.history[div.history.length - 1] ?? null,
    };
  }, [activity, timeZone, wallet]);

  useEffect(() => {
    if (!earned) return;
    const key = `mentalist.achievements.${userId}`;
    try {
      const raw = localStorage.getItem(key);
      const seen = new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
      if (raw !== null) {
        for (const id of earned.ids) {
          if (!seen.has(id)) {
            toast.success(t("ach.unlocked"), {
              description: t(`ach.${id}` as "ach.first-session"),
            });
          }
        }
      }
      localStorage.setItem(key, JSON.stringify(earned.ids));

      // Level and title ups use the same rule: the first visit on a device only records.
      const levelKey = `mentalist.level.${userId}`;
      const prevRaw = localStorage.getItem(levelKey);
      if (prevRaw !== null) {
        const prev = JSON.parse(prevRaw) as { level?: number; rank?: number };
        if (typeof prev.level === "number" && earned.level > prev.level) {
          toast.success(t("cel.levelUp", { n: earned.level }));
        }
        if (typeof prev.rank === "number" && earned.rank > prev.rank) {
          toast.success(
            t("cel.newTitle", { title: t(`ach.rank.${earned.rank}` as "ach.rank.0") }),
            {
              duration: 8000,
            },
          );
        }
      }
      localStorage.setItem(levelKey, JSON.stringify({ level: earned.level, rank: earned.rank }));

      // Streak milestones: same rule, the first visit on a device only records.
      const msKey = `mentalist.streakMs.${userId}`;
      const msRaw = localStorage.getItem(msKey);
      if (msRaw !== null) {
        const hit = newMilestone(Number(msRaw) || 0, earned.streak);
        if (hit !== null) toast.success(t("cel.streakMilestone", { n: hit }), { duration: 8000 });
      }
      const top = milestoneFor(earned.streak);
      if (msRaw === null || top > (Number(msRaw) || 0)) localStorage.setItem(msKey, String(top));

      // Division result of the week that just closed: first visit on a device only records.
      const divKey = `mentalist.divWeeks.${userId}`;
      const divRaw = localStorage.getItem(divKey);
      if (divRaw !== null && earned.divLast && earned.divWeeks > (Number(divRaw) || 0)) {
        const last = earned.divLast;
        const league = t(`div.id.${DIVISIONS[last.to]}` as "div.id.bronze");
        toast.success(
          t(`div.toast.${last.outcome}` as "div.toast.up", { league, rank: last.rank }),
          {
            duration: 9000,
          },
        );
      }
      if (divRaw === null || earned.divWeeks > (Number(divRaw) || 0))
        localStorage.setItem(divKey, String(earned.divWeeks));
    } catch {
      // Storage unavailable: skip the celebration rather than risk repeating it.
    }
  }, [earned, userId, t]);
}
