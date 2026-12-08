import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { toast } from "sonner";

import { evaluateAchievements, metricValues } from "@/lib/achievements";
import { activityQuery } from "@/lib/data/activity";
import { myProfileQuery } from "@/lib/data/profile";
import { summarizePractice } from "@/lib/data/summary";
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
  const timeZone = profile?.timezone ?? "UTC";

  const earned = useMemo(() => {
    if (!activity) return null;
    const values = metricValues(summarizePractice(activity, timeZone), activity);
    return evaluateAchievements(values)
      .filter((a) => a.earned)
      .map((a) => a.id);
  }, [activity, timeZone]);

  useEffect(() => {
    if (!earned) return;
    const key = `mentalist.achievements.${userId}`;
    try {
      const raw = localStorage.getItem(key);
      const seen = new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
      if (raw !== null) {
        for (const id of earned) {
          if (!seen.has(id)) {
            toast.success(t("ach.unlocked"), {
              description: t(`ach.${id}` as "ach.first-session"),
            });
          }
        }
      }
      localStorage.setItem(key, JSON.stringify(earned));
    } catch {
      // Storage unavailable: skip the celebration rather than risk repeating it.
    }
  }, [earned, userId, t]);
}
