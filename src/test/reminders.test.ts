import { describe, expect, it } from "vitest";

import { parseReminders, pickReminder, type ReminderInput } from "@/lib/goals/reminders";

const base: ReminderInput = {
  hour: 20,
  currentStreak: 0,
  practicedToday: false,
  dueReviews: 0,
  everPracticed: true,
  pathname: "/dashboard",
};

describe("pickReminder", () => {
  it("warns about a streak at risk in the evening", () => {
    expect(pickReminder({ ...base, currentStreak: 5 })).toEqual({
      kind: "streak",
      n: 5,
      to: "/training",
    });
  });
  it("stays quiet about the streak in the morning or after practicing", () => {
    expect(pickReminder({ ...base, currentStreak: 5, hour: 9 })).toBeNull();
    expect(pickReminder({ ...base, currentStreak: 5, practicedToday: true })).toBeNull();
  });
  it("offers reviews when some are due, at any hour", () => {
    expect(pickReminder({ ...base, hour: 10, dueReviews: 3 })?.kind).toBe("reviews");
  });
  it("never nags someone who has never practiced", () => {
    expect(pickReminder({ ...base, everPracticed: false })).toBeNull();
  });
  it("does not point at the page the person is already on", () => {
    expect(pickReminder({ ...base, currentStreak: 5, pathname: "/training" })).toBeNull();
  });
});

describe("parseReminders", () => {
  it("falls back to on with no day for bad data", () => {
    expect(parseReminders(null)).toEqual({ enabled: true, lastDay: "" });
    expect(parseReminders({ enabled: "no", lastDay: 3 })).toEqual({ enabled: true, lastDay: "" });
  });
  it("keeps a valid choice", () => {
    expect(parseReminders({ enabled: false, lastDay: "2027-01-01" })).toEqual({
      enabled: false,
      lastDay: "2027-01-01",
    });
  });
});
