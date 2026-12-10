import { describe, expect, it } from "vitest";

import { flashcardsSpace } from "@/config/methodSpaces";
import { methodItemSchema } from "@/lib/data/validation";

describe("flashcards deck", () => {
  it("the example and every starter card pass the item schema", () => {
    for (const card of [flashcardsSpace.example, ...flashcardsSpace.extras]) {
      expect(methodItemSchema.safeParse({ ...card, notes: card.notes ?? "" }).success).toBe(true);
    }
  });

  it("starter cards are all different", () => {
    const prompts = flashcardsSpace.extras.map((c) => c.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
  });
});
