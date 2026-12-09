import { describe, expect, it } from "vitest";

import type { StopMemory } from "@/lib/data/memories";
import type { PalaceDetail } from "@/lib/data/rooms";
import {
  DEFAULT_RECALL_PROMPT,
  buildRecallDeck,
  buildWalkthrough,
  tallyRatings,
} from "@/lib/palace/study";

const mem = (id: string, over: Partial<StopMemory> = {}): StopMemory => ({
  id,
  title: `Title ${id}`,
  sourceText: null,
  recallPrompt: null,
  recallAnswer: null,
  mnemonic: null,
  visualAssociation: null,
  imagePath: null,
  createdAt: "2026-01-01T00:00:00Z",
  ...over,
});

const stop = (id: string, memories: StopMemory[]) =>
  ({ id, name: `Stop ${id}`, description: null, imagePath: null, sortOrder: 0, memories }) as never;

const palace = {
  id: "p",
  name: "P",
  rooms: [
    { id: "r1", name: "Hall", locations: [stop("a", [mem("1")]), stop("b", [])] },
    {
      id: "r2",
      name: "Kitchen",
      locations: [
        stop("c", [mem("2", { recallPrompt: "Capital?", recallAnswer: "Canberra" }), mem("3")]),
      ],
    },
  ],
} as unknown as PalaceDetail;

describe("palace study", () => {
  it("walks only stops that have memories, in room then stop order", () => {
    expect(buildWalkthrough(palace).map((s) => s.stop.id)).toEqual(["a", "c"]);
  });

  it("builds one recall card per memory with the right prompt and answer", () => {
    const deck = buildRecallDeck(palace);
    expect(deck.map((c) => c.memory.id)).toEqual(["1", "2", "3"]);
    expect(deck[0]).toMatchObject({ prompt: DEFAULT_RECALL_PROMPT, answer: "Title 1" });
    expect(deck[1]).toMatchObject({ prompt: "Capital?", answer: "Canberra" });
  });

  it("is empty when no memory is placed", () => {
    const empty = { ...palace, rooms: [] } as unknown as PalaceDetail;
    expect(buildWalkthrough(empty)).toEqual([]);
    expect(buildRecallDeck(empty)).toEqual([]);
  });

  it("tallies ratings", () => {
    expect(tallyRatings(["good", "again", "good", "easy"])).toEqual({
      again: 1,
      hard: 0,
      good: 2,
      easy: 1,
    });
  });
});
