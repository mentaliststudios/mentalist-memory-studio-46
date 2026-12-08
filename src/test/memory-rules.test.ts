import { describe, expect, it } from "vitest";

import { toStopMemories, type MemoryRow } from "@/lib/data/memories";
import {
  MEMORY_RECALL_MAX_LENGTH,
  MEMORY_SOURCE_MAX_LENGTH,
  MEMORY_TITLE_MAX_LENGTH,
  MEMORY_TRICK_MAX_LENGTH,
  memorySchema,
} from "@/lib/data/validation";

const valid = {
  title: "  Capital of Australia  ",
  sourceText: "",
  visualAssociation: "",
  mnemonic: "",
  recallPrompt: "",
  recallAnswer: "",
};

const paths = (r: { success: boolean; error?: { issues: { path: (string | number)[] }[] } }) =>
  r.error?.issues.map((i) => i.path.join(".")) ?? [];

describe("memory form rules", () => {
  it("accepts a title alone and trims it", () => {
    const r = memorySchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.title).toBe("Capital of Australia");
  });

  it("rejects a blank title", () => {
    expect(paths(memorySchema.safeParse({ ...valid, title: "   " }))).toEqual(["title"]);
  });

  it("enforces the same limits as the database", () => {
    const over = (n: number) => "x".repeat(n + 1);
    expect(
      paths(memorySchema.safeParse({ ...valid, title: over(MEMORY_TITLE_MAX_LENGTH) })),
    ).toEqual(["title"]);
    expect(
      paths(memorySchema.safeParse({ ...valid, sourceText: over(MEMORY_SOURCE_MAX_LENGTH) })),
    ).toEqual(["sourceText"]);
    expect(
      paths(memorySchema.safeParse({ ...valid, mnemonic: over(MEMORY_TRICK_MAX_LENGTH) })),
    ).toEqual(["mnemonic"]);
    expect(
      paths(
        memorySchema.safeParse({
          ...valid,
          recallPrompt: over(MEMORY_RECALL_MAX_LENGTH),
          recallAnswer: "ok",
        }),
      ),
    ).toEqual(["recallPrompt"]);
  });

  it("accepts values exactly at the limits", () => {
    const r = memorySchema.safeParse({
      title: "x".repeat(MEMORY_TITLE_MAX_LENGTH),
      sourceText: "x".repeat(MEMORY_SOURCE_MAX_LENGTH),
      visualAssociation: "x".repeat(MEMORY_TRICK_MAX_LENGTH),
      mnemonic: "x".repeat(MEMORY_TRICK_MAX_LENGTH),
      recallPrompt: "x".repeat(MEMORY_RECALL_MAX_LENGTH),
      recallAnswer: "x".repeat(MEMORY_RECALL_MAX_LENGTH),
    });
    expect(r.success).toBe(true);
  });

  it("needs the answer when there is a question, and the question when there is an answer", () => {
    expect(paths(memorySchema.safeParse({ ...valid, recallPrompt: "Capital?" }))).toEqual([
      "recallAnswer",
    ]);
    expect(paths(memorySchema.safeParse({ ...valid, recallAnswer: "Canberra" }))).toEqual([
      "recallPrompt",
    ]);
    expect(
      memorySchema.safeParse({ ...valid, recallPrompt: "Capital?", recallAnswer: "Canberra" })
        .success,
    ).toBe(true);
  });

  it("strips control characters but keeps line breaks", () => {
    const r = memorySchema.safeParse({ ...valid, sourceText: "line one\u0000\nline two" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.sourceText).toBe("line one\nline two");
  });
});

describe("toStopMemories", () => {
  const row = (over: Partial<MemoryRow>): MemoryRow => ({
    id: "1",
    title: "A",
    source_text: null,
    recall_prompt: null,
    recall_answer: null,
    mnemonic: null,
    visual_association: null,
    image_path: null,
    status: "active",
    archived_at: null,
    created_at: "2026-01-01T00:00:00Z",
    ...over,
  });

  it("returns an empty list for null", () => {
    expect(toStopMemories(null)).toEqual([]);
  });

  it("hides archived memories and keeps the order they were added in", () => {
    const result = toStopMemories([
      row({ id: "late", created_at: "2026-02-01T00:00:00Z" }),
      row({ id: "gone", status: "archived" }),
      row({ id: "gone2", archived_at: "2026-03-01T00:00:00Z" }),
      row({ id: "early", created_at: "2026-01-01T00:00:00Z" }),
    ]);
    expect(result.map((m) => m.id)).toEqual(["early", "late"]);
  });
});
