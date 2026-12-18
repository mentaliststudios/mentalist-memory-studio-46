import { describe, expect, it } from "vitest";

import { trickAnswerOk, trickFor } from "@/lib/training/mindTrick";

describe("mind trick of the day", () => {
  it("is the same for a given day", () => {
    expect(trickFor("2026-12-18")).toEqual(trickFor("2026-12-18"));
  });

  it("always ends on the result, whatever number the player picks", () => {
    const t = trickFor("2026-12-18");
    for (let n = 1; n <= 20; n++) expect((n * t.k + t.add) / t.k - n).toBe(t.result);
  });

  it("accepts only the right digits", () => {
    const t = trickFor("2026-12-19");
    expect(trickAnswerOk(t, ` ${t.result} `)).toBe(true);
    expect(trickAnswerOk(t, String(t.result + 1))).toBe(false);
    expect(trickAnswerOk(t, `-${t.result}`)).toBe(false);
  });
});
