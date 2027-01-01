import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { activityQuery } from "@/lib/data/activity";
import { myProfileQuery } from "@/lib/data/profile";
import { dueReviewsQuery } from "@/lib/data/reviews";
import { dayKey } from "@/lib/data/stats";
import { summarizePractice } from "@/lib/data/summary";
import { pickReminder, reminderStore } from "@/lib/goals/reminders";
import { useI18n } from "@/lib/i18n/preferences";

const DELAY_MS = 6000;

/** Shows at most one gentle reminder a day, a few seconds after the app opens. */
export function useReminders(userId: string) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (l) => l.pathname });
  const { data: activity } = useQuery(activityQuery(userId));
  const { data: due } = useQuery(dueReviewsQuery(userId));
  const { data: profile } = useQuery(myProfileQuery(userId));
  const checked = useRef(false);

  const ready = Boolean(activity && profile);
  useEffect(() => {
    if (!ready || checked.current || !activity || !profile) return;
    const timer = window.setTimeout(() => {
      if (checked.current) return;
      checked.current = true;
      const prefs = reminderStore.get();
      const now = new Date();
      const today = dayKey(now, profile.timezone);
      if (!prefs.enabled || prefs.lastDay === today) return;
      const summary = summarizePractice(activity, profile.timezone, now);
      const hour = Number(
        new Intl.DateTimeFormat("en-GB", {
          hour: "numeric",
          hourCycle: "h23",
          timeZone: profile.timezone,
        }).format(now),
      );
      const reminder = pickReminder({
        hour,
        currentStreak: summary.currentStreak,
        practicedToday: (summary.practiceDays.get(today) ?? 0) > 0,
        dueReviews: due?.totalDue ?? 0,
        everPracticed: summary.sessionCount > 0,
        pathname,
      });
      if (!reminder) return;
      reminderStore.set({ ...prefs, lastDay: today });
      toast(t(`remind.${reminder.kind}` as "remind.streak", { n: reminder.n }), {
        duration: 12000,
        action: { label: t("remind.go"), onClick: () => void navigate({ to: reminder.to }) },
      });
    }, DELAY_MS);
    return () => window.clearTimeout(timer);
    // Runs once when the data is ready; later page changes must not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
}
