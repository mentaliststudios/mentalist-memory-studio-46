import { describe, expect, it } from "vitest";

import { methodSpaces } from "@/config/methodSpaces";
import { techniques } from "@/config/techniques";
import { isDue } from "@/lib/data/methodItems";
import { methodItemSchema } from "@/lib/data/validation";
import { checkLetters, listInitials, phraseInitials, splitList } from "@/lib/methods/checks";

describe("method spaces config", () => {
  it("covers every technique except the Memory Palace, and the DB allows exactly these ids", () => {
    const ids = techniques.map((t) => t.id).filter((id) => id !== "memory-palace");
    expect(Object.keys(methodSpaces).sort()).toEqual(ids.sort());
  });
  it("every extra idea also passes the item schema and the letter check", () => {
    for (const [id, spec] of Object.entries(methodSpaces)) {
      for (const idea of spec.extras) {
        expect(methodItemSchema.safeParse({ ...idea, notes: idea.notes ?? "" }).success, id).toBe(
          true,
        );
        if (spec.check)
          expect(checkLetters(spec.check, idea.prompt, idea.answer).ok, id).toBe(true);
      }
    }
  });
  it("each example passes the item schema and its own letter check", () => {
    for (const [id, spec] of Object.entries(methodSpaces)) {
      const parsed = methodItemSchema.safeParse({
        ...spec.example,
        notes: spec.example.notes ?? "",
      });
      expect(parsed.success, id).toBe(true);
      if (spec.check) {
        expect(checkLetters(spec.check, spec.example.prompt, spec.example.answer).ok, id).toBe(
          true,
        );
      }
    }
  });
});

describe("letter checks", () => {
  it("splits lists and reads initials", () => {
    expect(splitList("Mercury, Venus;\nEarth ,")).toEqual(["Mercury", "Venus", "Earth"]);
    expect(listInitials("Éclair, ocean")).toEqual(["E", "O"]);
    expect(phraseInitials("My very  educated Mother")).toEqual(["M", "V", "E", "M"]);
  });
  it("initials: same letters in the same order", () => {
    const list = "Mercury, Venus, Earth, Mars";
    expect(checkLetters("initials", list, "My Very Educated Mother").ok).toBe(true);
    expect(checkLetters("initials", list, "Very My Educated Mother").ok).toBe(false);
    expect(checkLetters("initials", list, "My Very Educated").ok).toBe(false);
  });
  it("acronym: same letters in any order", () => {
    const list = "Honesty, Optimism, Empathy, Respect";
    expect(checkLetters("acronym", list, "HERO").ok).toBe(true);
    expect(checkLetters("acronym", list, "H.E.R.O").ok).toBe(true);
    expect(checkLetters("acronym", list, "HERA").ok).toBe(false);
  });
  it("gives no verdict until there is enough to judge", () => {
    expect(checkLetters("initials", "Mercury", "My").ok).toBeNull();
    expect(checkLetters("initials", "Mercury, Venus", "").ok).toBeNull();
  });
});

describe("item validation and due logic", () => {
  it("requires prompt and answer, trims, strips control characters, limits length", () => {
    expect(methodItemSchema.safeParse({ prompt: "  ", answer: "x", notes: "" }).success).toBe(
      false,
    );
    expect(methodItemSchema.safeParse({ prompt: "x", answer: "", notes: "" }).success).toBe(false);
    const ok = methodItemSchema.parse({ prompt: " a\u0000b ", answer: "c", notes: "" });
    expect(ok.prompt).toBe("ab");
    expect(
      methodItemSchema.safeParse({ prompt: "x".repeat(301), answer: "c", notes: "" }).success,
    ).toBe(false);
    expect(
      methodItemSchema.safeParse({ prompt: "x", answer: "c", notes: "n".repeat(301) }).success,
    ).toBe(false);
  });
  it("isDue compares with now", () => {
    const now = new Date("2026-12-05T12:00:00Z");
    expect(isDue({ dueAt: "2026-12-05T11:59:59Z" }, now)).toBe(true);
    expect(isDue({ dueAt: "2026-12-05T12:00:01Z" }, now)).toBe(false);
  });
});
