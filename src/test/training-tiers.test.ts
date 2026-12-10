import { describe, expect, it } from "vitest";

import type { CompletedSession } from "@/lib/data/activity";
import { ASSOCIATION_POOL, NAME_POOL, WORD_POOL, JOB_POOL } from "@/lib/training/exercises";
import {
  associationTier,
  highestTierCleared,
  namesTier,
  parseTier,
  patternTier,
  sequenceTier,
  tierLabel,
  visualTier,
  wordsTier,
} from "@/lib/training/tiers";

const tiers = Array.from({ length: 60 }, (_, i) => i + 1);

const session = (difficulty: string | null, correct: number, total = 10, key = "visual") =>
  ({
    id: Math.random().toString(),
    activity_key: key,
    session_type: "training",
    difficulty,
    completed_at: "2026-12-01T10:00:00Z",
    duration_seconds: 30,
    total_items: total,
    correct_items: correct,
  }) satisfies CompletedSession;

describe("climb tiers", () => {
  it("never asks for more than the content pools hold", () => {
    for (const t of tiers) {
      expect(wordsTier(t).count).toBeLessThanOrEqual(WORD_POOL.length);
      expect(associationTier(t).pairs).toBeLessThanOrEqual(ASSOCIATION_POOL.length);
      expect(namesTier(t).people).toBeLessThanOrEqual(Math.min(NAME_POOL.length, JOB_POOL.length));
    }
  });

  it("keeps lit cells and pattern steps inside the grid", () => {
    for (const t of tiers) {
      const v = visualTier(t);
      expect(v.lit).toBeLessThan(v.size * v.size);
      expect(patternTier(t).size).toBeGreaterThanOrEqual(3);
    }
  });

  it("gets harder (or stays equal) as tiers rise", () => {
    for (const t of tiers.slice(1)) {
      expect(visualTier(t).lit).toBeGreaterThanOrEqual(visualTier(t - 1).lit);
      expect(sequenceTier(t).lengths[0]).toBeGreaterThanOrEqual(sequenceTier(t - 1).lengths[0]);
      expect(wordsTier(t).count).toBeGreaterThanOrEqual(wordsTier(t - 1).count);
      expect(patternTier(t).lengths[0]).toBeGreaterThanOrEqual(patternTier(t - 1).lengths[0]);
    }
  });

  it("round-trips labels and ignores other difficulty values", () => {
    expect(parseTier(tierLabel(7))).toBe(7);
    expect(parseTier("Beginner")).toBeNull();
    expect(parseTier("Tier x")).toBeNull();
    expect(parseTier(null)).toBeNull();
  });

  it("finds the highest tier cleared at 70% or more, per category", () => {
    const list = [
      session("Tier 2", 8),
      session("Tier 5", 6),
      session("Tier 3", 7),
      session("Beginner", 10),
      session("Tier 9", 10, 10, "sequence"),
    ];
    expect(highestTierCleared(list, "visual")).toBe(3);
    expect(highestTierCleared(list, "sequence")).toBe(9);
    expect(highestTierCleared([], "visual")).toBe(0);
  });
});
