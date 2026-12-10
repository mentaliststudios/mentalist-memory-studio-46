import { describe, expect, it } from "vitest";

import { generateCards, GENERATE_MAX } from "@/lib/methods/generate";

describe("generate flashcards from notes", () => {
  it("reads question lines and definition lines", () => {
    const cards = generateCards(
      "What is the capital of Peru? Lima\nMitosis: cell division into two\nOsmosis - water moving through a membrane",
    );
    expect(cards).toEqual([
      { prompt: "What is the capital of Peru?", answer: "Lima", notes: "" },
      { prompt: "Mitosis", answer: "cell division into two", notes: "" },
      { prompt: "Osmosis", answer: "water moving through a membrane", notes: "" },
    ]);
  });

  it("turns a sentence into a fill-in-the-blank, preferring numbers", () => {
    const [card] = generateCards("The Berlin Wall fell in 1989 after months of protests.");
    expect(card?.answer).toBe("1989");
    expect(card?.prompt).toContain("_____");
    expect(card?.prompt).not.toContain("1989");
  });

  it("ignores short lines, drops duplicates and caps the count", () => {
    expect(generateCards("hi\nok")).toEqual([]);
    expect(generateCards("Alpha: one\nAlpha: two")).toHaveLength(1);
    const many = Array.from({ length: 200 }, (_, i) => `Term${i}: meaning ${i}`).join("\n");
    expect(generateCards(many)).toHaveLength(GENERATE_MAX);
  });

  it("strips list bullets and works with accents", () => {
    const [card] = generateCards("- Fotosíntesis: proceso que convierte la luz en energía");
    expect(card?.prompt).toBe("Fotosíntesis");
  });
});
