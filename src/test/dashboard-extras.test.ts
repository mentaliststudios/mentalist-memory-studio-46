import { describe, expect, it } from "vitest";

import { MEMORY_TIPS, tipForDate } from "@/components/dashboard/MemoryTip";

describe("tip of the day", () => {
  it("is stable within a day and cycles through every tip", () => {
    const morning = new Date(2026, 11, 4, 8);
    const night = new Date(2026, 11, 4, 23);
    expect(tipForDate(morning)).toBe(tipForDate(night));

    const seen = new Set<string>();
    for (let d = 0; d < MEMORY_TIPS.length; d++) seen.add(tipForDate(new Date(2026, 11, 1 + d)));
    expect(seen.size).toBe(MEMORY_TIPS.length);
  });
});
