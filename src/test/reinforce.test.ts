import { describe, expect, it } from "vitest";

import type { CompletedSession } from "@/lib/data/activity";
import { weakestGame } from "@/lib/training/reinforce";

let n = 0;
const s = (key: string, right: number, total = 10, type = "training"): CompletedSession => ({
  id: `s${n++}`,
  activity_key: key,
  session_type: type,
  difficulty: "Beginner",
  completed_at: "2026-12-14T10:00:00Z",
  duration_seconds: 60,
  total_items: total,
  correct_items: right,
});
const ids = ["visual", "words", "order"];

describe("weakestGame", () => {
  it("picks the game with the lowest recent accuracy", () => {
    const sessions = [
      s("visual", 9),
      s("visual", 9),
      s("words", 4),
      s("words", 6),
      s("order", 8),
      s("order", 8),
    ];
    expect(weakestGame(sessions, ids)).toEqual({ id: "words", percent: 50 });
  });

  it("needs at least two sessions and ignores unknown games and non-training sessions", () => {
    expect(weakestGame([s("words", 1)], ids)).toBeNull();
    expect(weakestGame([s("ghost", 1), s("ghost", 1)], ids)).toBeNull();
    expect(weakestGame([s("words", 1, 10, "review"), s("words", 1, 10, "review")], ids)).toBeNull();
  });

  it("suggests nothing when every game is strong", () => {
    expect(
      weakestGame([s("visual", 9), s("visual", 10), s("words", 9), s("words", 9)], ids),
    ).toBeNull();
  });

  it("looks only at the latest five sessions of a game (newest first)", () => {
    const sessions = [
      ...Array.from({ length: 5 }, () => s("words", 10)),
      ...Array.from({ length: 5 }, () => s("words", 0)),
    ];
    expect(weakestGame(sessions, ids)).toBeNull();
  });
});
