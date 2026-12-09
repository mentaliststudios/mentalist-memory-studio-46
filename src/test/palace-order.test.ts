import { describe, expect, it } from "vitest";

import { moveId } from "@/lib/palace/order";

describe("moveId", () => {
  it("moves an item up or down by one", () => {
    expect(moveId(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveId(["a", "b", "c"], 1, 1)).toEqual(["a", "c", "b"]);
  });

  it("refuses to move past the ends or from a bad index", () => {
    expect(moveId(["a", "b"], 0, -1)).toBeNull();
    expect(moveId(["a", "b"], 1, 1)).toBeNull();
    expect(moveId(["a"], 5, 1)).toBeNull();
  });

  it("does not change the original list", () => {
    const ids = ["a", "b"];
    moveId(ids, 0, 1);
    expect(ids).toEqual(["a", "b"]);
  });
});
