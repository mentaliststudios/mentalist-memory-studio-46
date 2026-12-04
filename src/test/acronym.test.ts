import { describe, expect, it } from "vitest";

import { checkAcronym, firstLetters } from "@/lib/lessons/acronym";

const STOP = ["Smile", "Think", "Observe", "Plan"];

describe("checkAcronym", () => {
  it("takes the first letter of each item", () => {
    expect(firstLetters(["Éclair", " apple", "Zoo"])).toEqual(["E", "A", "Z"]);
  });

  it("ordered: accepts the letters in order, ignoring case, spaces and dots", () => {
    expect(checkAcronym("s.t.o.p", STOP, true).complete).toBe(true);
    expect(checkAcronym("S T O P", STOP, true).states).toEqual(["ok", "ok", "ok", "ok"]);
  });

  it("ordered: marks wrong and missing letters, and extra ones", () => {
    expect(checkAcronym("SO", STOP, true).states).toEqual(["ok", "wrong", "pending", "pending"]);
    expect(checkAcronym("STOPS", STOP, true)).toMatchObject({ extra: 1, complete: false });
  });

  it("rearranged: accepts any order of the same letters, each once", () => {
    const items = ["Honesty", "Optimism", "Empathy", "Respect"];
    expect(checkAcronym("hero", items, false).complete).toBe(true);
    expect(checkAcronym("HOER", items, false).complete).toBe(true);
    expect(checkAcronym("HEROS", items, false)).toMatchObject({ extra: 1, complete: false });
    expect(checkAcronym("HER", items, false).complete).toBe(false);
    expect(checkAcronym("", items, false).states).toEqual([
      "pending",
      "pending",
      "pending",
      "pending",
    ]);
  });
});
