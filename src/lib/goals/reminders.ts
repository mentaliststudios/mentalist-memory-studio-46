import { createLocalStore } from "./store";

/** Gentle reminders: on by default, at most one a day, and the person can turn them off. */
export interface ReminderPrefs {
  enabled: boolean;
  /** The day (YYYY-MM-DD) a reminder was last shown. */
  lastDay: string;
}

export const DEFAULT_REMINDERS: ReminderPrefs = { enabled: true, lastDay: "" };

export function parseReminders(raw: unknown): ReminderPrefs {
  if (typeof raw !== "object" || raw === null) return DEFAULT_REMINDERS;
  const r = raw as Record<string, unknown>;
  return {
    enabled: typeof r.enabled === "boolean" ? r.enabled : true,
    lastDay: typeof r.lastDay === "string" ? r.lastDay.slice(0, 10) : "",
  };
}

export const reminderStore = createLocalStore<ReminderPrefs>(
  "mentalist-reminders",
  DEFAULT_REMINDERS,
  parseReminders,
);

export type ReminderKind = "streak" | "reviews" | "practice";

export interface ReminderInput {
  /** Local hour of the day, 0-23. */
  hour: number;
  currentStreak: number;
  practicedToday: boolean;
  dueReviews: number;
  /** Whether the person has ever practiced (no nagging before that). */
  everPracticed: boolean;
  /** The page the person is on, so we never point at it. */
  pathname: string;
}

export interface Reminder {
  kind: ReminderKind;
  n: number;
  to: "/training" | "/memory-palace";
}

/** The one most useful reminder right now, or null. Order: streak at risk, reviews, practice. */
export function pickReminder(i: ReminderInput): Reminder | null {
  const candidates: Reminder[] = [];
  if (!i.practicedToday && i.currentStreak >= 2 && i.hour >= 17) {
    candidates.push({ kind: "streak", n: i.currentStreak, to: "/training" });
  }
  if (i.dueReviews > 0) {
    candidates.push({ kind: "reviews", n: i.dueReviews, to: "/memory-palace" });
  }
  if (!i.practicedToday && i.everPracticed && i.hour >= 18) {
    candidates.push({ kind: "practice", n: 0, to: "/training" });
  }
  return candidates.find((c) => !i.pathname.startsWith(c.to)) ?? null;
}
