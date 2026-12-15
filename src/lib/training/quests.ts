import type { CompletedSession } from "@/lib/data/activity";
import { dayKey, type DayKey } from "@/lib/data/stats";
import { seeded } from "./daily";

/** Daily quests: three small goals a day, the same for everyone, each worth a few coins. */
export const QUEST_COUNT = 3;
export const QUEST_REWARD = 10;

export type QuestKind = "sessions" | "accurate" | "games" | "perfect" | "minutes";

const TARGETS: Record<QuestKind, number> = {
  sessions: 2,
  accurate: 1,
  games: 2,
  perfect: 1,
  minutes: 5,
};
const KINDS = Object.keys(TARGETS) as QuestKind[];

export interface Quest {
  kind: QuestKind;
  target: number;
}

export interface QuestProgress extends Quest {
  value: number;
  done: boolean;
}

/** Three different quests for the day. */
export function dailyQuests(day: DayKey): Quest[] {
  const random = seeded(`mentalist-quests-${day}`);
  const pool = [...KINDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, QUEST_COUNT).map((kind) => ({ kind, target: TARGETS[kind] }));
}

export function questValues(
  sessions: readonly CompletedSession[],
  timeZone: string,
  day: DayKey,
): Record<QuestKind, number> {
  const today = sessions.filter((s) => dayKey(s.completed_at, timeZone) === day);
  const training = today.filter((s) => s.session_type === "training");
  const ratio = (s: CompletedSession) =>
    (s.total_items ?? 0) > 0 ? (s.correct_items ?? 0) / (s.total_items as number) : 0;
  return {
    sessions: today.length,
    accurate: today.filter((s) => ratio(s) >= 0.8).length,
    games: new Set(training.map((s) => s.activity_key)).size,
    perfect: today.filter((s) => (s.total_items ?? 0) > 0 && ratio(s) === 1).length,
    minutes: Math.floor(today.reduce((sum, s) => sum + s.duration_seconds, 0) / 60),
  };
}

export function questProgress(
  sessions: readonly CompletedSession[],
  timeZone: string,
  day: DayKey,
): QuestProgress[] {
  const values = questValues(sessions, timeZone, day);
  return dailyQuests(day).map((q) => ({
    ...q,
    value: Math.min(values[q.kind], q.target),
    done: values[q.kind] >= q.target,
  }));
}
