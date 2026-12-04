import { describe, expect, it } from "vitest";

import { checkPhrase } from "@/lib/lessons/phrase";

const LETTERS = ["G", "B", "D", "F", "A"];

describe("checkPhrase", () => {
  it("accepts one matching word per letter, ignoring case and punctuation", () => {
    const result = checkPhrase("good bears, Dance for “applause”", LETTERS);
    expect(result.complete).toBe(true);
    expect(result.states).toEqual(["ok", "ok", "ok", "ok", "ok"]);
  });

  it("marks wrong and not-yet-typed letters", () => {
    const result = checkPhrase("Good Cats", LETTERS);
    expect(result.states).toEqual(["ok", "wrong", "pending", "pending", "pending"]);
    expect(result.complete).toBe(false);
  });

  it("rejects extra words and treats accents as the base letter", () => {
    expect(checkPhrase("Good Bears Dance For Applause Now", LETTERS).complete).toBe(false);
    expect(checkPhrase("Good Bears Dance For Applause Now", LETTERS).extraWords).toBe(1);
    expect(checkPhrase("Écoute", ["E"]).complete).toBe(true);
  });

  it("is empty-safe", () => {
    expect(checkPhrase("   ", LETTERS).states).toEqual(Array(5).fill("pending"));
  });
});
