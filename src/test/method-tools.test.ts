import { describe, expect, it } from "vitest";

import type { MethodItem } from "@/lib/data/methodItems";
import { viewItems } from "@/lib/methods/collectionView";
import { parseImport, toCsv } from "@/lib/methods/transfer";

const item = (id: string, prompt: string, answer: string, dueAt: string, createdAt: string) =>
  ({
    id,
    techniqueId: "mnemonics",
    prompt,
    answer,
    notes: null,
    dueAt,
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
    lapses: 0,
    createdAt,
  }) satisfies MethodItem;

const now = new Date("2026-12-07T12:00:00Z");
const items = [
  item("a", "Mercury, Venus", "My Very", "2026-12-01T00:00:00Z", "2026-11-01T00:00:00Z"),
  item("b", "Über list", "Ünder", "2026-12-20T00:00:00Z", "2026-11-03T00:00:00Z"),
  item("c", "Colors", "ROY G BIV", "2026-12-05T00:00:00Z", "2026-11-02T00:00:00Z"),
];

describe("collection view", () => {
  it("filters by due state", () => {
    const ids = (f: "all" | "due" | "scheduled") =>
      viewItems(items, { query: "", filter: f, sort: "newest" }, now).map((i) => i.id);
    expect(ids("due").sort()).toEqual(["a", "c"]);
    expect(ids("scheduled")).toEqual(["b"]);
    expect(ids("all")).toHaveLength(3);
  });

  it("searches ignoring case and accents, across prompt, answer and notes", () => {
    const found = viewItems(items, { query: "uber", filter: "all", sort: "newest" }, now);
    expect(found.map((i) => i.id)).toEqual(["b"]);
    expect(viewItems(items, { query: "roy g", filter: "all", sort: "newest" }, now)).toHaveLength(
      1,
    );
  });

  it("sorts newest, oldest, A to Z and due first", () => {
    const order = (sort: "newest" | "oldest" | "az" | "due") =>
      viewItems(items, { query: "", filter: "all", sort }, now).map((i) => i.id);
    expect(order("newest")).toEqual(["b", "c", "a"]);
    expect(order("oldest")).toEqual(["a", "c", "b"]);
    expect(order("az")).toEqual(["c", "a", "b"]);
    expect(order("due")).toEqual(["a", "c", "b"]);
  });
});

describe("import and export", () => {
  it("parses prompt | answer | notes lines and skips bad ones", () => {
    const { valid, skipped } = parseImport(
      "Mercury, Venus | My Very | a picture\n\nonly one part\n | missing prompt\nA | B",
    );
    expect(valid.map((v) => [v.prompt, v.answer, v.notes])).toEqual([
      ["Mercury, Venus", "My Very", "a picture"],
      ["A", "B", ""],
    ]);
    expect(skipped).toBe(2);
  });

  it("keeps extra pipes inside the notes", () => {
    const { valid } = parseImport("A | B | one | two");
    expect(valid[0]?.notes).toBe("one | two");
  });

  it("writes CSV with quoting and defuses spreadsheet formulas", () => {
    const csv = toCsv(
      [item("x", 'He said "hi", ok', "=SUM(1)", "2026-12-01T00:00:00Z", "2026-11-01T00:00:00Z")],
      ["Prompt", "Answer", "Notes", "Next review"],
    );
    expect(csv).toBe(
      'Prompt,Answer,Notes,Next review\r\n"He said ""hi"", ok",\'=SUM(1),,2026-12-01',
    );
  });
});
