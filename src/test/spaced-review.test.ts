import { describe, expect, it } from "vitest";

import type { StopMemory } from "@/lib/data/memories";
import { selectDueCards, type DueCandidate } from "@/lib/palace/due";
import { INITIAL_SCHEDULE, nextSchedule, type ScheduleState } from "@/lib/palace/scheduling";

const now = new Date("2026-12-02T12:00:00Z");
const DAY = 86_400_000;

describe("nextSchedule", () => {
  it("brings a forgotten memory back in 10 minutes and counts the lapse", () => {
    const r = nextSchedule({ ...INITIAL_SCHEDULE, intervalDays: 10, repetitions: 4 }, "again", now);
    expect(r.dueAt.getTime() - now.getTime()).toBe(10 * 60_000);
    expect(r).toMatchObject({ repetitions: 0, lapses: 1, intervalDays: 0, easeFactor: 2.3 });
  });

  it("starts good at 1 day, then 3 days, then grows by the ease factor", () => {
    const first = nextSchedule(null, "good", now);
    expect(first.intervalDays).toBe(1);
    const second = nextSchedule(first, "good", now);
    expect(second.intervalDays).toBe(3);
    const third = nextSchedule(second, "good", now);
    expect(third.intervalDays).toBe(8); // 3 * 2.5 = 7.5 -> 8
    expect(third.dueAt.getTime() - now.getTime()).toBe(8 * DAY);
  });

  it("easy jumps further and raises the ease; hard is gentler and lowers it", () => {
    expect(nextSchedule(null, "easy", now)).toMatchObject({ intervalDays: 3, easeFactor: 2.65 });
    const mature: ScheduleState = { intervalDays: 10, easeFactor: 2.5, repetitions: 3, lapses: 0 };
    expect(nextSchedule(mature, "hard", now)).toMatchObject({ intervalDays: 12, easeFactor: 2.35 });
    expect(nextSchedule(mature, "good", now).intervalDays).toBe(25);
  });

  it("never lets the ease fall under 1.3 and never goes past a year", () => {
    const low: ScheduleState = { intervalDays: 300, easeFactor: 1.35, repetitions: 9, lapses: 2 };
    expect(nextSchedule(low, "again", now).easeFactor).toBe(1.3);
    expect(nextSchedule({ ...low, easeFactor: 3 }, "easy", now).intervalDays).toBe(365);
  });

  it("a successful review never schedules sooner than before", () => {
    const s: ScheduleState = { intervalDays: 1, easeFactor: 1.3, repetitions: 5, lapses: 0 };
    expect(nextSchedule(s, "good", now).intervalDays).toBeGreaterThan(1);
  });
});

describe("selectDueCards", () => {
  const memory = (id: string, createdAt = "2026-01-01T00:00:00Z"): StopMemory => ({
    id,
    title: id,
    sourceText: null,
    recallPrompt: null,
    recallAnswer: null,
    mnemonic: null,
    visualAssociation: null,
    imagePath: null,
    createdAt,
  });
  const c = (id: string, dueAt: string | null, createdAt?: string): DueCandidate => ({
    memory: memory(id, createdAt),
    roomName: "Hall",
    stopName: "Door",
    dueAt,
  });

  it("skips memories that are not due yet", () => {
    const r = selectDueCards(
      [c("future", "2026-12-03T00:00:00Z"), c("past", "2026-12-01T00:00:00Z")],
      now,
    );
    expect(r.cards.map((x) => x.memory.id)).toEqual(["past"]);
    expect(r.totalDue).toBe(1);
  });

  it("puts overdue first (oldest due first), then never-reviewed in the order they were added", () => {
    const r = selectDueCards(
      [
        c("new-b", null, "2026-02-01T00:00:00Z"),
        c("late", "2026-12-02T08:00:00Z"),
        c("new-a", null, "2026-01-01T00:00:00Z"),
        c("early", "2026-11-20T00:00:00Z"),
      ],
      now,
    );
    expect(r.cards.map((x) => x.memory.id)).toEqual(["early", "late", "new-a", "new-b"]);
  });

  it("caps the session size but reports the real total", () => {
    const many = Array.from({ length: 30 }, (_, i) => c(`m${i}`, null));
    const r = selectDueCards(many, now, 20);
    expect(r.cards).toHaveLength(20);
    expect(r.totalDue).toBe(30);
  });
});
